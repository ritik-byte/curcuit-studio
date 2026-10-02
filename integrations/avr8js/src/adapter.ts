import { CPU, AVRIOPort, AVRTimer, avrInstruction, portBConfig, portCConfig, portDConfig,
  timer0Config,AVRADC,adcConfig,ADCMuxInputType,AVRUSART,usart0Config } from "avr8js";
import profile from "../../../packages/project-schema/uno-profile.json" with { type: "json" };
import { opcodeFlags } from "./opcodes.ts";

export interface GpioObservation {
  cycle: bigint; pin?: "D13" | "D12" | "D2"; drive?: "LOW" | "HIGH" | "Z" | "PULLUP"; byte?:number;
}
export interface AdapterOptions {applicationBytes?:number;serial?:boolean;analogChannels?:number[];stepper?:boolean}
export interface EngineSnapshot {
  flashBytes: number; sramBytes: number; cycle: bigint; pc: number; data: Uint8Array;
}
const drives = ["LOW", "HIGH", "Z", "PULLUP"] as const;

// Engine mechanics only. Rust owns lifecycle, accepted inputs and net rules.
// This characterization adapter is not an arbitrary-firmware safety boundary.
export class UnoAdapter {
  private readonly program: Uint8Array;
  private readonly flags: Uint8Array;
  private cpu!: CPU;
  private portD!: AVRIOPort;
  private pending: Omit<GpioObservation, "cycle">[] = [];
  private failed = false;
  private stackUnsafe = false;
  private resolver?: (drive: number) => number;
  private resolving = false;
  private d2Level = 2;
  private options:AdapterOptions;
  private adc?:AVRADC;
  private voltages=new Map<number,number>();

  constructor(program: Uint8Array,options:AdapterOptions={}) {
    this.options=options;
    if (!(program instanceof Uint8Array) || program.length === 0
        || program.length % 2 !== 0 || program.length > (options.applicationBytes??profile.applicationBytes)) {
      throw new Error("INVALID_PROGRAM_SIZE");
    }
    this.program = program.slice();
    this.flags = new Uint8Array(program.length / 2);
    for (let i = 0; i < this.flags.length; i++) this.flags[i] = opcodeFlags[program[2*i] | program[2*i+1] << 8];
    this.reset();
  }

  reset(): void {
    const flash = new Uint16Array(profile.flashBytes / 2).fill(0xffff);
    for (let i = 0; i < this.program.length; i += 2) {
      flash[i / 2] = this.program[i] | (this.program[i + 1] << 8);
    }
    this.cpu = new CPU(flash, profile.sramBytes);
    this.pending = [];
    this.failed = false;
    this.stackUnsafe = false;
    new AVRTimer(this.cpu, timer0Config);
    // Timer1/2 counters, interrupts and compare outputs are outside this profile.
    // Their harmless Arduino init register values are retained below, but no
    // unobservable timer callbacks are scheduled.
    const portB = new AVRIOPort(this.cpu, portBConfig);
    new AVRIOPort(this.cpu, portCConfig);
    this.portD = new AVRIOPort(this.cpu, portDConfig);
    this.observe(portB, 5, "D13");
    if(this.options.stepper)this.observe(portB,4,'D12');
    this.observe(this.portD, 2, "D2");
    if(this.options.analogChannels?.length){
      const adc=new AVRADC(this.cpu,adcConfig);this.adc=adc;
      const read=adc.onADCRead;
      adc.onADCRead=input=>{
        if(input.type!==ADCMuxInputType.SingleEnded||!this.options.analogChannels!.includes(input.channel))throw new Error('UNCONNECTED_ADC_CHANNEL');
        read(input);
      };
      for(const [channel,value]of this.voltages)adc.channelValues[channel]=value;
    }
    if(this.options.serial){
      const serial=new AVRUSART(this.cpu,usart0Config,16000000);
      serial.onByteTransmit=byte=>{this.pending.push({byte});};
    }
    // Arduino AVR 1.8.8 init configures timers and enables the ADC without
    // starting a conversion. Admit only the characterized digital startup modes.
    const modes = new Map<number, readonly number[]>([
      [0x44, [0, 2, 3]], [0x45, [0, 2, 3]], [0x6e, [0, 1]],
      [0x80, [0, 1]], [0x81, [0, 2, 3]],
      [0xb0, [0, 1]], [0xb1, [0, 4]],
      [0x7a, [0, 4, 6, 7, 0x87]], [0xc1, [0]],
    ]);
    const supportedIo = new Set([0x23, 0x24, 0x25, 0x29, 0x2a, 0x2b, 0x5d, 0x5e, 0x5f,
      0x35, 0x46, ...modes.keys()]);
    if(this.adc){
      modes.delete(0x7a);for(const address of [0x78,0x79,0x7a,0x7b,0x7c,0x7e])supportedIo.add(address);
      modes.set(0x7b,[0]); // no auto-trigger/free-running conversion in this profile
      modes.set(0x7c,Array.from({length:8},(_,i)=>0x40+i)); // AVCC, right aligned
      modes.set(0x7a,Array.from({length:256},(_,i)=>i).filter(v=>(v&0x28)===0)); // no ADC interrupts/auto trigger
    }
    if(this.options.serial){
      for(const address of [0xc0,0xc1,0xc2,0xc4,0xc5,0xc6])supportedIo.add(address);
      modes.set(0xc1,Array.from({length:256},(_,i)=>i).filter(v=>(v&~0xb8)===0));
      modes.set(0xc2,[6]); // asynchronous 8N1
    }
    const allowedData = new Uint8Array(this.cpu.data.length).fill(1);
    allowedData.fill(0, 32, 256);
    for (const address of supportedIo) allowedData[address] = 1;
    const restrictedWrites = new Uint8Array(256);
    const allowedWrites = new Uint8Array(65536);
    for (const [address, values] of modes) {
      restrictedWrites[address] = 1;
      for (const value of values) allowedWrites[(address << 8) | value] = 1;
    }
    const read = this.cpu.readData.bind(this.cpu);
    const write = this.cpu.writeData.bind(this.cpu);
    const checkAddress = (address: number, operation: string) => {
      if (allowedData[address] === 1) return;
      if (!Number.isInteger(address) || address < 0 || address >= this.cpu.data.length) {
        throw new Error("DATA_ADDRESS_RANGE");
      }
      throw new Error("UNSUPPORTED_IO_" + operation + ":" + address);
    };
    this.cpu.readData = address => {
      checkAddress(address, "READ");
      if (address === 0x29 && this.resolver && this.d2Level === 2) throw new Error("FLOATING_INPUT");
      return read(address);
    };
    this.cpu.writeData = (address, value, mask) => {
      // Physical headers may be drawn without a supported execution model.
      // Reject effects on unmodeled GPIO instead of silently dropping them.
      const gpioMask=address>=0x23&&address<=0x25?(this.options.stepper?0x30:0x20):address>=0x29&&address<=0x2b?0x04:undefined;
      if(gpioMask!==undefined&&(value&~gpioMask)!==0)throw new Error('UNSUPPORTED_GPIO_WRITE:'+address);
      if (restrictedWrites[address] && !allowedWrites[(address << 8) | value]) {
        throw new Error("UNSUPPORTED_IO_WRITE:" + address);
      }
      checkAddress(address, "WRITE"); write(address, value, mask);
      if (address === 0x5d || address === 0x5e) this.checkStack();
    };
  }

  private observe(port: AVRIOPort, bit: number, pin: "D13" | "D12" | "D2"): void {
    let previous = port.pinState(bit);
    port.addListener(() => {
      const state = port.pinState(bit);
      if (state !== previous) {
        this.pending.push({ pin, drive: drives[state] });
        previous = state;
      }
      if (pin === "D2") this.resolveInput();
    });
  }

  step(): { cycle: bigint; gpio: GpioObservation[] } {
    return this.advance(this.cpu.cycles + 1, 1);
  }

  advance(until: number, instructions: number): { cycle: bigint; gpio: GpioObservation[] } {
    if (this.failed) throw new Error("ENGINE_FAILED");
    if (!Number.isSafeInteger(until) || until < 0 || until > 960000004
      || !Number.isInteger(instructions) || instructions < 1 || instructions > 4096) {
      throw new Error("INVALID_QUANTUM");
    }
    const gpio: GpioObservation[] = [];
    try {
      for (let i = 0; i < instructions && this.cpu.cycles < until; i++) {
        this.executeInstruction();
        if (this.pending.length) {
          const cycle = BigInt(this.cpu.cycles);
          for (const event of this.pending) gpio.push({cycle, ...event});
          this.pending = [];
        }
      }
      return { cycle: BigInt(this.cpu.cycles), gpio };
    } catch (error) {
      this.failed = true;
      this.pending = [];
      if(error instanceof Error)Object.assign(error,{observations:gpio});
      throw error;
    }
  }

  private executeInstruction(): void {
    if (this.cpu.pc < 0 || this.cpu.pc * 2 >= this.program.length) {
      throw new Error("PROGRAM_COUNTER_RANGE");
    }
    const opcode = this.cpu.progMem[this.cpu.pc];
    const flags = this.flags[this.cpu.pc];
    if (!flags) throw new Error("UNSUPPORTED_INSTRUCTION");
    if ((flags & 2) && (this.cpu.pc + 1) * 2 >= this.program.length) throw new Error("TRUNCATED_INSTRUCTION");
    if (flags & 60) {
      const push = flags & 4 ? 1 : flags & 8 ? 2 : 0;
      const pop = flags & 16 ? 1 : flags & 32 ? 2 : 0;
      const sp = this.cpu.SP;
      if ((push && (sp < 0x100 + push - 1 || sp >= this.cpu.data.length))
        || (pop && (sp < 0xff || sp + pop >= this.cpu.data.length))) throw new Error("STACK_RANGE");
    }
    if ((flags & 64) && this.cpu.data16[15] >= profile.flashBytes) throw new Error("FLASH_ADDRESS_RANGE");
    avrInstruction(this.cpu);
    if (flags & 60) this.checkStack();
    // avr8js 0.21.1 omits CBI's extra cycle for classic AVR/ATmega328P.
    // Keep this correction before peripheral tick; regression trace pins it.
    // Re-evaluate when upgrading avr8js, rather than double-correcting upstream.
    if ((opcode & 0xff00) === 0x9800) this.cpu.cycles++;
    // Interrupt entry pushes two bytes internally, bypassing read/write hooks.
    if (this.stackUnsafe && this.cpu.interruptsEnabled) {
      throw new Error("STACK_RANGE");
    }
    const beforeTick = this.cpu.cycles;
    this.cpu.tick();
    if (this.cpu.cycles !== beforeTick) this.checkStack();
  }

  private checkStack(): void {
    const sp = this.cpu.SP;
    this.stackUnsafe = sp < 0x101 || sp >= this.cpu.data.length;
  }

  // Input is an already-resolved net level, not a UI gesture or resistor model.
  injectD2(high: boolean): void { this.portD.setPin(2, high); }
  setAnalog(channel:number,millivolts:number):void {
    if(!this.adc||!this.options.analogChannels?.includes(channel)||!Number.isInteger(millivolts)||millivolts<0||millivolts>5000)throw new Error('INVALID_ANALOG_INPUT');
    this.voltages.set(channel,millivolts/1000);this.adc.channelValues[channel]=millivolts/1000;
  }

  setInputResolver(resolver: (drive: number) => number): void { this.resolver = resolver; this.resolveInput(); }
  resolveInput(): void {
    if (!this.resolver || this.resolving) return;
    this.resolving = true;
    try {
      const level = this.resolver(this.portD.pinState(2));
      if (level === 3) throw new Error("DRIVER_CONTENTION");
      this.d2Level = level;
      this.injectD2(level === 1);
    } finally { this.resolving = false; }
  }

  snapshot(): EngineSnapshot {
    return { flashBytes: this.cpu.progBytes.length, sramBytes: profile.sramBytes,
      cycle: BigInt(this.cpu.cycles), pc: this.cpu.pc, data: this.cpu.data.slice() };
  }
}

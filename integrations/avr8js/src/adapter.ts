import {portAConfig,portEConfig,portFConfig,portGConfig,portHConfig,portJConfig,portKConfig,portLConfig,type AVRPortConfig} from 'avr8js';
import { CPU, AVRIOPort, AVRTimer, avrInstruction, portBConfig, portCConfig, portDConfig,
  timer0Config,AVRADC,adcConfig,ADCMuxInputType,AVRUSART,usart0Config } from "avr8js";
import profile from "../../../packages/project-schema/uno-profile.json" with { type: "json" };
import { opcodeFlags } from "./opcodes.ts";
import {servoTimers} from './servo-timers.ts';

export interface GpioObservation {
  cycle: bigint; pin?: `D${number}`; drive?: "LOW" | "HIGH" | "Z" | "PULLUP"; byte?:number;
}
export interface AdapterOptions {applicationBytes?:number;serial?:boolean;analogChannels?:number[];stepper?:boolean;digitalPins?:boolean;mega?:boolean;servoTimers?:boolean}
export interface EngineSnapshot {
  flashBytes: number; sramBytes: number; cycle: bigint; pc: number; data: Uint8Array;
}
const drives = ["LOW", "HIGH", "Z", "PULLUP"] as const;

// Engine mechanics only. Rust owns lifecycle/time; the runtime resolves validated instance nets.
// This characterization adapter is not an arbitrary-firmware safety boundary.
export class UnoAdapter {
  private readonly program: Uint8Array;
  private readonly flags: Uint8Array;
  private cpu!: CPU;
  private portD!: AVRIOPort;
  private portB!: AVRIOPort;
  private pinPorts=new Map<string,{port:AVRIOPort;bit:number;address:number}>();
  private flashBytes=32768;private sramBytes=2048;private sramStart=256;
  private inputResolvers=new Map<string,(drive:number)=>number>();
  private inputLevels=new Map<string,number>();
  private pending: Omit<GpioObservation, "cycle">[] = [];
  private failed = false;
  private stackUnsafe = false;
  private resolver?: (drive: number) => number;
  private resolving = false;
  private d2Level = 2;
  private options:AdapterOptions;
  private adc?:AVRADC;
  private voltages=new Map<number,number>();
  private instructionObserver?: (cycle:number,events:readonly Omit<GpioObservation,'cycle'>[])=>void;

  constructor(program: Uint8Array,options:AdapterOptions={}) {
    this.options=options;this.flashBytes=options.mega?262144:32768;this.sramBytes=options.mega?8192:2048;this.sramStart=options.mega?512:256;
    if (!(program instanceof Uint8Array) || program.length === 0
        || program.length % 2 !== 0 || program.length > (options.applicationBytes??profile.applicationBytes)) {
      throw new Error("INVALID_PROGRAM_SIZE");
    }
    this.program = program.slice();
    this.flags = new Uint8Array(program.length / 2);
    for (let i = 0; i < this.flags.length; i++) this.flags[i] = this.flagsFor(program[2*i] | program[2*i+1] << 8);
    this.reset();
  }

  private flagsFor(opcode:number):number {
    if(this.options.mega){if(opcode===0x9519)return 1|8;if(opcode===0x9419)return 1;if(opcode===0x95d8||(opcode&0xfe0f)===0x9006||(opcode&0xfe0f)===0x9007)return 1|128;}
    return opcodeFlags[opcode];
  }
  reset(): void {
    const flash = new Uint16Array(this.flashBytes / 2).fill(0xffff);
    for (let i = 0; i < this.program.length; i += 2) {
      flash[i / 2] = this.program[i] | (this.program[i + 1] << 8);
    }
    this.cpu = new CPU(flash, this.sramBytes+this.sramStart-256);
    this.pending = [];
    this.failed = false;
    this.stackUnsafe = false;
    new AVRTimer(this.cpu, this.options.mega?{...timer0Config,compAInterrupt:0x2a,compBInterrupt:0x2c,ovfInterrupt:0x2e}:timer0Config);
    const servoConfigs=this.options.servoTimers?servoTimers(!!this.options.mega):[];
    for(const config of servoConfigs)new AVRTimer(this.cpu,config);
    // Timer2 and hardware PWM remain outside the execution profile.
    this.adc=undefined;this.inputLevels.clear();this.pinPorts.clear();
    const configs:Record<string,AVRPortConfig>=this.options.mega?{A:portAConfig,B:portBConfig,C:portCConfig,D:portDConfig,E:portEConfig,F:portFConfig,G:portGConfig,H:portHConfig,J:portJConfig,K:portKConfig,L:portLConfig}:{B:portBConfig,C:portCConfig,D:portDConfig};
    const ports=Object.fromEntries(Object.entries(configs).map(([name,config])=>[name,new AVRIOPort(this.cpu,this.options.mega?{...config,pinChange:undefined,externalInterrupts:[]}:config)]));this.portB=ports.B;this.portD=ports.D;
    const megaPins=['E0','E1','E4','E5','G5','E3','H3','H4','H5','H6','B4','B5','B6','B7','J1','J0','H1','H0','D3','D2','D1','D0',...Array.from({length:8},(_,i)=>'A'+i),...Array.from({length:8},(_,i)=>'C'+(7-i)),'D7','G2','G1','G0',...Array.from({length:8},(_,i)=>'L'+(7-i)),'B3','B2','B1','B0'];
    const pins=this.options.mega?megaPins:Array.from({length:14},(_,i)=>(i<8?'D'+i:'B'+(i-8)));
    const gpioMasks=new Map<number,number>();
    pins.forEach((name,n)=>{if(n<2)return;const port=ports[name[0]],bit=Number(name.slice(1)),config=configs[name[0]],pin=`D${n}`;this.pinPorts.set(pin,{port,bit,address:config.PIN});
      if(this.options.digitalPins||pin==='D13'||pin==='D2'||this.options.stepper&&pin==='D12'){this.observe(port,bit,pin as `D${number}`);for(const address of [config.PIN,config.DDR,config.PORT])gpioMasks.set(address,(gpioMasks.get(address)??0)|1<<bit);}
    });
    if(this.options.analogChannels?.length){
      const adc=new AVRADC(this.cpu,this.options.mega?{...adcConfig,numChannels:16,muxInputMask:63,muxChannels:Object.fromEntries(Array.from({length:16},(_,i)=>[i<8?i:i+24,{type:ADCMuxInputType.SingleEnded,channel:i}]))}:adcConfig);this.adc=adc;
      const read=adc.onADCRead;
      adc.onADCRead=input=>{
        if(input.type!==ADCMuxInputType.SingleEnded||!this.options.analogChannels!.includes(input.channel))throw new Error('UNCONNECTED_ADC_CHANNEL');
        read(input);
      };
      for(const [channel,value]of this.voltages)adc.channelValues[channel]=value;
    }
    if(this.options.serial){
      const serial=new AVRUSART(this.cpu,this.options.mega?{...usart0Config,rxCompleteInterrupt:0x32,dataRegisterEmptyInterrupt:0x34,txCompleteInterrupt:0x36}:usart0Config,16000000);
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
    if(this.options.mega)for(const [address,values]of [[0x90,[0,1]],[0x91,[0,2,3]],[0xa0,[0,1]],[0xa1,[0,2,3]],[0x120,[0,1]],[0x121,[0,2,3]],[0x5b,[0,1,2,3]],[0x5c,[0,1]]] as const)modes.set(address,values);
    const supportedIo = new Set([0x23, 0x24, 0x25, 0x29, 0x2a, 0x2b, 0x5d, 0x5e, 0x5f,
      0x35, 0x46, ...modes.keys(),...gpioMasks.keys()]);
    for(const t of servoConfigs){
      for(const address of [t.TCNT,t.TCNT+1,t.OCRA,t.OCRA+1,t.TIFR,t.TIMSK])supportedIo.add(address);
      modes.set(t.TIMSK,[0,2]); // Compare A only; no overflow, capture or B/C ISR.
      modes.set(t.TIFR,Array.from({length:this.options.mega?16:8},(_,i)=>i));
    }
    if(this.adc){
      modes.delete(0x7a);for(const address of [0x78,0x79,0x7a,0x7b,0x7c,0x7e])supportedIo.add(address);
      modes.set(0x7b,this.options.mega?[0,8]:[0]); // no auto-trigger/free-running conversion in this profile
      modes.set(0x7c,Array.from({length:8},(_,i)=>0x40+i)); // AVCC, right aligned
      modes.set(0x7a,Array.from({length:256},(_,i)=>i).filter(v=>(v&0x28)===0)); // no ADC interrupts/auto trigger
    }
    if(this.options.serial){
      for(const address of [0xc0,0xc1,0xc2,0xc4,0xc5,0xc6])supportedIo.add(address);
      modes.set(0xc1,Array.from({length:256},(_,i)=>i).filter(v=>(v&~0xb8)===0));
      modes.set(0xc2,[6]); // asynchronous 8N1
    }
    const allowedData = new Uint8Array(this.cpu.data.length).fill(1);
    allowedData.fill(0, 32, this.sramStart);
    for (const address of supportedIo) allowedData[address] = 1;
    const restrictedWrites = new Uint8Array(512);
    const allowedWrites = new Uint8Array(131072);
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
      if(gpioMasks.has(address))for(const [pin,level]of this.inputLevels)if(level===2&&this.pinPorts.get(pin)?.address===address)throw new Error('FLOATING_INPUT');
      if (address === 0x29 && this.resolver && this.d2Level === 2) throw new Error("FLOATING_INPUT");
      return read(address);
    };
    this.cpu.writeData = (address, value, mask) => {
      for(const t of servoConfigs){
        // Permit Arduino startup, but active Servo interrupts require normal
        // counting and prescale 8. Never silently admit unsupported PWM modes.
        if((address===t.TIMSK&&value===2&&(this.cpu.data[t.TCCRA]!==0||this.cpu.data[t.TCCRB]!==2))||
          (this.cpu.data[t.TIMSK]&2)&&((address===t.TCCRA&&value!==0)||(address===t.TCCRB&&value!==2)))throw new Error('SERVO_TIMER_MODE');
      }
      // Physical headers may be drawn without a supported execution model.
      // Reject effects on unmodeled GPIO instead of silently dropping them.
      const gpioMask=gpioMasks.get(address);
      if(gpioMask!==undefined&&(value&~gpioMask)!==0)throw new Error('UNSUPPORTED_GPIO_WRITE:'+address);
      if (restrictedWrites[address] && !allowedWrites[(address << 8) | value]) {
        throw new Error("UNSUPPORTED_IO_WRITE:" + address);
      }
      checkAddress(address, "WRITE"); write(address, value, mask);
      if (address === 0x5d || address === 0x5e) this.checkStack();
    };
  }

  private observe(port: AVRIOPort, bit: number, pin: `D${number}`): void {
    let previous = port.pinState(bit);
    port.addListener(() => {
      const state = port.pinState(bit);
      if (state !== previous) {
        this.pending.push({ pin, drive: drives[state] });
        previous = state;
      }
      if (pin === "D2"||this.inputResolvers.has(pin)) this.resolveInput();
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
        this.instructionObserver?.(this.cpu.cycles,this.pending);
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
      const push = flags & 4 ? 1 : flags & 8 ? (this.cpu.pc22Bits?3:2) : 0;
      const pop = flags & 16 ? 1 : flags & 32 ? (this.cpu.pc22Bits?3:2) : 0;
      const sp = this.cpu.SP;
      if ((push && (sp < this.sramStart + push - 1 || sp >= this.cpu.data.length))
        || (pop && (sp < this.sramStart-1 || sp + pop >= this.cpu.data.length))) throw new Error("STACK_RANGE");
    }
    if ((flags & 64) && this.cpu.data16[15] >= this.flashBytes) throw new Error("FLASH_ADDRESS_RANGE");
    if((flags&128)&&((this.cpu.data[0x5b]<<16)|this.cpu.data16[15])>=this.flashBytes)throw new Error('FLASH_ADDRESS_RANGE');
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
    this.stackUnsafe = sp < this.sramStart+(this.cpu.pc22Bits?2:1) || sp >= this.cpu.data.length;
  }

  // Input is an already-resolved net level, not a UI gesture or resistor model.
  injectD2(high: boolean): void { this.portD.setPin(2, high); }
  setAnalog(channel:number,millivolts:number):void {
    if(!this.adc||!this.options.analogChannels?.includes(channel)||!Number.isInteger(millivolts)||millivolts<0||millivolts>5000)throw new Error('INVALID_ANALOG_INPUT');
    this.voltages.set(channel,millivolts/1000);this.adc.channelValues[channel]=millivolts/1000;
  }

  setInputResolver(resolver: (drive: number) => number): void { this.resolver = resolver; this.resolveInput(); }
  resolveInput(): void {
    if ((!this.resolver&&!this.inputResolvers.size) || this.resolving) return;
    this.resolving = true;
    try {
      for(const [pin,resolver]of this.inputResolvers){const {port,bit}=this.pinPorts.get(pin)!;
        const level=resolver(port.pinState(bit));if(level===3)throw new Error('DRIVER_CONTENTION');this.inputLevels.set(pin,level);port.setPin(bit,level===1);
      }
      if(!this.resolver)return;
      const level = this.resolver(this.portD.pinState(2));
      if (level === 3) throw new Error("DRIVER_CONTENTION");
      this.d2Level = level;
      this.injectD2(level === 1);
    } finally { this.resolving = false; }
  }

  setInputResolvers(resolvers:Map<string,(drive:number)=>number>):void {this.inputResolvers=resolvers;this.resolveInput();}
  setInstructionObserver(observer:(cycle:number,events:readonly Omit<GpioObservation,'cycle'>[])=>void):void {this.instructionObserver=observer;}

  snapshot(): EngineSnapshot {
    return { flashBytes: this.cpu.progBytes.length, sramBytes: this.sramBytes,
      cycle: BigInt(this.cpu.cycles), pc: this.cpu.pc, data: this.cpu.data.slice() };
  }
}

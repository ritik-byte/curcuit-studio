import { UnoAdapter } from "./adapter.ts";
import { formatCycle } from "../../../packages/simulation-protocol/src/time.ts";
import { validateProject } from "../../../packages/project-schema/src/validate.ts";

export interface RuntimeEvent {
  schemaVersion: 1; generation: string; cycle: string; sequence: string;
  pin: "D13" | "D2"; drive: "LOW" | "HIGH" | "Z" | "PULLUP";
}
export interface Runtime {
  command(id: bigint, kind: number): void;
  step(): RuntimeEvent[];
  advance(until: bigint, instructions?: number): RuntimeEvent[];
  cycle(): bigint;
  generation(): bigint;
  state(): number;
  input(id: bigint, at: bigint, pressed: boolean): void;
  acceptedInputs(): AcceptedInput[];
  drainFaultEvents(): RuntimeEvent[];
}
export interface AcceptedInput { id: string; requestedCycle: string; cycle: string; generation: string; pressed: boolean; sequence: string }
interface Core {
  configure(max: bigint): number;
  command(id: bigint, kind: number): number;
  state(): number;
  cycle(): bigint;
  step_budget(requested: bigint): bigint;
  generation(): bigint;
  commit_step(cycle: bigint): number;
  next_sequence(): bigint;
  fail_engine(): void;
  net_clear(mask: number): void;
  net_wire(a: number,b: number): number;
  net_validate(): number;
  input(generation: bigint,id: bigint,at: bigint,pressed: number): number;
  input_due(): bigint;
  resolve_d2(drive: number): number;
}

function check(result: number): void {
  if (result !== 0) throw new Error("CORE_" + result);
}

// A characterization bridge; no UI, network, build process or executable models.
export async function createRuntime(wasm: Uint8Array, program: Uint8Array, maxCycles: bigint, project?: unknown): Promise<Runtime> {
  formatCycle(maxCycles); // Validate before WebAssembly's modulo-u64 coercion.
  const { instance } = await WebAssembly.instantiate(new Uint8Array(wasm));
  const core = instance.exports as unknown as Core;
  if (project !== undefined) {
    const result = validateProject(project);
    if (!result.valid) throw new Error(result.issues[0].code);
    const value = project as { components: {id: string;type: string}[]; wires: {from:{componentId:string;pinId:string};to:{componentId:string;pinId:string}}[] };
    const pins: Record<string,Record<string,number>> = {
      uno: { D13: 0, D2: 1, GND: 2, GND2: 2, D0: 0, D1: 0, D3: 0, D4: 0, D5: 0, D6: 0, D7: 0, D8: 0, D9: 0, D10: 0, D11: 0, D12: 0, AREF: 2, IOREF: 2, RESET: 2, "3.3V": 2, "5V": 2, VIN: 2, A0: 1, A1: 1, A2: 1, A3: 1, A4: 1, A5: 1 },
      nano: { D13: 0, D2: 1, GND: 2, GND2: 2, TX: 0, RX: 0, RST: 2, RST2: 2, D3: 0, D4: 0, D5: 0, D6: 0, D7: 0, D8: 0, D9: 0, D10: 0, D11: 0, D12: 0, "3V3": 2, REF: 2, A0: 1, A1: 1, A2: 1, A3: 1, A4: 1, A5: 1, A6: 1, A7: 1, "5V": 2, VIN: 2 },
      esp32: { D13: 0, D2: 1, GND: 2, GND2: 2, "3V3": 2, EN: 2, VP: 1, VN: 1, D34: 1, D35: 1, D32: 1, D33: 1, D25: 0, D26: 0, D27: 0, D14: 0, D12: 0, VIN: 2, D23: 0, D22: 0, TX0: 0, RX0: 0, D21: 0, D19: 0, D18: 0, D5: 0, D17: 0, D16: 0, D4: 0, D0: 0 },
      led: { A: 3, K: 4 },
      resistor: { "1": 5, "2": 6 },
      button: { "1": 7, "2": 8 },
      switch: { "1": 7, "2": 8 },
      buzzer: { POS: 3, NEG: 4 },
      pir: { OUT: 7, GND: 8 },
      potentiometer: { VCC: 2, SIG: 1, GND: 2 },
      photoresistor: { VCC: 2, SIG: 1, GND: 2 },
      ultrasonic: { VCC: 2, TRIG: 0, ECHO: 1, GND: 8 },
      dht22: { VCC: 2, DATA: 7, GND: 8 }
    };
    const bits: Record<string,number> = {
      uno: 1, nano: 1, esp32: 1,
      led: 2, resistor: 4, button: 8, switch: 8, buzzer: 2,
      pir: 8, potentiometer: 8, photoresistor: 8, ultrasonic: 8, dht22: 8
    };
    const components = new Map(value.components.map(c=>[c.id,c.type]));
    core.net_clear(value.components.reduce((m,c)=>m|bits[c.type],0));
    for (const wire of value.wires) check(core.net_wire(pins[components.get(wire.from.componentId)!][wire.from.pinId],pins[components.get(wire.to.componentId)!][wire.to.pinId]));
    const fault = core.net_validate();
    const codes: Record<number,string> = {10:"MISSING_COMPONENT",11:"POWER_SHORT",12:"REVERSED_LED",13:"FLOATING_BUTTON",14:"RESISTOR_BYPASSED",15:"UNSUPPORTED_TOPOLOGY"};
    if (fault) throw new Error(codes[fault] ?? "INVALID_CIRCUIT");
  }
  check(core.configure(maxCycles));
  const engine = new UnoAdapter(program);
  if (project !== undefined) engine.setInputResolver(drive => core.resolve_d2(drive));
  const queued = new Map<bigint,{at:bigint;pressed:boolean}>();
  const inputs: AcceptedInput[] = [];
  let faultEvents:RuntimeEvent[]=[];
  function encode(observation:{cycle:bigint;pin:"D13"|"D2";drive:"LOW"|"HIGH"|"Z"|"PULLUP"}):RuntimeEvent {
    const sequence=core.next_sequence();if(sequence===0n)throw new Error("TRACE_LIMIT");
    return {schemaVersion:1,generation:formatCycle(core.generation()),cycle:formatCycle(observation.cycle),sequence:formatCycle(sequence),pin:observation.pin,drive:observation.drive};
  }
  function applyInputs(): void {
    let id: bigint;
    while ((id=core.input_due()) !== 0n) {
      const input = queued.get(id)!; queued.delete(id);
      const sequence=core.next_sequence(); if (!sequence) throw new Error("TRACE_LIMIT");
      inputs.push({id:formatCycle(id),requestedCycle:formatCycle(input.at),cycle:formatCycle(core.cycle()),generation:formatCycle(core.generation()),pressed:input.pressed,sequence:formatCycle(sequence)});
      engine.resolveInput();
    }
  }
  function advance(until: bigint, instructions: number): RuntimeEvent[] {
    formatCycle(until);
    if (!Number.isInteger(instructions) || instructions < 1 || instructions > 4096) throw new Error("INVALID_QUANTUM");
    if (core.state() !== 2) return [];
    applyInputs();
    const budget = core.step_budget(until);
    if (budget === 0n) return [];
    if (budget <= core.cycle()) {core.fail_engine();throw new Error("CORE_5");}
    let result;
    try { result = engine.advance(Number(budget), instructions); }
    catch (error) {
      const observations=(error as {observations?:Parameters<typeof encode>[0][]}).observations??[];
      try {for(const observation of observations)faultEvents.push(encode(observation));} catch {}
      core.fail_engine();throw error;
    }
    check(core.commit_step(result.cycle));
    const events: RuntimeEvent[] = [];
    try {for(const observation of result.gpio)events.push(encode(observation));applyInputs();}
    catch(error){faultEvents=events;throw error;}
    return events;
  }
  return {
    command(id, kind) {
      formatCycle(id);
      if (!Number.isInteger(kind) || kind < 1 || kind > 5) throw new Error("CORE_2");
      const before = core.generation();
      check(core.command(id, kind));
      if (core.generation() !== before) { queued.clear(); inputs.length=0; faultEvents=[]; engine.reset(); engine.resolveInput(); }
    },
    step() {
      return advance(core.cycle() + 1n, 1);
    },
    advance: (until, instructions = 4096) => advance(until, instructions),
    cycle: () => core.cycle(),
    generation: () => core.generation(),
    state: () => core.state(),
    input(id,at,pressed) {
      if (project === undefined) throw new Error("CIRCUIT_REQUIRED");
      formatCycle(id); formatCycle(at);
      if(typeof pressed!=="boolean") throw new Error("INVALID_INPUT");
      check(core.input(core.generation(),id,at,Number(pressed)));
      if(!queued.has(id) && !inputs.some(i=>i.id===id.toString())) queued.set(id,{at,pressed});
    },
    acceptedInputs: () => inputs.slice(),
    drainFaultEvents: () => {const events=faultEvents;faultEvents=[];return events;},
  };
}


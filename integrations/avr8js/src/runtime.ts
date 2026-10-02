import { UnoAdapter,type GpioObservation } from "./adapter.ts";
import {boardFor} from '../../../packages/project-schema/src/boards.ts';
import { formatCycle } from "../../../packages/simulation-protocol/src/time.ts";
import { configureHardware,type HardwareCore } from "./hardware.ts";

export interface RuntimeEvent {
  schemaVersion: 1; generation: string; cycle: string; sequence: string;
  pin?: "D13" | "D12" | "D2"; drive?: "LOW" | "HIGH" | "Z" | "PULLUP"; byte?:number;
  actuator?:{componentId:string;property:'angle'|'steps'|'energized';value:number|boolean};
}
export interface Runtime {
  command(id: bigint, kind: number): void;
  step(): RuntimeEvent[];
  advance(until: bigint, instructions?: number): RuntimeEvent[];
  cycle(): bigint;
  generation(): bigint;
  state(): number;
  input(id: bigint, at: bigint, pressed: boolean): void;
  analog(id:bigint,at:bigint,componentId:string,value:number):void;
  acceptedInputs(): AcceptedInput[];
  drainFaultEvents(): RuntimeEvent[];
}
export interface AcceptedInput { id: string; requestedCycle: string; cycle: string; generation: string; pressed?: boolean; componentId?:string;value?:number; sequence: string }
interface Core extends HardwareCore {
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
  configure_inputs(mode:number,digital:number,pot:number,lux:number):number;
  analog_input(generation:bigint,id:bigint,at:bigint,kind:number,value:number):number;
  sensor_value(kind:number):number;
  sensor_voltage(kind:number,value:number,supply:number):number;
  robotics_configure(mask:number,divisor:number,enabled:number):number;
  robotics_reset():void;robotics_observe(cycle:bigint,pin:number,drive:number):number;
  robotics_servo():number;robotics_steps():number;robotics_relay():number;
}

function check(result: number): void {
  if (result !== 0) throw new Error("CORE_" + result);
}

// A characterization bridge; no UI, network, build process or executable models.
export async function createRuntime(wasm: Uint8Array, program: Uint8Array, maxCycles: bigint, project?: unknown): Promise<Runtime> {
  formatCycle(maxCycles); // Validate before WebAssembly's modulo-u64 coercion.
  const { instance } = await WebAssembly.instantiate(new Uint8Array(wasm));
  const core = instance.exports as unknown as Core;
  const hardware=project===undefined?undefined:configureHardware(core,project);
  check(core.configure(maxCycles));
  if(hardware)check(core.configure_inputs(hardware.inputMode,Number(hardware.initialInput),hardware.analog.find(s=>s.kind===1)?.value??512,hardware.analog.find(s=>s.kind===2)?.value??500));
  if(hardware)check(core.robotics_configure(hardware.robotics.mask,hardware.robotics.divisor,hardware.robotics.enabled));
  const engine = new UnoAdapter(program,hardware?{applicationBytes:boardFor(hardware.project).applicationBytes,serial:true,analogChannels:hardware.analog.map(s=>s.channel),stepper:!!(hardware.robotics.mask&4)}:{});
  function syncAnalog(){for(const sensor of hardware?.analog??[])engine.setAnalog(sensor.channel,core.sensor_voltage(sensor.kind,core.sensor_value(sensor.kind),sensor.supply));}
  syncAnalog();
  if (project !== undefined) engine.setInputResolver(drive => core.resolve_d2(drive));
  const queued = new Map<bigint,{at:bigint;pressed?:boolean;componentId?:string;value?:number}>();
  const inputs: AcceptedInput[] = [];
  let faultEvents:RuntimeEvent[]=[];
  function encode(observation:GpioObservation):RuntimeEvent {
    const sequence=core.next_sequence();if(sequence===0n)throw new Error("TRACE_LIMIT");
    return {schemaVersion:1,generation:formatCycle(core.generation()),cycle:formatCycle(observation.cycle),sequence:formatCycle(sequence),...(observation.byte===undefined?{pin:observation.pin,drive:observation.drive}:{byte:observation.byte})};
  }
  function observe(observation:GpioObservation,events:RuntimeEvent[]){
    events.push(encode(observation));
    if(!hardware?.robotics.mask||!['D12','D13'].includes(observation.pin??''))return;
    const changed=core.robotics_observe(observation.cycle,Number(observation.pin!.slice(1)),['LOW','HIGH','Z','PULLUP'].indexOf(observation.drive!));
    if(changed<0){core.fail_engine();throw new Error('ACTUATOR_SIGNAL:'+changed);}
    for(const [bit,type,property,value]of [[1,'servo','angle',core.robotics_servo()/100],[2,'relay','energized',!!core.robotics_relay()],[4,'stepper','steps',core.robotics_steps()/16]]as const){
      if(!(changed&bit))continue;const sequence=core.next_sequence();if(!sequence)throw new Error('TRACE_LIMIT');
      events.push({schemaVersion:1,generation:formatCycle(core.generation()),cycle:formatCycle(observation.cycle),sequence:formatCycle(sequence),actuator:{componentId:hardware.project.components.find(c=>c.type===type)!.id,property,value}});
    }
  }
  function applyInputs(): void {
    let id: bigint;
    while ((id=core.input_due()) !== 0n) {
      const input = queued.get(id)!; queued.delete(id);
      const sequence=core.next_sequence(); if (!sequence) throw new Error("TRACE_LIMIT");
      inputs.push({id:formatCycle(id),requestedCycle:formatCycle(input.at),cycle:formatCycle(core.cycle()),generation:formatCycle(core.generation()),...(input.componentId?{componentId:input.componentId,value:input.value}:{pressed:input.pressed}),sequence:formatCycle(sequence)});
      syncAnalog();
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
      try {for(const observation of observations)observe(observation,faultEvents);} catch {}
      core.fail_engine();throw error;
    }
    check(core.commit_step(result.cycle));
    const events: RuntimeEvent[] = [];
    try {for(const observation of result.gpio)observe(observation,events);applyInputs();}
    catch(error){faultEvents=events;throw error;}
    return events;
  }
  return {
    command(id, kind) {
      formatCycle(id);
      if (!Number.isInteger(kind) || kind < 1 || kind > 5) throw new Error("CORE_2");
      const before = core.generation();
      check(core.command(id, kind));
      if (core.generation() !== before) { queued.clear(); inputs.length=0; faultEvents=[];core.robotics_reset(); engine.reset(); syncAnalog();engine.resolveInput(); }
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
      if(!hardware?.project.components.some(c=>['button','switch','pir'].includes(c.type)))throw new Error('DIGITAL_INPUT_REQUIRED');
      formatCycle(id); formatCycle(at);
      if(typeof pressed!=="boolean") throw new Error("INVALID_INPUT");
      check(core.input(core.generation(),id,at,Number(pressed)));
      if(!queued.has(id) && !inputs.some(i=>i.id===id.toString())) queued.set(id,{at,pressed});
    },
    acceptedInputs: () => inputs.slice(),
    analog(id,at,componentId,value){
      const sensor=hardware?.analog.find(s=>s.id===componentId);
      if(!sensor||!Number.isInteger(value)||value<0||value>(sensor.kind===1?1023:10000))throw new Error('INVALID_ANALOG_INPUT');
      formatCycle(id);formatCycle(at);check(core.analog_input(core.generation(),id,at,sensor.kind,value));
      if(!queued.has(id)&&!inputs.some(i=>i.id===id.toString()))queued.set(id,{at,componentId,value});
    },
    drainFaultEvents: () => {const events=faultEvents;faultEvents=[];return events;},
  };
}

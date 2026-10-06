import {temperatureVoltage,temperatureRange} from '../../../packages/project-schema/src/electrical-models.ts';
import {CharacterLcd,type LcdFrame} from './lcd.ts';
import { UnoAdapter,type GpioObservation } from "./adapter.ts";
import {boardFor} from '../../../packages/project-schema/src/boards.ts';
import { formatCycle } from "../../../packages/simulation-protocol/src/time.ts";
import { configureHardware } from "./hardware.ts";

export interface RuntimeEvent {
  schemaVersion: 1; generation: string; cycle: string; sequence: string;
  pin?: `D${number}`; drive?: "LOW" | "HIGH" | "Z" | "PULLUP"; byte?:number;
  display?:LcdFrame&{componentId:string};
  actuator?:{componentId:string;property:'angle'|'steps'|'energized'|'lit'|'active'|'channels'|'currentMa'|'powerW'|'lossW'|'torqueMNm'|'stalled'|'brightness'|'rpm'|'voltageV';value:number|boolean};
}
export interface Runtime {
  measurements?(pins?:string[]): import('../../../packages/simulation-dc/src/circuit.ts').ElectricalSnapshot|undefined;
  command(id: bigint, kind: number): void;
  step(): RuntimeEvent[];
  advance(until: bigint, instructions?: number): RuntimeEvent[];
  cycle(): bigint;
  generation(): bigint;
  state(): number;
  input(id: bigint, at: bigint, pressed: boolean, componentId?:string): void;
  analog(id:bigint,at:bigint,componentId:string,value:number):void;
  acceptedInputs(): AcceptedInput[];
  drainFaultEvents(): RuntimeEvent[];
}
export interface AcceptedInput { id: string; requestedCycle: string; cycle: string; generation: string; pressed?: boolean; componentId?:string;value?:number; sequence: string }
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
  input(generation: bigint,id: bigint,at: bigint,pressed: number): number;
  input_due(): bigint;
  sensor_voltage(kind:number,value:number,supply:number):number;

}

function check(result: number): void {
  if (result !== 0) throw new Error("CORE_" + result);
}

// Worker-local instance models. Rust retains lifecycle, scheduling, quotas and time;
// the TypeScript net planner and device states retain component IDs end to end.
export async function createRuntime(wasm: Uint8Array, program: Uint8Array, maxCycles: bigint, project?: unknown): Promise<Runtime> {
  formatCycle(maxCycles); // Validate before WebAssembly's modulo-u64 coercion.
  const { instance } = await WebAssembly.instantiate(new Uint8Array(wasm));
  const core = instance.exports as unknown as Core;
  const hardware=project===undefined?undefined:configureHardware(project);
  check(core.configure(maxCycles));
  const engine = new UnoAdapter(program,hardware?{applicationBytes:boardFor(hardware.project).applicationBytes,serial:true,analogChannels:hardware.analog.map(s=>s.channel),digitalPins:true,mega:hardware.project.board.mcu==='atmega2560',servoTimers:hardware.outputs.some(o=>o.type==='servo')}:{});
  const digitalValues=new Map<string,boolean>(),analogValues=new Map<string,number>();
  const drives=new Map<string,string>();
  const outputState=new Map<string,{value:number|boolean;rise?:bigint}>();
  const displays=(hardware?.displays??[]).map(plan=>new CharacterLcd(plan));
  const channelMasks=new Map<string,number>();
  const outputKey=(o:NonNullable<typeof hardware>['outputs'][number])=>o.id+(o.channel===undefined?'':':'+o.channel);
  function resetDevices(){
    channelMasks.clear();displays.forEach(lcd=>lcd.reset());
    digitalValues.clear();analogValues.clear();drives.clear();outputState.clear();
    for(const input of hardware?.inputs??[])digitalValues.set(input.id,input.initial);
    for(const sensor of hardware?.analog??[])analogValues.set(sensor.id,sensor.value);
    for(const output of hardware?.outputs??[])outputState.set(outputKey(output),{value:output.type==='servo'?90:output.type==='stepper'?0:false});
  }
  function syncAnalog(){for(const sensor of hardware?.analog??[])engine.setAnalog(sensor.channel,sensor.temperatureType?temperatureVoltage(sensor.temperatureType,analogValues.get(sensor.id)!,sensor.supply):core.sensor_voltage(sensor.kind,analogValues.get(sensor.id)!,sensor.supply));}
  resetDevices();syncAnalog();
  if(hardware){
    const resolvers=new Map<string,(drive:number)=>number>();
    for(const pin of new Set(hardware.inputs.map(i=>i.pin))){const devices=hardware.inputs.filter(i=>i.pin===pin);
      resolvers.set(pin,drive=>{
        const pir=devices.find(i=>i.mode===1),closed=devices.some(i=>digitalValues.get(i.id));
        if(pir){const level=Number(digitalValues.get(pir.id));return drive<2&&drive!==level?3:level;}
        if(closed&&drive===1)return 3;
        return closed||drive===0?0:drive===2?2:1;
      });
    }
    engine.setInputResolvers(resolvers);
  }
  const queued = new Map<bigint,{at:bigint;pressed?:boolean;componentId?:string;value?:number}>();
  let lastScheduled:{id:bigint;at:bigint;pressed?:boolean;componentId?:string;value?:number}|undefined;
  function schedule(id:bigint,item:{at:bigint;pressed?:boolean;componentId?:string;value?:number}){
    formatCycle(id);formatCycle(item.at);
    // The Rust queue owns time/order/limits. Device payloads stay keyed by ID;
    // reject conflicting retries before the legacy queue sees identical placeholders.
    if(lastScheduled?.id===id){if(lastScheduled.at!==item.at||lastScheduled.pressed!==item.pressed||lastScheduled.componentId!==item.componentId||lastScheduled.value!==item.value)throw new Error('CORE_3');}
    check(core.input(core.generation(),id,item.at,Number(item.pressed??false)));
    lastScheduled={id,...item};if(!queued.has(id)&&!inputs.some(i=>i.id===id.toString()))queued.set(id,item);
  }
  const inputs: AcceptedInput[] = [];
  let faultEvents:RuntimeEvent[]=[];
  function encode(observation:GpioObservation):RuntimeEvent {
    const sequence=core.next_sequence();if(sequence===0n)throw new Error("TRACE_LIMIT");
    return {schemaVersion:1,generation:formatCycle(core.generation()),cycle:formatCycle(observation.cycle),sequence:formatCycle(sequence),...(observation.byte===undefined?{pin:observation.pin,drive:observation.drive}:{byte:observation.byte})};
  }
  const outputsByPin=new Map<string,NonNullable<typeof hardware>['outputs']>();
  for(const o of hardware?.outputs??[]){const list=outputsByPin.get(o.pin)??[];list.push(o);outputsByPin.set(o.pin,list);}
  function observe(observation:GpioObservation,events:RuntimeEvent[]){
    events.push(encode(observation));
    if(observation.pin)drives.set(observation.pin,observation.drive!);
    if(observation.pin)for(const lcd of displays){const frame=lcd.observe(observation.pin,observation.drive!,observation.cycle,drives);if(frame){const sequence=core.next_sequence();if(!sequence)throw new Error('TRACE_LIMIT');events.push({schemaVersion:1,generation:formatCycle(core.generation()),cycle:formatCycle(observation.cycle),sequence:formatCycle(sequence),display:{componentId:lcd.plan.id,...frame}});}}
    for(const output of outputsByPin.get(observation.pin??'')??[]){
      const state=outputState.get(outputKey(output))!,drive=observation.drive,previous=state.value;
      let property:NonNullable<RuntimeEvent['actuator']>['property'];
      if(output.channel!==undefined){
        const mask=channelMasks.get(output.id)??0,next=observation.drive==='HIGH'?mask|1<<output.channel:mask&~(1<<output.channel);channelMasks.set(output.id,next);
        if(mask!==next){deviceEvent(output.id,'channels',next,observation.cycle,events);electricalEvent(output,drive==='HIGH',observation.cycle,events);}continue;
      }
      if(output.type==='led'||output.type==='buzzer'){property=output.type==='led'?'lit':'active';state.value=drive===(output.activeLow?'LOW':'HIGH');}
      else if(output.type==='relay'){property='energized';state.value=drive==='HIGH';}
      else if(output.type==='servo'){
        property='angle';if(drive==='HIGH')state.rise=observation.cycle;
        else if(state.rise!==undefined){const width=Number(observation.cycle-state.rise);delete state.rise;if(drive==='LOW'&&width>=6400&&width<=41600)state.value=Math.floor(Math.min(32000,Math.max(0,width-8000))*18000/32000)/100;}
      }else{
        property='steps';if(drive==='HIGH'&&output.enabled){const direction=drives.get(output.direction!);if(direction!=='HIGH'&&direction!=='LOW'){core.fail_engine();throw new Error('ACTUATOR_SIGNAL:-3');}state.value=Number(state.value)+(direction==='HIGH'?1:-1)/output.divisor!;}
      }
      if(previous!==state.value){deviceEvent(output.id,property,state.value,observation.cycle,events);if(output.type==='led')electricalEvent(output,!!state.value,observation.cycle,events);}
    }
  }
  function deviceEvent(componentId:string,property:NonNullable<RuntimeEvent['actuator']>['property'],value:number|boolean,cycle:bigint,events:RuntimeEvent[]){
    const sequence=core.next_sequence();if(!sequence)throw new Error('TRACE_LIMIT');
    events.push({schemaVersion:1,generation:formatCycle(core.generation()),cycle:formatCycle(cycle),sequence:formatCycle(sequence),actuator:{componentId,property,value}});
  }
  function electricalEvent(output:NonNullable<typeof hardware>['outputs'][number],on:boolean,cycle:bigint,events:RuntimeEvent[]){
    if(!output.electrical)return;
    const pinDrive=drives.get(output.pin),total=(outputsByPin.get(output.pin)??[]).reduce((n,o)=>n+(pinDrive===(o.activeLow?'LOW':'HIGH')?(o.electrical?.currentMa??0):0),0);
    if(output.pin!=='5V'&&total>20+1e-9)throw new Error('GPIO_CURRENT:'+output.pin);
    const current=on?output.electrical.currentMa:0;
    if(output.channel===undefined){deviceEvent(output.id,'currentMa',current,cycle,events);deviceEvent(output.id,'brightness',Math.min(1,current/20),cycle,events);}
    for(const r of output.electrical.resistors)deviceEvent(r.id,'powerW',on?r.powerW:0,cycle,events);
  }
  let initialOutputs=false;
  function applyInputs(): void {
    let id: bigint;
    while ((id=core.input_due()) !== 0n) {
      const input = queued.get(id)!; queued.delete(id);
      const sequence=core.next_sequence(); if (!sequence) throw new Error("TRACE_LIMIT");
      inputs.push({id:formatCycle(id),requestedCycle:formatCycle(input.at),cycle:formatCycle(core.cycle()),generation:formatCycle(core.generation()),...(input.value!==undefined?{componentId:input.componentId,value:input.value}:{pressed:input.pressed,...(input.componentId?{componentId:input.componentId}:{})}),sequence:formatCycle(sequence)});
      if(input.value!==undefined)analogValues.set(input.componentId!,input.value);else digitalValues.set(input.componentId??hardware!.inputs[0].id,input.pressed!);
      syncAnalog();
      engine.resolveInput();
    }
  }
  function advance(until: bigint, instructions: number): RuntimeEvent[] {
    formatCycle(until);
    if (!Number.isInteger(instructions) || instructions < 1 || instructions > 4096) throw new Error("INVALID_QUANTUM");
    if (core.state() !== 2) return [];
    try{applyInputs();}catch(error){core.fail_engine();throw error;}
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
    try {if(!initialOutputs){initialOutputs=true;for(const o of hardware?.outputs??[])if(o.pin==='5V'){outputState.get(o.id)!.value=true;deviceEvent(o.id,'lit',true,0n,events);electricalEvent(o,true,0n,events);}}for(const observation of result.gpio)observe(observation,events);applyInputs();}
    catch(error){faultEvents=events;core.fail_engine();throw error;}
    return events;
  }
  return {
    command(id, kind) {
      formatCycle(id);
      if (!Number.isInteger(kind) || kind < 1 || kind > 5) throw new Error("CORE_2");
      const before = core.generation();
      check(core.command(id, kind));
      if (core.generation() !== before) { queued.clear(); inputs.length=0; faultEvents=[];lastScheduled=undefined;initialOutputs=false;resetDevices();engine.reset();syncAnalog();engine.resolveInput(); }
    },
    step() {
      return advance(core.cycle() + 1n, 1);
    },
    advance: (until, instructions = 4096) => advance(until, instructions),
    cycle: () => core.cycle(),
    generation: () => core.generation(),
    state: () => core.state(),
    input(id,at,pressed,componentId) {
      if (project === undefined) throw new Error('CIRCUIT_REQUIRED');
      if(!hardware?.inputs.length)throw new Error('DIGITAL_INPUT_REQUIRED');
      const input=componentId?hardware.inputs.find(i=>i.id===componentId):hardware.inputs[0];if(!input)throw new Error('DIGITAL_INPUT_REQUIRED');
      if(typeof pressed!=='boolean')throw new Error('INVALID_INPUT');
      schedule(id,{at,pressed,...(componentId?{componentId}:{})});
    },
    acceptedInputs: () => inputs.slice(),
    analog(id,at,componentId,value){
      const sensor=hardware?.analog.find(s=>s.id===componentId);
      if(!sensor||!Number.isFinite(value))throw new Error('INVALID_ANALOG_INPUT');
      if(sensor.temperatureType){const[min,max]=temperatureRange(sensor.temperatureType);if(value<min||value>max)throw new Error('INVALID_ANALOG_INPUT');}
      else if(!Number.isInteger(value)||value<0||value>(sensor.kind===1?1023:10000))throw new Error('INVALID_ANALOG_INPUT');
      schedule(id,{at,componentId,value});
    },
    drainFaultEvents: () => {const events=faultEvents;faultEvents=[];return events;},
  };
}

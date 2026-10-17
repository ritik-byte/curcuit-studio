import {DcCircuit} from './circuit.ts';
import type {Runtime,RuntimeEvent,AcceptedInput} from '../../../integrations/avr8js/src/runtime.ts';
import {formatCycle} from '../../simulation-protocol/src/time.ts';
interface Core {configure(max:bigint):number;command(id:bigint,kind:number):number;state():number;cycle():bigint;generation():bigint;commit_step(at:bigint):number;next_sequence():bigint;fail_engine():void;input(g:bigint,id:bigint,at:bigint,v:number):number;input_due():bigint;step_budget(at:bigint):bigint}
const check=(code:number)=>{if(code)throw new Error('CORE_'+code);};
export async function createDcRuntime(wasm:Uint8Array,max:bigint,project:unknown):Promise<Runtime>{
 formatCycle(max);const circuit=new DcCircuit(project),{instance}=await WebAssembly.instantiate(new Uint8Array(wasm)),core=instance.exports as unknown as Core;check(core.configure(max));
 const queued=new Map<bigint,{at:bigint;id:string;pressed:boolean}>(),inputs:AcceptedInput[]=[];
 let last:{key:bigint;at:bigint;id:string;pressed:boolean}|undefined,partial:RuntimeEvent[]=[],initial=true,lastFrame=0n;
 function sequence(){const n=core.next_sequence();if(!n)throw new Error('TRACE_LIMIT');return n.toString();}
 function due(){let id:bigint;while((id=core.input_due())!==0n){const v=queued.get(id)!;queued.delete(id);inputs.push({id:id.toString(),requestedCycle:v.at.toString(),cycle:core.cycle().toString(),generation:core.generation().toString(),sequence:sequence(),componentId:v.id,pressed:v.pressed});circuit.contact(v.id,v.pressed);}}
 function frame(events:RuntimeEvent[],readings:ReturnType<DcCircuit['step']>){for(const r of readings)for(const [property,value]of Object.entries(r))if(property!=='id')events.push({schemaVersion:1,generation:core.generation().toString(),cycle:core.cycle().toString(),sequence:sequence(),actuator:{componentId:r.id,property:property as NonNullable<RuntimeEvent['actuator']>['property'],value:Number(value)}});}
 function advance(until:bigint){formatCycle(until);if(core.state()!==2)return[];const events:RuntimeEvent[]=[];
  try{due();if(initial){initial=false;frame(events,circuit.step(0));}
   // Fixed 1ms grid, split exactly at scheduled contact changes and requested boundaries.
   if(until<=core.cycle())return events;
   const grid=(core.cycle()/16000n+1n)*16000n,target=core.step_budget(until<grid?until:grid);
   if(!target)throw new Error('CORE_5');if(target<=core.cycle())throw new Error('CORE_5');
   let readings=circuit.step(Number(target-core.cycle())/16000000);check(core.commit_step(target));due();
   // Inputs at this boundary change the circuit instantaneously. Refresh the
   // electrical solution without integrating mechanics a second time.
   if(!circuit.measurements())readings=circuit.step(0);
   if(target-lastFrame>=320000n){lastFrame=target;frame(events,readings);}return events;
  }catch(e){partial=events;core.fail_engine();throw e;}
 }
 return{measurements:(pins)=>circuit.measurements(pins),command(id,kind){formatCycle(id);const before=core.generation();check(core.command(id,kind));if(core.generation()!==before){circuit.reset();queued.clear();inputs.length=0;last=undefined;partial=[];initial=true;lastFrame=0n;}},advance,step:()=>advance((core.cycle()/16000n+1n)*16000n),cycle:()=>core.cycle(),generation:()=>core.generation(),state:()=>core.state(),acceptedInputs:()=>inputs.slice(),drainFaultEvents(){const e=partial;partial=[];return e;},analog(){throw new Error('DC_ANALOG_INPUT_UNAVAILABLE');},input(key,at,pressed,id){formatCycle(key);formatCycle(at);if(!id||!circuit.contacts.has(id)||typeof pressed!=='boolean')throw new Error('INVALID_INPUT');if(last?.key===key&&(last.at!==at||last.id!==id||last.pressed!==pressed))throw new Error('CORE_3');check(core.input(core.generation(),key,at,Number(pressed)));last={key,at,id,pressed};if(!queued.has(key)&&!inputs.some(v=>v.id===key.toString()))queued.set(key,{at,id,pressed});}};
}

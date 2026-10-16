import {createDcRuntime} from '../../../packages/simulation-dc/src/runtime.ts';
import {isCodeFree} from '../../../packages/project-schema/src/boards.ts';
import {createRuntime, type Runtime, type RuntimeEvent} from "../../../integrations/avr8js/src/runtime.ts";
let runtime:Runtime|undefined, busy=false, pending=0, batch=0, failed=false;
let wall=0, startCycle=0n, fast=false;
let events:RuntimeEvent[]=[];
let inputCursor=0;
let measurementPins:string[]|undefined;
let timer:ReturnType<typeof setTimeout>;
const wake=new MessageChannel();wake.port1.onmessage=()=>tick();
const post=(message:unknown)=>self.postMessage(message);
function snapshot(extra:Record<string,unknown>={}) { post({type:"status",cycle:runtime?.cycle().toString()??"0",generation:runtime?.generation().toString()??"0",state:runtime?.state()??0,...extra}); }
function fault(error:unknown) { failed=true; events.push(...(runtime?.drainFaultEvents()??[]));const inputs=runtime?.acceptedInputs().slice(inputCursor)??[];snapshot({type:"error",error:String(error instanceof Error?error.message:error),partial:true,events,inputs});events=[]; }
function anchor() { wall=performance.now(); startCycle=runtime!.cycle(); }
function flush() {
  if(pending || !runtime)return;
  const accepted=runtime.acceptedInputs(); const inputs=accepted.slice(inputCursor); inputCursor=accepted.length;
  pending=++batch;
  snapshot({type:"batch",batch:pending,events,inputs,measurements:measurementPins?runtime.measurements?.(measurementPins):undefined}); events=[];
}
function tick() {
  clearTimeout(timer);
  try {
    if(runtime && !failed && !pending && runtime.state()===2) {
      const deadline=performance.now()+8;
      const target=fast?960000000n:startCycle+BigInt(Math.floor((performance.now()-wall)*16000));
      while(performance.now()<deadline && runtime.cycle()<target && events.length<4096) {
        const before=runtime.cycle(); events.push(...runtime.advance(target));
        if(runtime.cycle()===before)break;
      }
      flush();
    }
  } catch(error) { fault(error); }
  timer=setTimeout(tick,fast?100:4);
}
setInterval(()=>snapshot({type:"heartbeat"}),250);
setTimeout(tick,4);
self.onmessage=async(event:MessageEvent)=>{
  const m=event.data;
  try {
    if(m.type==='measure'){
      measurementPins=Array.isArray(m.terminals)&&m.terminals.length<=2&&m.terminals.every((p:unknown)=>typeof p==='string'&&p.length<=160)?m.terminals:undefined;
      if(runtime)snapshot({type:'measurement',measurements:measurementPins?runtime.measurements?.(measurementPins):undefined});
      return;
    }

    if(m.type==="ack") { if(m.batch===pending){pending=0;if(fast&&runtime?.state()===2)wake.port2.postMessage(0);} return; }
    if(m.type==="init") {
      if(runtime||busy)throw new Error("ALREADY_INITIALIZED"); busy=true;
      const bytes=await (await fetch("/core.wasm")).arrayBuffer();
      runtime=isCodeFree(m.project)?await createDcRuntime(new Uint8Array(bytes),BigInt(m.project.simulation.maxCycles),m.project):await createRuntime(new Uint8Array(bytes),new Uint8Array(m.program),BigInt(m.project.simulation.maxCycles),m.project);
      busy=false; snapshot({type:"ready"}); return;
    }
    if(!runtime||busy)throw new Error("NOT_READY");
    if(m.type==="command") {
      runtime.command(BigInt(m.id),m.kind);
      if(m.kind===5) { failed=false;events=[];pending=0;inputCursor=0; }
      if(m.kind===1||m.kind===3)anchor();
      snapshot({type:"ack",id:m.id}); return;
    }
    if(m.type==="input") {
      runtime.input(BigInt(m.id),m.at===undefined?runtime.cycle():BigInt(m.at),m.pressed,m.componentId);
      snapshot({type:"inputAck",id:m.id}); return;
    }
    if(m.type==='analog'){
      runtime.analog(BigInt(m.id),m.at===undefined?runtime.cycle():BigInt(m.at),m.componentId,m.value,m.property);
      snapshot({type:'inputAck',id:m.id});return;
    }
    if(m.type==="speed") {fast=m.fast===true;anchor();return;}
    throw new Error("UNKNOWN_MESSAGE");
  } catch(error) {fault(error);}
};

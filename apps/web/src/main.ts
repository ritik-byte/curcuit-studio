import {createSignal,createEffect,onMount} from "solid-js";
import {render} from "solid-js/web";
import h from "solid-js/h";
import * as monaco from "monaco-editor/editor/editor.api.js";
import "monaco-editor/languages/definitions/cpp/register.js";
import {createCanvas} from "./canvas.ts";
import {createWindows} from './windows.ts';
import {createPcbView} from './pcb-view.ts';
import {writePcb,bomCsv} from '../../../packages/project-schema/src/pcb.ts';
import {newProject,parseProject,ProjectStore,type Project} from "../../../packages/project-schema/src/storage.ts";
import {ProjectHistory} from "../../../packages/project-schema/src/history.ts";
import {boardFor} from '../../../packages/project-schema/src/boards.ts';
import {sensorExample} from '../../../packages/project-schema/src/examples.ts';
import{catalog,categories,parts,searchParts,type PartDefinition}from'../../../packages/project-schema/src/catalog.ts';
import{roboticsExample}from'../../../packages/project-schema/src/robotics-examples.ts';
import photos from '../photos.json' with{type:'json'};
import {parseDiagnostics,type SketchDiagnostic} from './diagnostics.ts';
import profile from "../../../packages/project-schema/uno-profile.json" with {type:"json"};
import type {RuntimeEvent,AcceptedInput} from "../../../integrations/avr8js/src/runtime.ts";

(globalThis as any).MonacoEnvironment={getWorker:()=>new Worker('/editor.worker.js',{type:'module',name:'circuit-editor'})};
const states=["Created","Ready","Running","Paused","Stopped","Failed"];
const explain:Record<string,string>={
 MISSING_COMPONENT:"Check circuit components. For an LED, include a 220 Ω resistor in series.",
 POWER_SHORT:"Power rails or D13 are shorted. Separate 5V, 3.3V, and GND before running.",
 SENSOR_POWER:"Connect the sensor VCC to 5V (or 3.3V for analog modules) and its GND to board GND.",
 SENSOR_SIGNAL:"Connect the sensor SIG to an available analog input (A0–A5 on Uno, A0–A7 on Nano).",
 ANALOG_DRIVER_CONFLICT:"Each analog sensor needs its own ADC pin. Two sensor outputs cannot share a pin.",
 INPUT_MODEL_CONFLICT:"This profile supports one D2 input: a button, switch, or powered PIR.",
 REVERSED_LED:"The LED is reversed. Connect A toward D13 and K toward GND.",
 FLOATING_BUTTON:"Connect one button pin to D2 and the other to GND.",
 RESISTOR_BYPASSED:"The LED needs the 220 Ω resistor in series. Remove the bypass or reconnect the resistor.",
 UNSUPPORTED_TOPOLOGY:"Use a D13 → resistor → LED → GND path, and a D2 → button/sensor → GND path. LED and resistor may swap order.",
 FLOATING_INPUT:"D2 has no defined level. Use pinMode(2, INPUT_PULLUP) before reading inputs.",
 DRIVER_CONTENTION:"D2 drives HIGH while an input connects it to GND. Configure D2 as INPUT_PULLUP.",
 TRACE_LIMIT:"The trace limit was reached. The exported trace is partial; reset to start again.",
 CORE_5:"The simulation reached its configured cycle or event limit. The trace is partial.",
 MOTOR_DRIVER_REQUIRED:'Use an A4988, a bipolar stepper and the 12V motor supply together. Open the Stepper example for complete wiring.',
 ACTUATOR_WIRING:'Check the actuator signal and driver wiring. Open its example for the supported connections.',
 INVALID_MICROSTEP_MODE:'Choose full, half, quarter, eighth or sixteenth stepping with the A4988 MS pins.',
};
const sha=async(bytes:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(bytes)))).map(v=>v.toString(16).padStart(2,'0')).join('');
function download(name:string,value:unknown) {const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}

function App() {
 const store=new ProjectStore({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)});
 let initial=newProject(),initialError="",initialSaved=false;
 try {const latest=store.list().at(-1);if(latest){initial=latest;initialSaved=true;}} catch(e){initialError=String(e);}
 const history=new ProjectHistory(initial);
 const [canUndo,setCanUndo]=createSignal(false),[canRedo,setCanRedo]=createSignal(false);
 const [selectedWire,setSelectedWire]=createSignal<string|undefined>(undefined);
 const [saving,setSaving]=createSignal(false);
 let autosaveTimer:ReturnType<typeof setTimeout>|undefined;
 function syncHistory(){setCanUndo(history.canUndo());setCanRedo(history.canRedo());}

 const [project,setProject]=createSignal(initial),[saved,setSaved]=createSignal(initialSaved),[notice,setNotice]=createSignal(initialError||"Connect, code, and explore. Build the sketch to start your first simulation."),[error,setError]=createSignal(!!initialError);
 const [state,setState]=createSignal("Created"),[cycle,setCycle]=createSignal("0"),[generation,setGeneration]=createSignal("0"),[led,setLed]=createSignal(false),[pressed,setPressed]=createSignal(false);
 const [buildState,setBuildState]=createSignal("idle"),[diagnostics,setDiagnostics]=createSignal("No build yet. Your sketch compiles locally in the isolated WSL2 builder."),[count,setCount]=createSignal(0);
 const [hasProgram,setHasProgram]=createSignal(false);
 const [initializing,setInitializing]=createSignal(false);
 const [panels,setPanels]=createSignal({parts:true,code:false,properties:false,serial:false,projects:false,output:false,help:false,info:false});
 const [workspace,setWorkspace]=createSignal<'circuit'|'pcb'>('circuit');
 const [infoTitle,setInfoTitle]=createSignal('Workspace information'),[infoText,setInfoText]=createSignal('');
 let windows:ReturnType<typeof createWindows>|undefined,pcbView:ReturnType<typeof createPcbView>|undefined,pcbHost!:HTMLDivElement;
 function showInformation(title:string,message:string){setInfoTitle(title);setInfoText(message);showPanel('info');}
 function exportText(name:string,text:string,mime:string){const url=URL.createObjectURL(new Blob([text],{type:mime})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const [tool,setTool]=createSignal<'select'|'wire'|'pan'>('select'),[grid,setGrid]=createSignal(true),[snap,setSnap]=createSignal(true);
 const [partSearch,setPartSearch]=createSignal(''),[partCategory,setPartCategory]=createSignal('All parts'),[onlyRunnable,setOnlyRunnable]=createSignal(false);
 const [actuators,setActuators]=createSignal<Record<string,Record<string,number|boolean>>>({});
 const [zoomPercent,setZoomPercent]=createSignal(100);
 function togglePanel(panel:keyof ReturnType<typeof panels>){setPanels(p=>({...p,[panel]:!p[panel]}));if(panels()[panel])windows?.focus(panel);}
 function showPanel(panel:keyof ReturnType<typeof panels>){setPanels(p=>({...p,[panel]:true}));windows?.focus(panel);}
 function setCanvasTool(value:'select'|'wire'|'pan'){setTool(value);canvas?.setTool(value);firstPin=undefined;}
 function zoomBy(factor:number){canvas?.zoomBy(factor);setZoomPercent(Math.round((canvas?.view().zoom??1)*100));}
 function fitCanvas(){if(workspace()==='pcb'){pcbView?.fit();return;}canvas?.fit();setZoomPercent(Math.round((canvas?.view().zoom??1)*100));}
 async function exportCanvas(){if(!canvas)return;try{const a=document.createElement('a');a.href=await canvas.exportPng();a.download=project().title+'.png';a.click();}catch(e){report(e);}}
 function observeActuators(events:RuntimeEvent[]){const changed=events.filter(e=>e.actuator);if(changed.length)setActuators(previous=>{const next=structuredClone(previous);for(const e of changed){const a=e.actuator!;(next[a.componentId]??={})[a.property]=a.value;}return next;});}
 function removePart(){change(p=>{const c=p.components.find(c=>c.id===selected());if(!c||parts[c.type]?.board)throw new Error('The board cannot be removed.');p.components=p.components.filter(c=>c.id!==selected());p.wires=p.wires.filter(w=>w.from.componentId!==selected()&&w.to.componentId!==selected());});}
 function rotatePart(){change(p=>{const c=p.components.find(c=>c.id===selected());if(c)c.rotation=(c.rotation+90)%360;});}
 function addCatalogPart(part:PartDefinition){if(part.status==='planned')return;if(part.board){switchProject(newProject(part.type==='uno'?'blank':part.type as 'nano'|'esp32'));}else add(part.type);}
 function photoFor(type:string){return (photos as Record<string,{file:string;author:string;source:string;license:string;licenseUrl:string}>)[type];}
 const [serial,setSerial]=createSignal(''),[serialDropped,setSerialDropped]=createSignal(0);
 const [issues,setIssues]=createSignal<SketchDiagnostic[]>([]),[liveSensors,setLiveSensors]=createSignal<Record<string,number>>({});
 const building=()=>['queued','running'].includes(buildState());
 const runnable=()=>boardFor(project()).runnable;
 function appendSerial(events:RuntimeEvent[]){const added=events.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte!)).join('');if(!added)return;const value=serial()+added;setSerialDropped(n=>n+Math.max(0,value.length-16384));setSerial(value.slice(-16384));}
 function sensorValue(key:'value'|'lux'){const c=component();return c?liveSensors()[c.id]??c.properties[key]??(key==='value'?512:500):0;}
 function adjustSensor(key:'value'|'lux',value:number){const c=component();if(!c)return;if(['Running','Paused'].includes(state())){setLiveSensors(v=>({...v,[c.id]:value}));worker?.postMessage({type:'analog',id:(++inputId).toString(),componentId:c.id,value});}else change(p=>{p.components.find(x=>x.id===c.id)!.properties[key]=value;});}
 function setCompilerOutput(output:string){setDiagnostics(output);const parsed=parseDiagnostics(output);setIssues(parsed);const model=editor?.getModel();if(model)monaco.editor.setModelMarkers(model,'compiler',parsed.map(d=>({startLineNumber:d.line,endLineNumber:d.line,startColumn:d.column,endColumn:d.column+1,message:d.message,severity:d.severity==='error'?monaco.MarkerSeverity.Error:d.severity==='warning'?monaco.MarkerSeverity.Warning:monaco.MarkerSeverity.Info})));}
 function jumpTo(d:SketchDiagnostic){showPanel('code');editor.focus();editor.setPosition({lineNumber:d.line,column:d.column});editor.revealLineInCenter(d.line);}
 const [library,setLibrary]=createSignal<Project[]>([]),[selected,setSelected]=createSignal("resistor"),[from,setFrom]=createSignal("uno:D13"),[to,setTo]=createSignal("resistor:1");
 let canvasHost!:HTMLDivElement,editorHost!:HTMLDivElement,importFile!:HTMLInputElement;
 let editor:monaco.editor.IStandaloneCodeEditor,canvas:Awaited<ReturnType<typeof createCanvas>>|undefined;
 let worker:Worker|undefined,token="",job="",program:Uint8Array|undefined,sourceHash="",firmwareHash="",runProject:Project|undefined;
 try{token=sessionStorage.getItem('circuit-studio.session')??'';}catch{}
 let commandId=0n,inputId=0n,lastHeartbeat=0,workerCount=0,dirtyEditor=false,partial=false,ready=false,runId="",lastControl=0;
 const trace:RuntimeEvent[]=[],inputs:AcceptedInput[]=[],latencies:number[]=[],sent=new Map<string,number>();
 let pendingControl=false,initResolve:((value?:unknown)=>void)|undefined,initReject:((reason?:unknown)=>void)|undefined;
 const locked=()=>initializing()||["Running","Paused"].includes(state())||["queued","running"].includes(buildState());
 const tell=(message:string,bad=false)=>{setNotice(message);setError(bad);};
 const report=(e:unknown)=>{const code=e instanceof Error?e.message:String(e);if(code.startsWith('SIMULATION_INSTANCE_LIMIT:')){tell('The circuit can be edited and routed with repeated parts. The current AVR simulation supports one '+code.split(':')[1]+' model per run.',true);return;}if(code.startsWith('MODEL_NOT_IMPLEMENTED:')){tell(code.split(':')[1]+' is available for layout editing. Remove it from this circuit to run the supported models.',true);return;}if(code.startsWith('UNSUPPORTED_SIMULATION_PIN:')){tell('This pin is available for layout editing only: '+code.split(':').slice(1).join(' ')+'. Use D13 output, D2 input, or analog ADC inputs.',true);return;}const io=code.match(/^UNSUPPORTED_IO_(READ|WRITE):(\d+)$/);tell(explain[code]??(io?`This sketch accesses an unsupported peripheral register (0x${Number(io[2]).toString(16)}). Use the D13 LED, D2 button and Timer0 digital profile; Supported operations are D13/D2 digital I/O, connected analog sensors, Timer0, and serial TX. PWM and other peripherals are unavailable.`:code),true);};
 function refreshLibrary(){try{setLibrary(store.list());}catch(e){report(e);}}
 function destroyWorker(){if(worker){worker.terminate();worker=undefined;workerCount--;}setInitializing(false); pendingControl=false;sent.clear();}
 function invalidate(){setActuators({});destroyWorker();program=undefined;setHasProgram(false);sourceHash="";firmwareHash="";setState("Created");setCycle("0");setLed(false);setPressed(false);trace.length=0;inputs.length=0;setCount(0);setSerial('');setSerialDropped(0);setLiveSensors({});setIssues([]);if(editor?.getModel())monaco.editor.setModelMarkers(editor.getModel()!,'compiler',[]);}

 function scheduleAutosave(){
   clearTimeout(autosaveTimer);
   autosaveTimer=setTimeout(()=>{
     if(!saved()&&!locked()){
       setSaving(true);
       try{store.save(project());setSaved(true);refreshLibrary();}
       catch{}
       finally{setSaving(false);}
     }
   },1500);
 }

 function change(fn:(p:Project)=>void,sourceChanged=false){
   if(locked())return;
   const p=structuredClone(project());
   fn(p);
   p.revision++;
   setProject(p);
   history.push(p);
   syncHistory();
   setSaved(false);
   scheduleAutosave();
   if(sourceChanged)invalidate();
   else if(worker){destroyWorker();setState("Created");setLed(false);}
 }

 function undo(){
   if(locked()||!canUndo())return;
   const p=history.undo();
   if(!p)return;
   invalidate();
   setProject(p);
   syncHistory();
   setSaved(false);
   scheduleAutosave();
   dirtyEditor=true;
   editor?.setValue(p.firmware.files[0].content);
   dirtyEditor=false;
   tell("Undo applied.");
 }

 function redo(){
   if(locked()||!canRedo())return;
   const p=history.redo();
   if(!p)return;
   invalidate();
   setProject(p);
   syncHistory();
   setSaved(false);
   scheduleAutosave();
   dirtyEditor=true;
   editor?.setValue(p.firmware.files[0].content);
   dirtyEditor=false;
   tell("Redo applied.");
 }

 function save(){try{clearTimeout(autosaveTimer);store.save(project());setSaved(true);refreshLibrary();tell("Saved in this browser. Export a project file for a portable backup.");return true;}catch(e){report(e);return false;}}
 function switchProject(p:Project){
   if(locked())return;
   if(!saved()&&!save())return;
   invalidate();
   setProject(p);
   setActuators({});setPanels(v=>({...v,projects:false}));
   history.reset(p);
   syncHistory();
   setSelectedWire(undefined);
   const boardComp = p.components.find(c => ['uno','nano','esp32'].includes(c.type)) ?? p.components[0];
   if(boardComp) {
     const bPins:readonly string[] = profile.pins[boardComp.type as keyof typeof profile.pins] ?? [];
     setFrom(boardComp.id + ':' + (bPins.includes('D13') ? 'D13' : bPins[0] ?? 'D2'));
     const other = p.components.find(c => c.id !== boardComp.id);
     if(other) {
       const oPins = profile.pins[other.type as keyof typeof profile.pins] ?? ['1'];
       setTo(other.id + ':' + oPins[0]);
       setSelected(other.id);
     } else {
       setTo(boardComp.id + ':' + (bPins[1] ?? bPins[0]));
       setSelected(boardComp.id);
     }
   }
   setSaved(library().some(item=>item.id===p.id));
   dirtyEditor=true;
   editor?.setValue(p.firmware.files[0].content);
   dirtyEditor=false;
   tell("Project opened. Build the sketch when you’re ready.");
 }

 function deleteSelectedWire(){
   const id=selectedWire();
   if(!id||locked())return;
   change(p=>{p.wires=p.wires.filter(w=>w.id!==id);});
   setSelectedWire(undefined);
   tell("Wire removed.");
 }

 function toggleSwitch(id:string){
   if(['Running','Paused'].includes(state())){press(!pressed());return;}
   if(locked())return;
   change(p=>{
     const sw=p.components.find(c=>c.id===id);
     if(sw){
       const nextClosed=!(sw.properties as any).closed;
       (sw.properties as any).closed=nextClosed;
       tell(`Switch turned ${nextClosed?'ON':'OFF'}.`);
       if(['Running','Paused'].includes(state()))press(nextClosed);
     }
   });
 }

 function triggerPirMotion(){
   if(!['Running','Paused'].includes(state()))return;
   const next=!pressed();
   press(next);
   tell(next?'PIR sensor: motion detected!':'PIR sensor: motion cleared.');
 }

 async function api(path:string,method="GET",body?:unknown){
   const response=await fetch('/api/'+path,{method,headers:{'X-Circuit-Client':'1','X-Circuit-Session':token,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
   const value=await response.json();if(!response.ok)throw new Error(value.error??`HTTP ${response.status}`);return value;
 }
 async function build(){
  if(!runnable()){report('ESP32 is available for layout editing; its compiler and simulation engine are not installed.');return;}
  if(locked())return;invalidate();setBuildState("queued");setDiagnostics("Waiting for the local builder…");
  const source=project().firmware.files[0].content;
  const target=boardFor(project()).target;
  setCompilerOutput('Compiling '+target+'…');
  try{
   async function session(){token=(await api('session','POST')).token;try{sessionStorage.setItem('circuit-studio.session',token);}catch{}}
   if(!token)await session();
   let submitted;
   try{submitted=await api('builds','POST',{source,target});}catch(e){if(!(e instanceof Error)||e.message!=='SESSION_REQUIRED')throw e;await session();submitted=await api('builds','POST',{source,target});}
   job=submitted.id;
   let result=submitted;
   while(['queued','running'].includes(result.state)) {setBuildState(result.state);await new Promise(r=>setTimeout(r,200));result=await api('builds/'+job);}
   setBuildState(result.state);setCompilerOutput(result.diagnostics||result.state);
   if(result.state!=='succeeded'){showPanel('output');showPanel('code');throw new Error(`Build ${result.state}. See compiler output below.`);}
   const bytes=Uint8Array.from(atob(result.firmware),(s:string)=>s.charCodeAt(0));
   if(result.target!==target||bytes.length>boardFor(project()).applicationBytes||result.sourceHash!==await sha(new TextEncoder().encode(source))||result.firmwareHash!==await sha(bytes)||result.profile!==project().firmware.toolchainProfile)throw new Error('BUILD_PROVENANCE_MISMATCH');
   program=bytes;setHasProgram(true);sourceHash=result.sourceHash;firmwareHash=result.firmwareHash;tell(`Build complete · ${bytes.length.toLocaleString()} bytes. Run to test your circuit.`);
  }catch(e){if(['queued','running'].includes(buildState())){if(job)try{await api('builds/'+job,'DELETE');}catch{}setBuildState('failed');}else if(buildState()==='succeeded')setBuildState('failed');report(e);}
  finally{job='';}
 }
 function clearTrace(){setActuators({});trace.length=0;inputs.length=0;setCount(0);partial=false;setLed(false);setPressed(!!project().components.find(c=>c.type==='switch'?c.properties.closed:c.type==='pir'?c.properties.motion:false));setLiveSensors({});setSerial('');setSerialDropped(0);}
 async function initialize(){
   if(worker)return;if(!program)throw new Error("Build the current sketch before running.");
   runProject=structuredClone(project());runId=crypto.randomUUID();clearTrace();
   setInitializing(true);
   worker=new Worker('/simulation.js',{type:'module',name:'circuit-simulation'});workerCount++;lastHeartbeat=performance.now();
   worker.onerror=e=>{report(e.message);partial=true;destroyWorker();setState('Failed');initReject?.(new Error(e.message));initReject=undefined;};
   worker.onmessage=({data:m})=>{
     lastHeartbeat=performance.now();
     if(m.type==='ready'){
       setInitializing(false);
       setState('Ready');setCycle(m.cycle);setGeneration(m.generation);initResolve?.();initResolve=undefined;initReject=undefined;
       const activeSw=runProject?.components.find(c=>c.type==='switch'&&(c.properties as any).closed);
       if(activeSw)press(true);
       return;
     }
     if(m.type==='error'){
       observeActuators(m.events??[]);
       appendSerial(m.events??[]);
       trace.push(...(m.events??[]));inputs.push(...(m.inputs??[]));setCount(trace.length+inputs.length);partial=true;report(m.error);setState('Failed');setPressed(false);
       initReject?.(new Error(m.error));initReject=undefined;destroyWorker();return;
     }
     if(m.type==='ack') {const start=sent.get(m.id);if(start!==undefined){latencies.push(performance.now()-start);if(latencies.length>1000)latencies.shift();sent.delete(m.id);}pendingControl=false;}
     if(m.type==='batch') {
       if(m.generation===generation()){
         observeActuators(m.events);
         appendSerial(m.events);
         trace.push(...m.events);inputs.push(...m.inputs);setCount(trace.length+inputs.length);
         for(const event of m.events)if(event.pin==='D13')setLed(event.drive==='HIGH');
       }
       worker?.postMessage({type:'ack',batch:m.batch});
     }
     if(m.generation!==generation()&&m.type==='ack'){clearTrace();setGeneration(m.generation);}
     if(m.cycle!==undefined){setCycle(m.cycle);setState(states[m.state]??'Failed');}
     if(m.type==='ack'&&lastControl===4){setPressed(false);setLiveSensors({});destroyWorker();}
   };
   const loaded=new Promise((resolve,reject)=>{initResolve=resolve;initReject=reject;});
   worker.postMessage({type:'init',program,project:runProject});await loaded;
 }
 function control(kind:number){
   if(!worker||initializing()||pendingControl)return;pendingControl=true;lastControl=kind;const id=(++commandId).toString();sent.set(id,performance.now());worker.postMessage({type:'command',id,kind});
 }
 async function run(){if(initializing())return;try{if(['Stopped','Failed'].includes(state())&&worker)control(5);await initialize();control(state()==='Paused'?3:1);}catch(e){if(initializing())destroyWorker();report(e);}}
 function press(down:boolean){if(!['Running','Paused'].includes(state())||pressed()===down)return;setPressed(down);worker?.postMessage({type:'input',id:(++inputId).toString(),pressed:down});}
 function connect(){change(p=>{if(p.wires.length>=2000)throw new Error('WIRE_LIMIT');if(from()===to())throw new Error('Choose two different pins.');const [fc,fp]=from().split(':'),[tc,tp]=to().split(':');if(!p.components.some(c=>c.id===fc)||!p.components.some(c=>c.id===tc))throw new Error('Choose pins on existing components.');p.wires.push({id:'wire-'+crypto.randomUUID(),from:{componentId:fc,pinId:fp},to:{componentId:tc,pinId:tp}});});tell('Wire connected.');}
 let firstPin:string|undefined;
 function pickPin(id:string,pin:string){const value=id+':'+pin;if(!firstPin){firstPin=value;setFrom(value);tell(`Selected ${id} ${pin}. Select the other pin to connect.`);}else{setTo(value);firstPin=undefined;try{connect();}catch(e){report(e);}}}
 function component(){return project().components.find(c=>c.id===selected());}
 function add(type:string,position?:{x:number;y:number}){
   if(locked())return;let id=type;
   change(p=>{
     if(p.components.length>=500)throw new Error('The editor supports up to 500 components.');
     let n=2;while(p.components.some(c=>c.id===id))id=type+'-'+n++;
     let props: any = {...parts[type]?.defaults};
     if(type==='resistor') props = {resistanceOhms:220};
     else if(type==='led') props = {color:'red'};
     else if(type==='switch') props = {closed:false};
     else if(type==='pir') props = {motion:false};
     else if(type==='potentiometer') props = {value:512};
     else if(type==='photoresistor') props = {lux:500};
     else if(type==='ultrasonic') props = {distanceCm:50};
     else if(type==='dht22') props = {temperatureC:24, humidityPercent:50};

     const pos = type==='switch'?{x:400,y:280}
       :type==='buzzer'?{x:500,y:280}
       :type==='pir'?{x:420,y:280}
       :type==='ultrasonic'?{x:360,y:300}
       :type==='potentiometer'?{x:480,y:280}
       :type==='photoresistor'?{x:480,y:160}
       :type==='dht22'?{x:360,y:160}
       :{x:360,y:230};
     const r=canvasHost.getBoundingClientRect(),center=canvas?.world(r.left+r.width*.6,r.top+r.height*.45),placed=position??center??pos;
     p.components.push({id,type,modelVersion:'1.0.0',position:{x:Math.round(placed.x/20)*20,y:Math.round(placed.y/20)*20},rotation:0,properties:props});
   });
   setSelected(id);setCanvasTool('select');
 }
 function duplicatePart(){const c=component();if(!c||parts[c.type]?.board)return;change(p=>{if(p.components.length>=500)throw new Error('Component limit reached.');let n=2,id=c.type+'-'+n;while(p.components.some(c=>c.id===id))id=c.type+'-'+(++n);p.components.push({...structuredClone(c),id,position:{x:Math.min(100000,c.position.x+40),y:Math.min(100000,c.position.y+40)}});setSelected(id);});}
 function exportTrace(){download(project().title+'.trace.json',{schemaVersion:1,runId,profile:project().board.profile,versions:{avr8js:'0.21.1',core:'verified-hardware-v1',models:'1.0.0',toolchain:project().firmware.toolchainProfile},firmwareHash,sourceHash,project:runProject,generation:generation(),cycle:cycle(),partial,events:trace,inputs});}
 const safe=(action:()=>void)=>()=>{try{action();}catch(e){report(e);}};
 const button=(label:string,action:()=>void,disabled:()=>boolean=()=>false,className='')=>h('button',{onClick:safe(action),disabled,class:className},label);
 const infoButton=(title:string,message:string|(()=>string))=>h('button.info-button',{'aria-label':title+' information',title:title,onClick:()=>showInformation(title,typeof message==='function'?message():message)},'ⓘ');
 const menu=(name:string,items:[string,()=>void,(()=>boolean)?][])=>h('details.menu',h('summary',name),h('.menu-dropdown',...items.map(([label,action,disabled])=>button(label,()=>{action();document.querySelectorAll('details.menu[open]').forEach(e=>e.removeAttribute('open'));},disabled??(()=>false)))));
 const toggleGrid=()=>{setGrid(v=>!v);canvas?.setGrid(grid());};const toggleSnap=()=>{setSnap(v=>!v);canvas?.setSnap(snap());};
 const panelClass=()=>Object.entries(panels()).filter(([,open])=>open).map(([name])=>'show-'+name).join(' ');
 const partCards=()=>searchParts(partSearch(),partCategory(),onlyRunnable()).map(part=>h('article.part-card',{'data-part':part.type,draggable:!part.board&&part.status!=='planned',onDragStart:(e:DragEvent)=>{if(locked()||part.board||part.status==='planned'){e.preventDefault();return;}e.dataTransfer?.setData('application/x-circuit-part',part.type);if(e.dataTransfer)e.dataTransfer.effectAllowed='copy';}},
   h('div.part-photo',photoFor(part.type)?h('img',{src:photoFor(part.type).file,alt:'Photograph of '+part.name,loading:'lazy',decoding:'async'}):h('div.part-placeholder',h('span',part.visual==='motor'?'⚙':part.visual==='display'?'▣':part.visual==='board'?'▦':'◇'),h('small','Diagram / no photo'))),
   h('.part-card-copy',h('strong',part.name),h('span',{class:'part-status '+part.status},part.status==='simulation'?'Simulated':part.status==='layout'?'Layout only':'Planned'),infoButton(part.name,part.description+'\nTerminals: '+part.pins.join(', ')),
    
    photoFor(part.type)?h('a.photo-credit',{href:photoFor(part.type).source,target:'_blank',rel:'noreferrer',title:photoFor(part.type).author+' · '+photoFor(part.type).license},'Photo credit ↗'):null,
    button(part.status==='planned'?'Engine required':part.board?'New '+part.name:'Add '+part.name,()=>addCatalogPart(part),()=>locked()||part.status==='planned'||project().components.length>=500,'small'))));
 const pinOptions=(current:()=>string)=>()=>project().components.flatMap(c=>(profile.pins[c.type as keyof typeof profile.pins] ?? []).map(pin=>h('option',{value:c.id+':'+pin,selected:()=>current()===c.id+':'+pin},c.id+' · '+pin)));

 onMount(async()=>{
   refreshLibrary();
   monaco.editor.defineTheme('circuit',{base:'vs',inherit:true,rules:[],colors:{'editor.background':'#ffffff','editorLineNumber.foreground':'#a6b7ad','editor.lineHighlightBackground':'#f4f8f5','editor.selectionBackground':'#d5e8de'}});
   editor=monaco.editor.create(editorHost,{value:project().firmware.files[0].content,language:'cpp',theme:'circuit',automaticLayout:true,minimap:{enabled:false},fontSize:13,lineHeight:23,scrollBeyondLastLine:false,padding:{top:20},tabSize:2,ariaLabel:'Sketch source',wordWrap:'on',stickyScroll:{enabled:false}});
   editor.addAction({id:'circuit.build',label:'Build sketch',keybindings:[monaco.KeyMod.CtrlCmd|monaco.KeyCode.Enter],run:()=>{void build();}});
   editor.addAction({id:'circuit.save',label:'Save project locally',keybindings:[monaco.KeyMod.CtrlCmd|monaco.KeyCode.KeyS],run:()=>{save();}});
   monaco.languages.registerCompletionItemProvider('cpp',{provideCompletionItems(model,position){
     const word=model.getWordUntilPosition(position),range={startLineNumber:position.lineNumber,endLineNumber:position.lineNumber,startColumn:word.startColumn,endColumn:word.endColumn};
     return {suggestions:[
       {label:'serialSetup',detail:'Initialize the serial monitor',insertText:'Serial.begin(115200);'},
       {label:'serialPrint',detail:'Print a value and a newline',insertText:'Serial.println(${1:value});'},
       {label:'analogSample',detail:'Read a connected ADC sensor',insertText:'int ${1:value} = analogRead(${2:A0});'},
       {label:'digitalInput',detail:'Configure a D2 button or switch',insertText:'pinMode(2, INPUT_PULLUP);'},
     ].map(item=>({...item,range,kind:monaco.languages.CompletionItemKind.Snippet,insertTextRules:monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet}))};
   }});
   editor.onDidChangeModelContent(()=>{if(!dirtyEditor)change(p=>p.firmware.files[0].content=editor.getValue(),true);});
   try{
     canvas=await createCanvas(canvasHost,(id,x,y)=>change(p=>{p.components.find(c=>c.id===id)!.position={x,y};}),pickPin,setSelectedWire,toggleSwitch,triggerPirMotion,id=>{setSelected(id);},zoom=>setZoomPercent(Math.round(zoom*100)));
     canvas.update(project(),led(),pressed(),locked(),selectedWire());
     canvasHost.addEventListener('dblclick',()=>showPanel('properties'));
     canvasHost.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('application/x-circuit-part')){e.preventDefault();e.dataTransfer.dropEffect='copy';}});
     canvasHost.addEventListener('drop',e=>{const type=e.dataTransfer?.getData('application/x-circuit-part');if(type&&parts[type]&&!parts[type].board){e.preventDefault();try{add(type,canvas?.world(e.clientX,e.clientY));}catch(err){report(err);}}});
     pcbView=createPcbView(pcbHost,data=>change(p=>writePcb(p,data)),(message,bad=false)=>{tell(message,bad);showInformation('PCB information',message);});
     pcbView.update(project(),locked());
     windows=createWindows([
       {id:'parts',selector:'.parts-browser',title:'Components',width:265,height:innerHeight-205,side:'left'},
       {id:'properties',selector:'.lower>.panel:first-child',title:'Properties',width:320,height:600},
       {id:'code',selector:'.lab>.panel:nth-child(2)',title:'Code',width:560,height:600},
       {id:'serial',selector:'.serial-panel',title:'Serial monitor',width:620,height:270},
       {id:'output',selector:'.lower>.panel:nth-child(2)',title:'Build output',width:650,height:300},
       {id:'projects',selector:'.library',title:'Projects and examples',width:660,height:470,side:'center'},
       {id:'help',selector:'.fidelity',title:'Help',width:650,height:480,side:'center'},
       {id:'info',selector:'.info-window',title:'Information',width:470,height:330,side:'center'}
     ]);
     ready=true;
   }catch(e){report(e);}

   window.addEventListener('keydown',e=>{
     if(e.key==='Escape'){firstPin=undefined;setCanvasTool('select');document.querySelectorAll('details.menu[open]').forEach(el=>el.removeAttribute('open'));}
     if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!(e.target as HTMLElement)?.closest('.monaco-editor')){e.preventDefault();void build();return;}
     if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&!(e.target as HTMLElement)?.closest('.monaco-editor')){e.preventDefault();save();return;}
     if(locked())return;
     const target=e.target as HTMLElement|null;
     const tag=(target?.tagName??'').toLowerCase();
     if(tag==='input'||tag==='textarea'||tag==='select'||target?.isContentEditable||target?.closest('.monaco-editor,.window-handle,.window-resize'))return;
     if(workspace()==='pcb')return;
     if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='d'){e.preventDefault();duplicatePart();return;}
     if(e.key.toLowerCase()==='v')setCanvasTool('select');
     if(e.key.toLowerCase()==='w')setCanvasTool('wire');
     if(e.key.toLowerCase()==='h')setCanvasTool('pan');
     if(e.key.toLowerCase()==='f')fitCanvas();
     if(e.key.toLowerCase()==='r')rotatePart();
     if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
       e.preventDefault();
       if(e.shiftKey)redo();else undo();
     }else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){
       e.preventDefault();
       redo();
     }else if((e.key==='Delete'||e.key==='Backspace')&&selectedWire()){
       e.preventDefault();
       deleteSelectedWire();
     }else if(e.key==='Delete'){e.preventDefault();removePart();
     }else if(e.key.startsWith('Arrow')){e.preventDefault();const step=e.shiftKey?20:1;change(p=>{const c=p.components.find(c=>c.id===selected());if(c){c.position.x=Math.max(-100000,Math.min(100000,c.position.x+(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0)));c.position.y=Math.max(-100000,Math.min(100000,c.position.y+(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0)));}});
     }
   });
 });
 createEffect(()=>{const p=structuredClone(project()),values=liveSensors(),on=led(),down=pressed(),disabled=locked(),selW=selectedWire();for(const c of p.components)if(values[c.id]!==undefined){if(c.type==='potentiometer')c.properties.value=values[c.id];if(c.type==='photoresistor')c.properties.lux=values[c.id];}canvas?.update(p,on,down,disabled,selW,actuators(),selected());pcbView?.update(p,disabled);editor?.updateOptions({readOnly:disabled});});
 window.addEventListener('blur',()=>{if(project().components.some(c=>c.type==='button'))press(false);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state()==='Running'){if(project().components.some(c=>c.type==='button'))press(false);control(2);tell('Simulation paused because this tab is hidden. Resume when you return.');}});
 window.addEventListener('beforeunload',e=>{if(!saved()){e.preventDefault();e.returnValue='';}});
 window.addEventListener('pagehide',()=>{if(job&&token)void fetch('/api/builds/'+job,{method:'DELETE',headers:{'X-Circuit-Client':'1','X-Circuit-Session':token},keepalive:true}).catch(()=>{});destroyWorker();});
 setInterval(()=>{if(worker&&performance.now()-lastHeartbeat>(initializing()?10000:2000)){partial=true;destroyWorker();setState('Failed');report('WORKER_TIMEOUT: simulation stopped; export the partial trace and reset.');initReject?.(new Error('WORKER_TIMEOUT'));initReject=undefined;}},250);

 // Read-only diagnostics used by browser acceptance tests; no session token/source is exposed.
 (window as any).monaco=monaco;
 (window as any).studio={get ready(){return ready;},get state(){return state();},get cycle(){return cycle();},get generation(){return generation();},get buildState(){return buildState();},get led(){return led();},get workers(){return workerCount;},get latency(){return latencies.slice();},get rendering(){return canvas?.metrics();},get view(){return canvas?.view();},get project(){return structuredClone(project());},get windows(){return windows?.geometry();},get pcb(){return pcbView?.view();},screenPoint(id:string,x?:number,y?:number){return canvas?.screenPoint(id,x,y);},padScreen(key:string){return pcbView?.padScreen(key);},get actuators(){return structuredClone(actuators());},get trace(){return structuredClone(trace);},get inputs(){return structuredClone(inputs);},get canUndo(){return canUndo();},get canRedo(){return canRedo();},setSource(c: string){editor?.setValue(c);},getSource(){return editor?.getValue()??'';}};

 return h('div',{class:()=>`studio-shell mode-${workspace()} ${panelClass()}`},
  h('nav.menubar',{'aria-label':'Application menu'},
   menu('File',[['New circuit',()=>switchProject(newProject('blank')),locked],['Open project…',()=>importFile.click(),locked],['Save',()=>{save();}],['Export JSON',()=>download(project().title+'.json',project())],['Export canvas PNG',()=>{void exportCanvas();}],['Print workspace',()=>window.print()],['Export BOM CSV',()=>exportText(project().title+'.bom.csv',bomCsv(project()),'text/csv')],['Export PCB SVG',()=>{if(pcbView)exportText(project().title+'.pcb.svg',pcbView.svg(),'image/svg+xml');} ],['Projects & examples',()=>showPanel('projects')]]),
   menu('Edit',[['Undo change',undo,()=>locked()||!canUndo()],['Redo change',redo,()=>locked()||!canRedo()],['Duplicate selected',duplicatePart,locked],['Rotate selected',rotatePart,locked],['Delete selected',()=>selectedWire()?deleteSelectedWire():removePart(),locked]]),
   menu('View',[['Full canvas',()=>setPanels({parts:false,properties:false,code:false,serial:false,projects:false,output:false,help:false,info:false})],['Parts library',()=>togglePanel('parts')],['Properties panel',()=>togglePanel('properties')],['Code editor',()=>togglePanel('code')],['Serial panel',()=>togglePanel('serial')],['Fit circuit',fitCanvas],['Zoom in',()=>zoomBy(1.2)],['Zoom out',()=>zoomBy(1/1.2)],['Toggle grid',toggleGrid],['Toggle snapping',toggleSnap],['Reset window layout',()=>windows?.reset()]]),
   menu('Circuit',[['Select tool (V)',()=>setCanvasTool('select')],['Wire tool (W)',()=>setCanvasTool('wire')],['Pan tool (H)',()=>setCanvasTool('pan')],['Insert component',()=>showPanel('parts')],['Fullscreen',()=>{if(document.fullscreenElement)void document.exitFullscreen();else void document.documentElement.requestFullscreen().catch(report);}]]),
   menu('Simulation',[['Compile sketch',()=>{void build();},()=>locked()||!runnable()],['Start / resume',()=>{void run();},()=>!hasProgram()||state()==='Running'],['Pause simulation',()=>control(2),()=>state()!=='Running'],['Reset simulation',()=>control(5),()=>!worker],['Build diagnostics',()=>showPanel('output')]]),
   menu('Help',[['Shortcuts & model limits',()=>showPanel('help')],['Photo credits',()=>{window.open('/photo-credits.html','_blank','noopener');}]])),
  h('.tool-ribbon',h('.workspace-tabs',h('button',{'aria-pressed':()=>workspace()==='circuit',onClick:()=>setWorkspace('circuit')},'Circuit'),h('button',{'aria-pressed':()=>workspace()==='pcb',onClick:()=>{setWorkspace('pcb');setPanels(p=>({...p,parts:false,properties:false,code:false,serial:false,output:false,projects:false,help:false,info:false}));}},'PCB')),h('.tool-group',...(['select','wire','pan']as const).map(value=>h('button',{class:()=>tool()===value?'active':'',onClick:()=>setCanvasTool(value),'aria-pressed':()=>tool()===value},value==='select'?'↖ Select':value==='wire'?'⌁ Wire':'✋ Pan'))),h('.tool-group',button('−',()=>zoomBy(1/1.2),()=>false,'zoom-button'),h('span.zoom-label',()=>zoomPercent()+'%'),button('+',()=>zoomBy(1.2),()=>false,'zoom-button'),button('Fit',fitCanvas)),h('.tool-group',h('label',h('input',{type:'checkbox',checked:grid,onChange:toggleGrid}),' Grid'),h('label',h('input',{type:'checkbox',checked:snap,onChange:toggleSnap}),' Snap')),h('.tool-group.panel-toggles',...(['parts','properties','code','serial','projects','output']as const).map(panel=>h('button',{'aria-pressed':()=>panels()[panel],onClick:()=>togglePanel(panel)},({parts:'Components',properties:'Properties',code:'Code',serial:'Serial',projects:'Examples',output:'Output'})[panel])))),
  h('header',h('.brand',h('.mark','⌁'),h('div',h('strong','Circuit Studio'),h('.eyebrow','A small idea. A working circuit.'))),h('.local','Local workspace · WSL2')),
  h('.topbar',h('div',h('input.title',{'aria-label':'Project title',value:()=>project().title,maxLength:200,disabled:locked,onInput:(e:InputEvent)=>change(p=>p.title=(e.target as HTMLInputElement).value)}),h('.project-name',()=>saving()?'Autosaving changes…':(saved()?`Saved locally · ${project().board.mcu.toUpperCase()}`:'Unsaved changes · save or export to keep your work'))),
    h('.actions',button('Undo',()=>{undo();},()=>locked()||!canUndo(),'small'),button('Redo',()=>{redo();},()=>locked()||!canRedo(),'small'),button('Save project',()=>{save();},locked),button('Export project',()=>download(project().title+'.json',project())),button('Import',()=>importFile.click(),locked),button('Build sketch',()=>{void build();},()=>locked()||!runnable(),'primary'))),
  h('main',h('aside.parts-browser',h('.panel-head',h('strong','Component library'),button('Close components',()=>togglePanel('parts'),()=>false,'icon-close')),h('.part-filters',h('input',{'aria-label':'Search components',placeholder:'Search 92 parts...',value:partSearch,onInput:(e:InputEvent)=>setPartSearch((e.target as HTMLInputElement).value)}),h('select',{'aria-label':'Component category',value:partCategory,onChange:(e:Event)=>setPartCategory((e.target as HTMLSelectElement).value)},categories.map(c=>h('option',{value:c},c))),h('label',h('input',{type:'checkbox',checked:onlyRunnable,onChange:(e:Event)=>setOnlyRunnable((e.target as HTMLInputElement).checked)}),' Simulation ready only'),h('small',()=>searchParts(partSearch(),partCategory(),onlyRunnable()).length+' results')),h('.part-cards',partCards)),h('div',{class:()=>error()?'notice error':'notice',role:'status','aria-live':'polite'},notice),
   h('.capabilities',()=>runnable()?'Runnable: Uno / Nano | D13 output | D2 input | powered ADC sensors | serial TX':'ESP32 layout only: compiler and execution engine are not installed. Save and export remain available.'),
   h('.lab',h('section.panel',h('.panel-head',h('span','01 / Circuit workspace'),()=>h('span.badge',`${project().board.profile.toUpperCase().replace('-DIGITAL-POC-V1','')} · ${(project().board.clockHz/1000000).toFixed(0)} MHz`)),h('div.workspace',{ref:(e:HTMLDivElement)=>canvasHost=e}),h('.canvas-foot',infoButton('Canvas','Drag parts to move them. Drag a photo from Components to place another part. Click two pins to wire. V selects, W wires, H pans, F fits, R rotates, Ctrl+D duplicates. Escape cancels a drag or wire. Layout editing supports 500 components and 2,000 wires.'),h('span',()=>project().components.length+' components / '+project().wires.length+' wires'))),
    h('section.panel',h('.panel-head',h('span','02 / sketch.ino'),button('Close code',()=>togglePanel('code'),()=>false,'icon-close'),()=>h('span.badge',`C++ · ${project().board.profile.includes('nano')?'ARDUINO NANO':project().board.profile.includes('esp32')?'ESP32':'ARDUINO UNO'}`)),h('div.editor',{ref:(e:HTMLDivElement)=>editorHost=e}),h('.editor-foot',h('span','Arduino AVR 1.8.8'),h('span',()=>buildState()==='succeeded'?'✓ Compiled locally':'Changes require a new build')))),
   h('section.pcb-workspace',{ref:(e:HTMLDivElement)=>pcbHost=e}),h('section.info-window',h('.panel-head',h('strong',infoTitle),button('Close information',()=>togglePanel('info'),()=>false,'icon-close')),h('pre.info-content',infoText)),h('.controls',h('button.primary',{onClick:()=>{void run();},disabled:()=>!hasProgram()||locked()&&state()!=='Paused'||state()==='Running'},()=>state()==='Paused'?'Resume':'Run'),button('Pause',()=>control(2),()=>state()!=='Running'),button('Stop',()=>control(4),()=>!['Running','Paused','Ready'].includes(state())),button('Reset',()=>{if(worker)control(5);else{void initialize().catch(report);}},()=>!hasProgram()||initializing()),
    h('button.hold',{disabled:()=>!project().components.some(c=>c.type==='button')||!['Running','Paused'].includes(state()),'aria-pressed':pressed,onPointerDown:(e:PointerEvent)=>{if(e.isTrusted)(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);press(true);},onPointerUp:()=>press(false),onPointerCancel:()=>press(false),onKeyDown:(e:KeyboardEvent)=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();press(true);}},onKeyUp:()=>press(false),onBlur:()=>press(false)},'Hold button'),
    h('button',{'class':()=>error()?'status-info error':'status-info','aria-label':'Status information',title:()=>error()?'View error details':'View workspace status',onClick:()=>showInformation(error()?'Action needed':'Workspace status',notice())},()=>error()?'⚠':'ⓘ'),h('.run-info',h('span',{class:()=>led()?'led-state on':'led-state'},()=>led()?'LED on':'LED off'),h('span.muted',()=>`${(Number(cycle())/16000000).toFixed(3)} s · ${cycle()} cycles`),h('span.state',state))),
   h('.lower',h('section.panel',h('.panel-head',h('span','Properties & connections'),button('Close properties',()=>togglePanel('properties'),()=>false,'icon-close'),h('span.badge','INTERACTIVE COMPONENTS')),h('.inside',
    h('.selected-description',()=>{const c=component(),part=c&&parts[c.type];return part?h('div',h('strong',part.name),infoButton('Selected part',part.description),h('span',{class:'part-status '+part.status},part.status),h('div.actuator-reading',{'aria-label':'Actuator state'},()=>Object.entries(actuators()[c!.id]??{}).map(([key,v])=>key+': '+(typeof v==='number'?v.toFixed(2):v?'ON':'OFF')).join(' | '))):null;}),h('.component-tools',h('select',{'aria-label':'Selected component',value:selected,onChange:(e:Event)=>setSelected((e.target as HTMLSelectElement).value)},()=>project().components.map(c=>h('option',{value:c.id,selected:()=>selected()===c.id},c.id))),
     button('Rotate',()=>change(p=>{const c=p.components.find(c=>c.id===selected());if(c)c.rotation=(c.rotation+90)%360;}),locked,'small'),
     button('Remove part',removePart,locked,'small'),
     ()=>component()?.type==='text'?h('input',{'aria-label':'Annotation text',value:()=>component()?.properties.text??'',maxLength:200,disabled:locked,onInput:(e:InputEvent)=>change(p=>{p.components.find(c=>c.id===selected())!.properties.text=(e.target as HTMLInputElement).value;})}):null,()=>component()?.type==='led'?h('select',{'aria-label':'LED Color',value:()=>(component()?.properties as any)?.color??'red',disabled:locked,onChange:(e:Event)=>change(p=>{const l=p.components.find(c=>c.id===selected());if(l)(l.properties as any).color=(e.target as HTMLSelectElement).value;})},['red','green','blue','yellow'].map(c=>h('option',{value:c,selected:()=>((component()?.properties as any)?.color??'red')===c},c.toUpperCase()))):null,
     ()=>component()?.type==='switch'?button('Toggle switch',()=>toggleSwitch(selected()),building,'small'):null,
     ()=>component()?.type==='pir'?button(pressed()?'Clear motion':'Trigger motion',triggerPirMotion,()=>!['Running','Paused'].includes(state()),'small'):null,
     ()=>component()?.type==='potentiometer'?h('div',{style:'display:inline-flex;align-items:center;gap:6px'},
       h('label',{style:'font-size:11px'},'Pot:'),
       h('input',{type:'range',min:0,max:1023,step:1,'aria-label':'Potentiometer value',value:()=>sensorValue('value'),disabled:building,onInput:(e:InputEvent)=>adjustSensor('value',Number((e.target as HTMLInputElement).value))}),
       h('span',{style:'font-size:11px;min-width:32px'},()=>String(sensorValue('value')))
     ):null,
     ()=>component()?.type==='photoresistor'?h('div',{style:'display:inline-flex;align-items:center;gap:6px'},
       h('label',{style:'font-size:11px'},'Lux:'),
       h('input',{type:'range',min:0,max:10000,step:50,'aria-label':'Light level',value:()=>sensorValue('lux'),disabled:building,onInput:(e:InputEvent)=>adjustSensor('lux',Number((e.target as HTMLInputElement).value))}),
       h('span',{style:'font-size:11px;min-width:40px'},()=>`${sensorValue('lux')} lx`)
     ):null,
     ()=>component()?.type==='ultrasonic'?h('div',{style:'display:inline-flex;align-items:center;gap:6px'},
       h('label',{style:'font-size:11px'},'Dist:'),
       h('input',{type:'range',min:2,max:400,step:1,value:()=>(component()?.properties as any)?.distanceCm??50,disabled:locked,onInput:(e:InputEvent)=>change(p=>{const c=p.components.find(c=>c.id===selected());if(c)(c.properties as any).distanceCm=Number((e.target as HTMLInputElement).value);})}),
       h('span',{style:'font-size:11px;min-width:36px'},()=>`${(component()?.properties as any)?.distanceCm??50} cm`)
     ):null,
     ()=>component()?.type==='dht22'?h('div',{style:'display:inline-flex;align-items:center;gap:6px'},
       h('label',{style:'font-size:11px'},'Temp:'),
       h('input',{type:'number',min:-40,max:80,step:0.5,style:'width:50px',value:()=>(component()?.properties as any)?.temperatureC??24,disabled:locked,onChange:(e:Event)=>change(p=>{const c=p.components.find(c=>c.id===selected());if(c)(c.properties as any).temperatureC=Number((e.target as HTMLInputElement).value);})}),
       h('label',{style:'font-size:11px'},'Hum%:'),
       h('input',{type:'number',min:0,max:100,step:1,style:'width:50px',value:()=>(component()?.properties as any)?.humidityPercent??50,disabled:locked,onChange:(e:Event)=>change(p=>{const c=p.components.find(c=>c.id===selected());if(c)(c.properties as any).humidityPercent=Number((e.target as HTMLInputElement).value);})})
     ):null,
     h('input',{type:'number','aria-label':'Component X',value:()=>component()?.position.x??0,disabled:locked,onChange:(e:Event)=>change(p=>{const c=p.components.find(c=>c.id===selected());if(c)c.position.x=Math.max(-100000,Math.min(100000,Math.round(Number((e.target as HTMLInputElement).value))));})}),
     h('input',{type:'number','aria-label':'Component Y',value:()=>component()?.position.y??0,disabled:locked,onChange:(e:Event)=>change(p=>{const c=p.components.find(c=>c.id===selected());if(c)c.position.y=Math.max(-100000,Math.min(100000,Math.round(Number((e.target as HTMLInputElement).value))));})})),
    h('.wire-form',h('select',{'aria-label':'Wire from',value:from,disabled:locked,onChange:(e:Event)=>setFrom((e.target as HTMLSelectElement).value)},pinOptions(from)),h('span','→'),h('select',{'aria-label':'Wire to',value:to,disabled:locked,onChange:(e:Event)=>setTo((e.target as HTMLSelectElement).value)},pinOptions(to)),button('Connect',connect,locked,'small'),
     ()=>selectedWire()?button('Delete wire',deleteSelectedWire,locked,'small danger'):null),
    h('.wire-list',()=>project().wires.map(w=>h('.wire-row',{class:w.id===selectedWire()?'wire-row selected':'wire-row',onClick:()=>setSelectedWire(w.id===selectedWire()?undefined:w.id)},h('span',`${w.from.componentId} ${w.from.pinId} → ${w.to.componentId} ${w.to.pinId}`),h('button',{'aria-label':'Remove wire '+w.id,disabled:locked,onClick:(e:MouseEvent)=>{e.stopPropagation();change(p=>p.wires=p.wires.filter(x=>x.id!==w.id));if(selectedWire()===w.id)setSelectedWire(undefined);}},'×')))),
    h('.actions',{style:'margin-top:12px'},...['led','resistor','button','switch','buzzer','pir','ultrasonic','potentiometer','photoresistor','dht22'].map(type=>button('Add '+type+(['ultrasonic','dht22'].includes(type)?' (layout only)':''),()=>add(type),()=>locked()||project().components.length>=500,'small')),button('Clear wires',()=>change(p=>{p.wires=[];setSelectedWire(undefined);}),locked,'small')))),
    h('section.panel',h('.panel-head',h('span','Build output & trace'),button('Close output',()=>togglePanel('output'),()=>false,'icon-close'),h('.actions',button('Cancel build',()=>{if(job)void api('builds/'+job,'DELETE').catch(report);},()=>!['queued','running'].includes(buildState()),'small'),button('Export trace',exportTrace,()=>count()===0,'small'))),h('.inside',h('pre.diagnostics',diagnostics),h('.compiler-issues',()=>issues().map(d=>button(`${d.severity} | line ${d.line}: ${d.message}`,()=>jumpTo(d),()=>false,'diagnostic-link'))),h('.muted',()=>`${count().toLocaleString()} events · generation ${generation()} · trace limit 100,000`)))),
   h('section.panel.serial-panel',h('.panel-head',h('span','Serial monitor | TX | 8N1'),button('Close serial',()=>togglePanel('serial'),()=>false,'icon-close'),button('Clear serial',()=>{setSerial('');setSerialDropped(0);},()=>false,'small')),h('pre.serial',{'aria-label':'Serial output'},()=>serial()||'Build and run a sketch using Serial.begin(115200) and Serial.println().'),h('.inside.muted',()=>serialDropped()?`${serialDropped()} earlier display bytes omitted. Full accepted bytes remain in the trace.`:'Latest 16 KiB | receive only | timestamps retained in exported trace')),
   h('.library',h('.panel-head',h('strong','Projects & examples'),button('Close examples',()=>togglePanel('projects'),()=>false,'icon-close')),h('select',{'aria-label':'Saved projects',onChange:(e:Event)=>{const p=library().find(p=>p.id===(e.target as HTMLSelectElement).value);if(p)switchProject(p);},disabled:locked},h('option',{value:''},'Open a saved project…'),()=>library().map(p=>h('option',{value:p.id},p.title))),
     button('Servo knob example',()=>switchProject(roboticsExample('servo')),locked,'small'),button('Stepper example',()=>switchProject(roboticsExample('stepper')),locked,'small'),button('Relay example',()=>switchProject(roboticsExample('relay')),locked,'small'),button('New blank project',()=>switchProject(newProject('blank')),locked,'small'),
     button('Analog dial example',()=>switchProject(sensorExample('potentiometer')),locked,'small'),
     button('Nano analog example',()=>switchProject(sensorExample('potentiometer','nano')),locked,'small'),
     button('Light meter example',()=>switchProject(sensorExample('photoresistor')),locked,'small'),
     button('Motion detector example',()=>switchProject(sensorExample('pir')),locked,'small'),
     button('New Nano project',()=>switchProject(newProject('nano')),locked,'small'),
     button('New ESP32 project (layout only)',()=>switchProject(newProject('esp32')),locked,'small'),
     button('New button project',()=>switchProject(newProject('button')),locked,'small'),
     button('New blink project',()=>switchProject(newProject('blink')),locked,'small'),
     button('Delete saved copy',()=>{store.remove(project().id);setSaved(false);refreshLibrary();tell('Saved copy deleted. The open editor is still available to export or save.');},locked,'small danger')),
   h('section.fidelity',button('Close help',()=>togglePanel('help'),()=>false,'small'),h('p','Keyboard: V select, W wire, H pan, F fit, R rotate, Escape cancel wiring. Mouse wheel zooms around the pointer; use Pan or middle-drag to move the canvas. Ctrl+Enter builds; Ctrl+S saves.'),h('h3','About this simulation profile'),h('p',h('strong','A bounded learning simulation. '),'Uno and Nano execute ATmega328P firmware at 16 MHz, with D13 output, one D2 input, Timer0, powered ADC modules, and UART serial TX. The potentiometer is an ideal voltage divider. The light sensor uses a 10 kilohm divider and a declared LDR curve. PIR motion is an ideal active-HIGH input; warm-up and retrigger timing are not modeled. Buzzer activity is visual only. Runs are capped at 60 simulated seconds.'),h('p','Robotics examples support a D13 servo with manual pulses, a D13 active-high relay, and an A4988 bipolar stepper with D13 STEP and D12 DIR. The driver requires verified 5 V logic, 12 V motor power, common ground and fixed mode straps. Actuator position and relay state are modeled; motor torque, inertia, current and relay load circuits are not. Servo.h and arbitrary motor libraries are not supported by this profile.'),h('p','Catalog badges distinguish simulated parts, layout-only diagrams and planned boards. ESP32, HC-SR04, DHT22 and most expanded catalog entries have no execution model yet. Other GPIO, hardware PWM, serial RX, switch bounce and general breadboard electrical solving are not implemented. Layout editing supports repeated part types; AVR simulation currently supports one instance of each electrical model. Reference photos may show a different manufacturer variant; canvas terminal diagrams are not exact physical footprints.'),h('p','Projects stay in this browser until you delete them. Builds run in the local WSL2 sandbox; scratch source is removed after each build, and in-memory firmware expires after one hour. Export a project before clearing browser storage. This is a private prototype.')),
   h('input',{type:'file',accept:'.json,application/json',hidden:true,ref:(e:HTMLInputElement)=>importFile=e,onChange:async()=>{try{const f=importFile.files?.[0];if(!f)return;if(f.size>1048576)throw new Error('PROJECT_TOO_LARGE');switchProject(parseProject(JSON.parse(await f.text())));}catch(e){report(e);}finally{importFile.value='';}}})
  )
 );
}
render(()=>h(App)() as HTMLElement,document.getElementById('root')!);

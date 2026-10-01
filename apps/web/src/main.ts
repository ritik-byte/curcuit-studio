import {createSignal,createEffect,onMount} from "solid-js";
import {render} from "solid-js/web";
import h from "solid-js/h";
import * as monaco from "monaco-editor/editor/editor.api.js";
import "monaco-editor/languages/definitions/cpp/register.js";
import {createCanvas} from "./canvas.ts";
import {newProject,parseProject,ProjectStore,type Project} from "../../../packages/project-schema/src/storage.ts";
import {ProjectHistory} from "../../../packages/project-schema/src/history.ts";
import profile from "../../../packages/project-schema/uno-profile.json" with {type:"json"};
import type {RuntimeEvent,AcceptedInput} from "../../../integrations/avr8js/src/runtime.ts";

(globalThis as any).MonacoEnvironment={getWorker:()=>new Worker('/editor.worker.js',{type:'module',name:'circuit-editor'})};
const states=["Created","Ready","Running","Paused","Stopped","Failed"];
const explain:Record<string,string>={
 MISSING_COMPONENT:"Check circuit components. For an LED, include a 220 Ω resistor in series.",
 POWER_SHORT:"D13 is connected directly to GND. Remove that short before running.",
 REVERSED_LED:"The LED is reversed. Connect A toward D13 and K toward GND.",
 FLOATING_BUTTON:"Connect one button pin to D2 and the other to GND.",
 RESISTOR_BYPASSED:"The LED needs the 220 Ω resistor in series. Remove the bypass or reconnect the resistor.",
 UNSUPPORTED_TOPOLOGY:"Use a D13 → resistor → LED → GND path, and a D2 → button/sensor → GND path. LED and resistor may swap order.",
 FLOATING_INPUT:"D2 has no defined level. Use pinMode(2, INPUT_PULLUP) before reading inputs.",
 DRIVER_CONTENTION:"D2 drives HIGH while an input connects it to GND. Configure D2 as INPUT_PULLUP.",
 TRACE_LIMIT:"The trace limit was reached. The exported trace is partial; reset to start again.",
 CORE_5:"The simulation reached its configured cycle or event limit. The trace is partial.",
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
 const [library,setLibrary]=createSignal<Project[]>([]),[selected,setSelected]=createSignal("resistor"),[from,setFrom]=createSignal("uno:D13"),[to,setTo]=createSignal("resistor:1");
 let canvasHost!:HTMLDivElement,editorHost!:HTMLDivElement,importFile!:HTMLInputElement;
 let editor:monaco.editor.IStandaloneCodeEditor,canvas:Awaited<ReturnType<typeof createCanvas>>|undefined;
 let worker:Worker|undefined,token="",job="",program:Uint8Array|undefined,sourceHash="",firmwareHash="",runProject:Project|undefined;
 try{token=sessionStorage.getItem('circuit-studio.session')??'';}catch{}
 let commandId=0n,inputId=0n,lastHeartbeat=0,workerCount=0,dirtyEditor=false,partial=false,ready=false,runId="",lastControl=0;
 const trace:RuntimeEvent[]=[],inputs:AcceptedInput[]=[],latencies:number[]=[],sent=new Map<string,number>();
 let pendingControl=false,initResolve:((value?:unknown)=>void)|undefined,initReject:((reason?:unknown)=>void)|undefined;
 const locked=()=>["Running","Paused"].includes(state())||["queued","running"].includes(buildState());
 const tell=(message:string,bad=false)=>{setNotice(message);setError(bad);};
 const report=(e:unknown)=>{const code=e instanceof Error?e.message:String(e);const io=code.match(/^UNSUPPORTED_IO_(READ|WRITE):(\d+)$/);tell(explain[code]??(io?`This sketch accesses an unsupported peripheral register (0x${Number(io[2]).toString(16)}). Use the D13 LED, D2 button and Timer0 digital profile; ADC, PWM and serial are unavailable.`:code),true);};
 function refreshLibrary(){try{setLibrary(store.list());}catch(e){report(e);}}
 function destroyWorker(){if(worker){worker.terminate();worker=undefined;workerCount--;} pendingControl=false;sent.clear();}
 function invalidate(){destroyWorker();program=undefined;setHasProgram(false);sourceHash="";firmwareHash="";setState("Created");setCycle("0");setLed(false);setPressed(false);trace.length=0;inputs.length=0;setCount(0);}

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
   history.reset(p);
   syncHistory();
   setSelectedWire(undefined);
   const boardComp = p.components.find(c => ['uno','nano','esp32'].includes(c.type)) ?? p.components[0];
   if(boardComp) {
     const bPins = profile.pins[boardComp.type as keyof typeof profile.pins] ?? [];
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
  if(locked())return;invalidate();setBuildState("queued");setDiagnostics("Waiting for the local builder…");
  const source=project().firmware.files[0].content;
  try{
   async function session(){token=(await api('session','POST')).token;try{sessionStorage.setItem('circuit-studio.session',token);}catch{}}
   if(!token)await session();
   let submitted;
   try{submitted=await api('builds','POST',{source});}catch(e){if(!(e instanceof Error)||e.message!=='SESSION_REQUIRED')throw e;await session();submitted=await api('builds','POST',{source});}
   job=submitted.id;
   let result=submitted;
   while(['queued','running'].includes(result.state)) {setBuildState(result.state);await new Promise(r=>setTimeout(r,200));result=await api('builds/'+job);}
   setBuildState(result.state);setDiagnostics(result.diagnostics||result.state);
   if(result.state!=='succeeded')throw new Error(`Build ${result.state}. See compiler output below.`);
   const bytes=Uint8Array.from(atob(result.firmware),(s:string)=>s.charCodeAt(0));
   if(result.sourceHash!==await sha(new TextEncoder().encode(source))||result.firmwareHash!==await sha(bytes)||result.profile!==project().firmware.toolchainProfile)throw new Error('BUILD_PROVENANCE_MISMATCH');
   program=bytes;setHasProgram(true);sourceHash=result.sourceHash;firmwareHash=result.firmwareHash;tell(`Build complete · ${bytes.length.toLocaleString()} bytes. Run to test your circuit.`);
  }catch(e){if(['queued','running'].includes(buildState())){if(job)try{await api('builds/'+job,'DELETE');}catch{}setBuildState('failed');}else if(buildState()==='succeeded')setBuildState('failed');report(e);}
  finally{job='';}
 }
 function clearTrace(){trace.length=0;inputs.length=0;setCount(0);partial=false;setLed(false);setPressed(false);}
 async function initialize(){
   if(worker)return;if(!program)throw new Error("Build the current sketch before running.");
   runProject=structuredClone(project());runId=crypto.randomUUID();clearTrace();
   worker=new Worker('/simulation.js',{type:'module',name:'circuit-simulation'});workerCount++;lastHeartbeat=performance.now();
   worker.onerror=e=>{report(e.message);partial=true;destroyWorker();setState('Failed');initReject?.(new Error(e.message));initReject=undefined;};
   worker.onmessage=({data:m})=>{
     lastHeartbeat=performance.now();
     if(m.type==='ready'){
       setState('Ready');setCycle(m.cycle);setGeneration(m.generation);initResolve?.();initResolve=undefined;initReject=undefined;
       const activeSw=runProject?.components.find(c=>c.type==='switch'&&(c.properties as any).closed);
       if(activeSw)press(true);
       return;
     }
     if(m.type==='error'){
       trace.push(...(m.events??[]));inputs.push(...(m.inputs??[]));setCount(trace.length+inputs.length);partial=true;report(m.error);setState('Failed');setPressed(false);
       initReject?.(new Error(m.error));initReject=undefined;destroyWorker();return;
     }
     if(m.type==='ack') {const start=sent.get(m.id);if(start!==undefined){latencies.push(performance.now()-start);if(latencies.length>1000)latencies.shift();sent.delete(m.id);}pendingControl=false;}
     if(m.type==='batch') {
       if(m.generation===generation()){
         trace.push(...m.events);inputs.push(...m.inputs);setCount(trace.length+inputs.length);
         for(const event of m.events)if(event.pin==='D13')setLed(event.drive==='HIGH');
       }
       worker?.postMessage({type:'ack',batch:m.batch});
     }
     if(m.generation!==generation()&&m.type==='ack'){clearTrace();setGeneration(m.generation);}
     if(m.cycle!==undefined){setCycle(m.cycle);setState(states[m.state]??'Failed');}
     if(m.type==='ack'&&lastControl===4){setPressed(false);destroyWorker();}
   };
   const loaded=new Promise((resolve,reject)=>{initResolve=resolve;initReject=reject;});
   worker.postMessage({type:'init',program,project:runProject});await loaded;
 }
 function control(kind:number){
   if(!worker||pendingControl)return;pendingControl=true;lastControl=kind;const id=(++commandId).toString();sent.set(id,performance.now());worker.postMessage({type:'command',id,kind});
 }
 async function run(){try{if(['Stopped','Failed'].includes(state())&&worker)control(5);await initialize();control(state()==='Paused'?3:1);}catch(e){report(e);}}
 function press(down:boolean){if(!['Running','Paused'].includes(state())||pressed()===down)return;setPressed(down);worker?.postMessage({type:'input',id:(++inputId).toString(),pressed:down});}
 function connect(){change(p=>{if(p.wires.length>=200)throw new Error('WIRE_LIMIT');if(from()===to())throw new Error('Choose two different pins.');const [fc,fp]=from().split(':'),[tc,tp]=to().split(':');if(!p.components.some(c=>c.id===fc)||!p.components.some(c=>c.id===tc))throw new Error('Choose pins on existing components.');p.wires.push({id:'wire-'+crypto.randomUUID(),from:{componentId:fc,pinId:fp},to:{componentId:tc,pinId:tp}});});tell('Wire connected.');}
 let firstPin:string|undefined;
 function pickPin(id:string,pin:string){const value=id+':'+pin;if(!firstPin){firstPin=value;setFrom(value);tell(`Selected ${id} ${pin}. Select the other pin to connect.`);}else{setTo(value);firstPin=undefined;try{connect();}catch(e){report(e);}}}
 function component(){return project().components.find(c=>c.id===selected());}
 function add(type:string){
   change(p=>{
     if(p.components.some(c=>c.type===type))throw new Error(`This profile allows one ${type}.`);
     let props: any = {};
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
     p.components.push({id:type,type,modelVersion:'1.0.0',position:pos,rotation:0,properties:props});
   });
   setSelected(type);
 }
 function exportTrace(){download(project().title+'.trace.json',{schemaVersion:1,runId,profile:profile.id,versions:{avr8js:'0.21.1',core:'poc-v1',models:'1.0.0',toolchain:project().firmware.toolchainProfile},firmwareHash,sourceHash,project:runProject,generation:generation(),cycle:cycle(),partial,events:trace,inputs});}
 const safe=(action:()=>void)=>()=>{try{action();}catch(e){report(e);}};
 const button=(label:string,action:()=>void,disabled:()=>boolean=()=>false,className='')=>h('button',{onClick:safe(action),disabled,class:className},label);
 const pinOptions=(current:()=>string)=>()=>project().components.flatMap(c=>(profile.pins[c.type as keyof typeof profile.pins] ?? []).map(pin=>h('option',{value:c.id+':'+pin,selected:()=>current()===c.id+':'+pin},c.id+' · '+pin)));

 onMount(async()=>{
   refreshLibrary();
   monaco.editor.defineTheme('circuit',{base:'vs',inherit:true,rules:[],colors:{'editor.background':'#ffffff','editorLineNumber.foreground':'#a6b7ad','editor.lineHighlightBackground':'#f4f8f5','editor.selectionBackground':'#d5e8de'}});
   editor=monaco.editor.create(editorHost,{value:project().firmware.files[0].content,language:'cpp',theme:'circuit',automaticLayout:true,minimap:{enabled:false},fontSize:13,lineHeight:23,scrollBeyondLastLine:false,padding:{top:20},tabSize:2,ariaLabel:'Sketch source',wordWrap:'on',stickyScroll:{enabled:false}});
   editor.onDidChangeModelContent(()=>{if(!dirtyEditor)change(p=>p.firmware.files[0].content=editor.getValue(),true);});
   try{
     canvas=await createCanvas(canvasHost,(id,x,y)=>change(p=>{p.components.find(c=>c.id===id)!.position={x,y};}),pickPin,setSelectedWire,toggleSwitch,triggerPirMotion);
     canvas.update(project(),led(),pressed(),locked(),selectedWire());
     ready=true;
   }catch(e){report(e);}

   window.addEventListener('keydown',e=>{
     if(locked())return;
     const target=e.target as HTMLElement|null;
     const tag=(target?.tagName??'').toLowerCase();
     if(tag==='input'||tag==='textarea'||target?.closest('.monaco-editor'))return;
     if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
       e.preventDefault();
       if(e.shiftKey)redo();else undo();
     }else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){
       e.preventDefault();
       redo();
     }else if((e.key==='Delete'||e.key==='Backspace')&&selectedWire()){
       e.preventDefault();
       deleteSelectedWire();
     }
   });
 });
 createEffect(()=>{const p=project(),on=led(),down=pressed(),disabled=locked(),selW=selectedWire();canvas?.update(p,on,down,disabled,selW);editor?.updateOptions({readOnly:disabled});});
 window.addEventListener('blur',()=>press(false));
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state()==='Running'){press(false);control(2);tell('Simulation paused because this tab is hidden. Resume when you return.');}});
 window.addEventListener('beforeunload',e=>{if(!saved()){e.preventDefault();e.returnValue='';}});
 window.addEventListener('pagehide',()=>{if(job&&token)void fetch('/api/builds/'+job,{method:'DELETE',headers:{'X-Circuit-Client':'1','X-Circuit-Session':token},keepalive:true}).catch(()=>{});destroyWorker();});
 setInterval(()=>{if(worker&&performance.now()-lastHeartbeat>2000){partial=true;destroyWorker();setState('Failed');report('WORKER_TIMEOUT: simulation stopped; export the partial trace and reset.');initReject?.(new Error('WORKER_TIMEOUT'));initReject=undefined;}},250);

 // Read-only diagnostics used by browser acceptance tests; no session token/source is exposed.
 (window as any).monaco=monaco;
 (window as any).studio={get ready(){return ready;},get state(){return state();},get cycle(){return cycle();},get generation(){return generation();},get buildState(){return buildState();},get led(){return led();},get workers(){return workerCount;},get latency(){return latencies.slice();},get rendering(){return canvas?.metrics();},get trace(){return structuredClone(trace);},get inputs(){return structuredClone(inputs);},get canUndo(){return canUndo();},get canRedo(){return canRedo();},setSource(c: string){editor?.setValue(c);},getSource(){return editor?.getValue()??'';}};

 return h('div',
  h('header',h('.brand',h('.mark','⌁'),h('div',h('strong','Circuit Studio'),h('.eyebrow','A small idea. A working circuit.'))),h('.local','Local workspace · WSL2')),
  h('.topbar',h('div',h('input.title',{'aria-label':'Project title',value:()=>project().title,maxLength:200,disabled:locked,onInput:(e:InputEvent)=>change(p=>p.title=(e.target as HTMLInputElement).value)}),h('.project-name',()=>saving()?'Autosaving changes…':(saved()?`Saved locally · ${project().board.mcu.toUpperCase()}`:'Unsaved changes · save or export to keep your work'))),
    h('.actions',button('Undo',()=>{undo();},()=>locked()||!canUndo(),'small'),button('Redo',()=>{redo();},()=>locked()||!canRedo(),'small'),button('Save project',()=>{save();},locked),button('Export project',()=>download(project().title+'.json',project())),button('Import',()=>importFile.click(),locked),button('Build sketch',()=>{void build();},locked,'primary'))),
  h('main',h('div',{class:()=>error()?'notice error':'notice',role:'status','aria-live':'polite'},notice),
   h('.lab',h('section.panel',h('.panel-head',h('span','01 / Circuit workspace'),()=>h('span.badge',`${project().board.profile.toUpperCase().replace('-DIGITAL-POC-V1','')} · ${(project().board.clockHz/1000000).toFixed(0)} MHz`)),h('div.workspace',{ref:(e:HTMLDivElement)=>canvasHost=e}),h('.canvas-foot',h('span','Drag components · select two pins to wire · click wire to select'),h('span',()=>project().components.length+' components / '+project().wires.length+' wires'))),
    h('section.panel',h('.panel-head',h('span','02 / sketch.ino'),()=>h('span.badge',`C++ · ${project().board.profile.includes('nano')?'ARDUINO NANO':project().board.profile.includes('esp32')?'ESP32':'ARDUINO UNO'}`)),h('div.editor',{ref:(e:HTMLDivElement)=>editorHost=e}),h('.editor-foot',h('span','Arduino AVR 1.8.8'),h('span',()=>buildState()==='succeeded'?'✓ Compiled locally':'Changes require a new build')))),
   h('.controls',h('button.primary',{onClick:()=>{void run();},disabled:()=>!hasProgram()||locked()&&state()!=='Paused'||state()==='Running'},()=>state()==='Paused'?'Resume':'Run'),button('Pause',()=>control(2),()=>state()!=='Running'),button('Stop',()=>control(4),()=>!['Running','Paused','Ready'].includes(state())),button('Reset',()=>{if(worker)control(5);else{void initialize().catch(report);}},()=>!hasProgram()),
    h('button.hold',{disabled:()=>!['Running','Paused'].includes(state()),'aria-pressed':pressed,onPointerDown:(e:PointerEvent)=>{if(e.isTrusted)(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);press(true);},onPointerUp:()=>press(false),onPointerCancel:()=>press(false),onKeyDown:(e:KeyboardEvent)=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();press(true);}},onKeyUp:()=>press(false),onBlur:()=>press(false)},'Hold button'),
    h('.run-info',h('span',{class:()=>led()?'led-state on':'led-state'},()=>led()?'LED on':'LED off'),h('span.muted',()=>`${(Number(cycle())/16000000).toFixed(3)} s · ${cycle()} cycles`),h('span.state',state))),
   h('.lower',h('section.panel',h('.panel-head',h('span','Connections & parts'),h('span.badge','INTERACTIVE COMPONENTS')),h('.inside',
    h('.component-tools',h('select',{'aria-label':'Selected component',value:selected,onChange:(e:Event)=>setSelected((e.target as HTMLSelectElement).value)},()=>project().components.map(c=>h('option',{value:c.id,selected:()=>selected()===c.id},c.id))),
     button('Rotate',()=>change(p=>{const c=p.components.find(c=>c.id===selected());if(c)c.rotation=(c.rotation+90)%360;}),locked,'small'),
     button('Remove part',()=>change(p=>{if(['uno','nano','esp32'].includes(selected()))throw new Error('The board cannot be removed.');p.components=p.components.filter(c=>c.id!==selected());p.wires=p.wires.filter(w=>w.from.componentId!==selected()&&w.to.componentId!==selected());}),locked,'small'),
     ()=>component()?.type==='led'?h('select',{'aria-label':'LED Color',value:()=>(component()?.properties as any)?.color??'red',disabled:locked,onChange:(e:Event)=>change(p=>{const l=p.components.find(c=>c.id===selected());if(l)(l.properties as any).color=(e.target as HTMLSelectElement).value;})},['red','green','blue','yellow'].map(c=>h('option',{value:c,selected:()=>((component()?.properties as any)?.color??'red')===c},c.toUpperCase()))):null,
     ()=>component()?.type==='switch'?button('Toggle switch',()=>toggleSwitch(selected()),locked,'small'):null,
     ()=>component()?.type==='pir'?button(pressed()?'Clear motion':'Trigger motion',triggerPirMotion,()=>!['Running','Paused'].includes(state()),'small'):null,
     ()=>component()?.type==='potentiometer'?h('div',{style:'display:inline-flex;align-items:center;gap:6px'},
       h('label',{style:'font-size:11px'},'Pot:'),
       h('input',{type:'range',min:0,max:1023,step:1,value:()=>(component()?.properties as any)?.value??512,disabled:locked,onInput:(e:InputEvent)=>change(p=>{const c=p.components.find(c=>c.id===selected());if(c)(c.properties as any).value=Number((e.target as HTMLInputElement).value);})}),
       h('span',{style:'font-size:11px;min-width:32px'},()=>String((component()?.properties as any)?.value??512))
     ):null,
     ()=>component()?.type==='photoresistor'?h('div',{style:'display:inline-flex;align-items:center;gap:6px'},
       h('label',{style:'font-size:11px'},'Lux:'),
       h('input',{type:'range',min:0,max:10000,step:50,value:()=>(component()?.properties as any)?.lux??500,disabled:locked,onInput:(e:InputEvent)=>change(p=>{const c=p.components.find(c=>c.id===selected());if(c)(c.properties as any).lux=Number((e.target as HTMLInputElement).value);})}),
       h('span',{style:'font-size:11px;min-width:40px'},()=>`${(component()?.properties as any)?.lux??500} lx`)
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
     h('input',{type:'number','aria-label':'Component X',value:()=>component()?.position.x??0,disabled:locked,onChange:(e:Event)=>change(p=>{const c=p.components.find(c=>c.id===selected());if(c)c.position.x=Math.max(0,Math.min(600,Math.round(Number((e.target as HTMLInputElement).value)/20)*20));})}),
     h('input',{type:'number','aria-label':'Component Y',value:()=>component()?.position.y??0,disabled:locked,onChange:(e:Event)=>change(p=>{const c=p.components.find(c=>c.id===selected());if(c)c.position.y=Math.max(0,Math.min(370,Math.round(Number((e.target as HTMLInputElement).value)/20)*20));})})),
    h('.wire-form',h('select',{'aria-label':'Wire from',value:from,disabled:locked,onChange:(e:Event)=>setFrom((e.target as HTMLSelectElement).value)},pinOptions(from)),h('span','→'),h('select',{'aria-label':'Wire to',value:to,disabled:locked,onChange:(e:Event)=>setTo((e.target as HTMLSelectElement).value)},pinOptions(to)),button('Connect',connect,locked,'small'),
     ()=>selectedWire()?button('Delete wire',deleteSelectedWire,locked,'small danger'):null),
    h('.wire-list',()=>project().wires.map(w=>h('.wire-row',{class:w.id===selectedWire()?'wire-row selected':'wire-row',onClick:()=>setSelectedWire(w.id===selectedWire()?undefined:w.id)},h('span',`${w.from.componentId} ${w.from.pinId} → ${w.to.componentId} ${w.to.pinId}`),h('button',{'aria-label':'Remove wire '+w.id,disabled:locked,onClick:(e:MouseEvent)=>{e.stopPropagation();change(p=>p.wires=p.wires.filter(x=>x.id!==w.id));if(selectedWire()===w.id)setSelectedWire(undefined);}},'×')))),
    h('.actions',{style:'margin-top:12px'},...['led','resistor','button','switch','buzzer','pir','ultrasonic','potentiometer','photoresistor','dht22'].map(type=>button('Add '+type,()=>add(type),()=>locked()||project().components.some(c=>c.type===type),'small')),button('Clear wires',()=>change(p=>{p.wires=[];setSelectedWire(undefined);}),locked,'small')))),
    h('section.panel',h('.panel-head',h('span','Build output & trace'),h('.actions',button('Cancel build',()=>{if(job)void api('builds/'+job,'DELETE').catch(report);},()=>!['queued','running'].includes(buildState()),'small'),button('Export trace',exportTrace,()=>count()===0,'small'))),h('.inside',h('pre.diagnostics',diagnostics),h('.muted',()=>`${count().toLocaleString()} events · generation ${generation()} · trace limit 100,000`)))),
   h('.library',h('span.muted','PROJECTS'),h('select',{'aria-label':'Saved projects',onChange:(e:Event)=>{const p=library().find(p=>p.id===(e.target as HTMLSelectElement).value);if(p)switchProject(p);},disabled:locked},h('option',{value:''},'Open a saved project…'),()=>library().map(p=>h('option',{value:p.id},p.title))),
     button('New blank project',()=>switchProject(newProject('blank')),locked,'small'),
     button('New Nano project',()=>switchProject(newProject('nano')),locked,'small'),
     button('New ESP32 project',()=>switchProject(newProject('esp32')),locked,'small'),
     button('New button project',()=>switchProject(newProject('button')),locked,'small'),
     button('New blink project',()=>switchProject(newProject('blink')),locked,'small'),
     button('Delete saved copy',()=>{store.remove(project().id);setSaved(false);refreshLibrary();tell('Saved copy deleted. The open editor is still available to export or save.');},locked,'small danger')),
   h('details.fidelity',h('summary','About this simulation profile'),h('p',h('strong','A digital learning model. '),'Uno, Nano, and ESP32 pinouts with interactive LEDs, series resistors, buttons, switches, buzzers, PIR motion detectors, HC-SR04 ultrasonic rangefinders, rotary potentiometers, photoresistors, and DHT22 sensors. D13 drives the LED. Both resistor/LED series orders work. No analog voltage, current, bounce, ADC, PWM, serial, or general breadboard solver is modeled. Unsupported operations stop explicitly. Arduino delay()/millis() use Timer0. Runs are capped at 60 simulated seconds.'),h('p','Projects stay in this browser until you delete them. Builds run in the local WSL2 sandbox; scratch source is removed after each build, and in-memory firmware expires after one hour. Export a project before clearing browser storage. This is a private prototype.')),
   h('input',{type:'file',accept:'.json,application/json',hidden:true,ref:(e:HTMLInputElement)=>importFile=e,onChange:async()=>{try{const f=importFile.files?.[0];if(!f)return;if(f.size>1048576)throw new Error('PROJECT_TOO_LARGE');switchProject(parseProject(JSON.parse(await f.text())));}catch(e){report(e);}finally{importFile.value='';}}})
  )
 );
}
render(()=>h(App)() as HTMLElement,document.getElementById('root')!);

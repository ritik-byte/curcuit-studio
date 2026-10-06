import {createInstruments} from './instruments.ts';
import type {ElectricalSnapshot} from '../../../packages/simulation-dc/src/circuit.ts';
import {DcCircuit,DC_MODEL_REVISION} from '../../../packages/simulation-dc/src/circuit.ts';
import {Landing} from './landing.ts';
import {logo,wordmark} from './brand.ts';
import {dcMotorExample,dcLedExample,dcPowerExample} from '../../../packages/project-schema/src/dc-examples.ts';
import {specificationFor} from '../../../packages/project-schema/src/specifications.ts';
import {ELECTRICAL_MODEL_REVISION,temperatureTypes,temperatureRange,temperatureVoltage} from '../../../packages/project-schema/src/electrical-models.ts';
import {checkSupplyConnections} from '../../../packages/project-schema/src/electrical-checks.ts';
import {configureHardware} from '../../../integrations/avr8js/src/hardware.ts';
import {temperatureExample} from '../../../packages/project-schema/src/temperature-examples.ts';
import {displayExample,megaDashboardExample} from '../../../packages/project-schema/src/display-examples.ts';
import {alternatingLedsExample} from '../../../packages/project-schema/src/examples.ts';
import {createSignal,createEffect,onMount} from "solid-js";
import {render} from "solid-js/web";
import h from "solid-js/h";
import * as monaco from "monaco-editor/editor/editor.api.js";
import "monaco-editor/languages/definitions/cpp/register.js";
import {createCanvas} from "./canvas.ts";
import {createWindows} from './windows.ts';
import {createPcbView} from './pcb-view.ts';
import {writePcb,bomCsv} from '../../../packages/project-schema/src/pcb.ts';
import {newProject,newBoardProject,parseProject,ProjectStore,type Project} from "../../../packages/project-schema/src/storage.ts";
import {ProjectHistory} from "../../../packages/project-schema/src/history.ts";
import {boardFor,isCodeFree} from '../../../packages/project-schema/src/boards.ts';
import {sensorExample,breadboardExample} from '../../../packages/project-schema/src/examples.ts';
import{catalog,categories,parts,searchParts,type PartDefinition}from'../../../packages/project-schema/src/catalog.ts';
import{roboticsExample}from'../../../packages/project-schema/src/robotics-examples.ts';
import photos from '../photos.json' with{type:'json'};
import {parseDiagnostics,type SketchDiagnostic} from './diagnostics.ts';
import profile from "../../../packages/project-schema/uno-profile.json" with {type:"json"};
import type {RuntimeEvent,AcceptedInput} from "../../../integrations/avr8js/src/runtime.ts";

(globalThis as any).MonacoEnvironment={getWorker:()=>new Worker('/editor.worker.js',{type:'module',name:'circuit-editor'})};
const states=["Created","Ready","Running","Paused","Stopped","Failed"];
const explain:Record<string,string>={
 DC_SUPPLY_OVERCURRENT:'The source current exceeded its configured trip threshold. Reduce the load or adjust the threshold in Battery properties. This is a simulation stop, not a physical battery protection circuit.',
 DC_POWER_PROFILE_ONLY:'Battery resistance and current-trip settings apply to code-free DC circuits only. Set them to 0 for the AVR ideal regulated-supply model.',
 DC_BATTERY_REQUIRED:'Code-free DC circuits currently need exactly one 9V battery. Connect + through a switch/button to components (+/A), then back to battery −.',
 DC_BATTERY_SHORT:'The battery terminals are directly shorted through wires or a closed switch. Place a load (resistor, motor, LED, or buzzer) in series.',
 DC_MODEL_UNAVAILABLE:'This part does not have a code-free DC model yet. Use a battery, DC motor, LED, buzzer, switch/button, resistor and breadboard, or choose an Arduino project for programmable parts.',
 DC_NETWORK_LIMIT:'This DC model supports up to 64 motor/resistor/LED/buzzer branches per circuit.',
 DC_SINGULAR:'The DC network could not be solved. Check connections and component values.',
 SENSOR_SUPPLY_RANGE:'LM35 requires at least 4V: connect VCC to board 5V, not 3.3V.',
 LED_OVERCURRENT:'The calculated LED branch exceeds the model’s 20 mA limit. Increase the series resistance. See Electrical checks for the model assumptions.',
 RESISTOR_POWER:'Calculated resistor dissipation exceeds its configured wattage. Increase resistance or choose an adequate power rating.',
 GPIO_CURRENT:'The active LED loads on this GPIO exceed the simulator’s 20 mA per-pin budget. Use separate GPIO pins or a suitable external driver.',
 BATTERY_WIRING:'Connect the 9V battery + to VIN and - to board GND. Do not connect it to 5V or a GPIO.',
 LCD_WIRING:'LCD: VDD to 5V; VSS, RW and VO to GND; RS, E and D4–D7 to six distinct GPIO pins. See the LCD example.',
 LCD_4BIT_ONLY:'This LCD model supports write-only 4-bit mode. Leave D0–D3 unwired and connect RW to GND.',
 LCD_SIGNAL:'An LCD control/data pin is not driven. Configure all six LCD GPIO pins as OUTPUT.',
 LCD_TIMING:'LCD enable pulses must last at least 0.5 microseconds. Use LiquidCrystal or the supplied example.',
 LCD_BUSY:'The sketch writes to a busy LCD. Allow 37 microseconds per command, and 1.52 ms for clear/home.',
 LCD_INITIALIZATION:'Initialize the LCD in 4-bit mode. Use lcd.begin() with the LiquidCrystal library.',
 LCD_FONT_UNSUPPORTED:'The LCD model supports 5×8 character cells.',
 SEGMENT_WIRING:'Connect COM to GND and each used color/segment to a GPIO through its own series resistor.',
 MISSING_COMPONENT:"Check circuit components. For an LED, include a current-limiting resistor in series.",
 POWER_SHORT:"A GPIO or supply rail is shorted to power or ground. Check the board and supply wiring.",
 SENSOR_POWER:"Connect the sensor VCC to 5V (or 3.3V for analog modules) and its GND to board GND.",
 SENSOR_SIGNAL:"Connect the sensor SIG to an available analog input (A0–A5 on Uno, A0–A7 on Nano).",
 ANALOG_DRIVER_CONFLICT:"Each analog sensor needs its own ADC pin. Two sensor outputs cannot share a pin.",
 INPUT_MODEL_CONFLICT:"Active sensor outputs must use separate input pins. Do not combine a PIR output and a switch on the same net.",
 REVERSED_LED:"The LED is reversed. Connect A toward the output through its resistor and K toward GND.",
 FLOATING_BUTTON:"Connect each button or switch between its own digital GPIO (D2–D13) and GND.",
 RESISTOR_BYPASSED:"The LED needs a resistor in series. Remove the bypass or reconnect the resistor.",
 UNSUPPORTED_TOPOLOGY:"Check every part connection. Each LED needs its own series resistor and a complete GPIO-to-GND path (the resistor can be on either side). Use separate ADC pins for sensors. Unconnected parts and general analog networks are not supported.",
 FLOATING_INPUT:"An input has no defined level. Use INPUT_PULLUP for each button or switch before reading it.",
 DRIVER_CONTENTION:"Two drivers conflict. Do not join different GPIO outputs; configure button and switch pins as INPUT_PULLUP.",
 TRACE_LIMIT:"The trace limit was reached. The exported trace is partial; reset to start again.",
 CORE_5:"The simulation reached its configured cycle or event limit. The trace is partial.",
 MOTOR_DRIVER_REQUIRED:'Use an A4988, a bipolar stepper and the 12V motor supply together. Open the Stepper example for complete wiring.',
 ACTUATOR_WIRING:'Check the actuator signal and driver wiring. Open its example for the supported connections.',
 INVALID_MICROSTEP_MODE:'Choose full, half, quarter, eighth or sixteenth stepping with the A4988 MS pins.',
};
const sha=async(bytes:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(bytes)))).map(v=>v.toString(16).padStart(2,'0')).join('');
function download(name:string,value:unknown) {const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}

function App() {
 const [home,setHome]=createSignal(location.hash!=='#studio');
 const [homeMessage,setHomeMessage]=createSignal('');
 const store=new ProjectStore({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)});
 let initial=newProject('blank'),initialError="",initialSaved=false;
 try {const latest=store.list().at(-1);if(latest){initial=latest;initialSaved=true;}} catch(e){initialError=String(e);}
 const history=new ProjectHistory(initial);
 const [canUndo,setCanUndo]=createSignal(false),[canRedo,setCanRedo]=createSignal(false);
 const [selectedWire,setSelectedWire]=createSignal<string|undefined>(undefined);
 const [saving,setSaving]=createSignal(false);
 let autosaveTimer:ReturnType<typeof setTimeout>|undefined;
 function syncHistory(){setCanUndo(history.canUndo());setCanRedo(history.canRedo());}

 const [project,setProject]=createSignal(initial),[saved,setSaved]=createSignal(initialSaved),[notice,setNotice]=createSignal(initialError||(isCodeFree(initial)?'Add a battery and supported DC parts, connect a complete circuit, then Run. No sketch is needed.':'Connect your circuit, edit the sketch, then Build sketch and Run.')),[error,setError]=createSignal(!!initialError);
 const [showQuickAdd,setShowQuickAdd]=createSignal(false);
 const quickAddParts=[
  {type:'breadboard',name:'Breadboard',icon:'▦'},
  {type:'uno',name:'Arduino Uno',icon:'🖲'},
  {type:'nano',name:'Arduino Nano',icon:'🖲'},
  ...['mega','pico','stm32-l031'].map(type=>({type,name:parts[type].name+(parts[type].status==='layout'?' (layout only)':''),icon:'▣'})),
  ...['battery9v','dc-motor','lcd1602','rgb-led','seven-segment','ntc','lm35','tmp36'].map(type=>({type,name:parts[type].name,icon:'▧'})),
  {type:'esp32',name:'ESP32 DevKit',icon:'🖲'},
  {type:'led',name:'LED',icon:'💡'},
  {type:'resistor',name:'Resistor',icon:'〰'},
  {type:'button',name:'Pushbutton',icon:'🔘'},
  {type:'switch',name:'Slide Switch',icon:'🎚'},
  {type:'potentiometer',name:'Potentiometer',icon:'🎛'},
  {type:'servo',name:'Micro Servo',icon:'⚙'},
  {type:'stepper',name:'Stepper Motor',icon:'⚙'},
  {type:'a4988',name:'A4988 Driver',icon:'🔌'},
  {type:'relay',name:'Relay Module',icon:'⚡'},
  {type:'buzzer',name:'Buzzer',icon:'🔊'},
  {type:'pir',name:'PIR Motion',icon:'👁'},
  {type:'photoresistor',name:'Photoresistor',icon:'☀'},
  {type:'ultrasonic',name:'HC-SR04 Ultrasonic',icon:'📡'},
  {type:'dht22',name:'DHT22 Sensor',icon:'🌡'},
  {type:'lcd1602',name:'LCD 1602',icon:'▣'},
  {type:'ssd1306',name:'SSD1306 OLED',icon:'▣'}
 ];
 const [state,setState]=createSignal("Created"),[cycle,setCycle]=createSignal("0"),[generation,setGeneration]=createSignal("0"),[led,setLed]=createSignal(false),[pressed,setPressed]=createSignal(false);
 const [ideTab,setIdeTab]=createSignal<'sketch'|'libraries'>('sketch'),[libraryQuery,setLibraryQuery]=createSignal('');
 function useLcdLibrary(){if(locked())return;const source=editor?.getValue()??project().firmware.files[0].content;if(!/^\s*#\s*include\s*[<"]LiquidCrystal\.h[>"]/m.test(source))editor?.setValue('#include <LiquidCrystal.h>\n'+source);setIdeTab('sketch');tell('LiquidCrystal 1.0.7 is available to the local compiler. Include added to this sketch.');}
 const [buildState,setBuildState]=createSignal("idle"),[diagnostics,setDiagnostics]=createSignal("No build yet. Your sketch compiles locally in the isolated WSL2 builder."),[count,setCount]=createSignal(0);
 const [hasProgram,setHasProgram]=createSignal(false);
 const [initializing,setInitializing]=createSignal(false);
 const [panels,setPanels]=createSignal({parts:true,code:false,properties:false,serial:false,projects:false,output:false,help:false,info:false,instruments:false});
 const [workspace,setWorkspace]=createSignal<'circuit'|'pcb'>('circuit');
 const [specType,setSpecType]=createSignal<string|undefined>();
 const [infoTitle,setInfoTitle]=createSignal('Workspace information'),[infoText,setInfoText]=createSignal('');
 let windows:ReturnType<typeof createWindows>|undefined,pcbView:ReturnType<typeof createPcbView>|undefined,pcbHost!:HTMLDivElement;
 function showInformation(title:string,message:string){setSpecType(undefined);setInfoTitle(title);setInfoText(message);showPanel('info');}
 function exportText(name:string,text:string,mime:string){const url=URL.createObjectURL(new Blob([text],{type:mime})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const [tool,setTool]=createSignal<'select'|'wire'|'pan'>('select'),[grid,setGrid]=createSignal(true),[snap,setSnap]=createSignal(true);
 const [partSearch,setPartSearch]=createSignal(''),[partCategory,setPartCategory]=createSignal('All parts'),[onlyRunnable,setOnlyRunnable]=createSignal(false);
 const [actuators,setActuators]=createSignal<Record<string,Record<string,number|boolean|string>>>({});
 const [meterSample,setMeterSample]=createSignal<ElectricalSnapshot>();
 const meter=createInstruments({project,state,cycle,generation,sample:meterSample,actuators,visible:()=>panels().instruments&&!home()&&workspace()==='circuit',close:()=>togglePanel('instruments'),arm:()=>{cancelWire();setCanvasTool('select');}});
 const [zoomPercent,setZoomPercent]=createSignal(100);
 function togglePanel(panel:keyof ReturnType<typeof panels>){setPanels(p=>({...p,[panel]:!p[panel]}));if(panels()[panel])windows?.focus(panel);}
 function showPanel(panel:keyof ReturnType<typeof panels>){setPanels(p=>({...p,[panel]:true}));windows?.focus(panel);}
 function setCanvasTool(value:'select'|'wire'|'pan'){setTool(value);canvas?.setTool(value);cancelWire();}
 function zoomBy(factor:number){if(workspace()==='pcb'){pcbView?.zoomBy(factor);return;}canvas?.zoomBy(factor);setZoomPercent(Math.round((canvas?.view().zoom??1)*100));}
 function fitCanvas(){if(workspace()==='pcb'){pcbView?.fit();return;}canvas?.fit();setZoomPercent(Math.round((canvas?.view().zoom??1)*100));}
 async function exportCanvas(){if(!canvas)return;try{const a=document.createElement('a');a.href=await canvas.exportPng();a.download=project().title+'.png';a.click();}catch(e){report(e);}}
 function observeActuators(events:RuntimeEvent[]){const changed=events.filter(e=>e.actuator||e.display);if(changed.length)setActuators(previous=>{const next=structuredClone(previous);for(const e of changed){if(e.display){const d=e.display;next[d.componentId]={lcdText:d.text,lcdCells:JSON.stringify(d.cells),lcdGlyphs:JSON.stringify(d.glyphs),lcdCursor:d.cursor,lcdCursorOn:d.cursorOn,lcdBlink:d.blink,lcdOn:d.on,lcdBacklight:d.backlight};continue;}const a=e.actuator!;(next[a.componentId]??={})[a.property]=a.value;}return next;});}
 function removePart(){change(p=>{const c=p.components.find(c=>c.id===selected());if(!c||parts[c.type]?.board)throw new Error('The board cannot be removed.');p.components=p.components.filter(c=>c.id!==selected());p.wires=p.wires.filter(w=>w.from.componentId!==selected()&&w.to.componentId!==selected());});}
 function rotatePart(){change(p=>{const c=p.components.find(c=>c.id===selected());if(c)c.rotation=(c.rotation+90)%360;});}
 function projectForBoard(type:string){return ['mega','pico','stm32-l031'].includes(type)?newBoardProject(type as 'mega'|'pico'|'stm32-l031'):newProject(type==='uno'?'uno':type as 'nano'|'esp32');}
 function chooseBoard(type:string){
  const template=projectForBoard(type);
  if(codeFree()){change(p=>{p.board=template.board;p.firmware=template.firmware;const c=template.components[0];while(p.components.some(x=>x.id===c.id))c.id+='-2';p.components.push(c);});invalidate();dirtyEditor=true;editor?.setValue(project().firmware.files[0].content);dirtyEditor=false;}
  else switchProject(template);
 }
 function addCatalogPart(part:PartDefinition){if(part.status==='planned')return;if(part.board){chooseBoard(part.type);}else add(part.type);}
 function photoFor(type:string){return (photos as Record<string,{file:string;author:string;source:string;license:string;licenseUrl:string}>)[type];}
 const [serial,setSerial]=createSignal(''),[serialDropped,setSerialDropped]=createSignal(0);
 const [issues,setIssues]=createSignal<SketchDiagnostic[]>([]),[liveSensors,setLiveSensors]=createSignal<Record<string,number>>({});
 const building=()=>['queued','running'].includes(buildState());
 const runnable=()=>boardFor(project()).runnable;
 const codeFree=()=>isCodeFree(project());
 const canBuild=()=>runnable()&&!codeFree();
 const canRun=()=>runnable()&&(codeFree()?project().components.length>0:hasProgram());
 function appendSerial(events:RuntimeEvent[]){const added=events.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte!)).join('');if(!added)return;const value=serial()+added;setSerialDropped(n=>n+Math.max(0,value.length-16384));setSerial(value.slice(-16384));}
 function sensorValue(key:'value'|'lux'|'temperatureC'){const c=component();return c?liveSensors()[c.id]??c.properties[key]??(key==='value'?512:key==='temperatureC'?25:500):0;}
 function adjustSensor(key:'value'|'lux'|'temperatureC',value:number,targetId?:string){const c=targetId?project().components.find(x=>x.id===targetId):component();if(!c)return;if(['Running','Paused'].includes(state())){setLiveSensors(v=>({...v,[c.id]:value}));worker?.postMessage({type:'analog',id:(++inputId).toString(),componentId:c.id,value});}else change(p=>{p.components.find(x=>x.id===c.id)!.properties[key]=value;});}
 function setCompilerOutput(output:string){setDiagnostics(output);const parsed=parseDiagnostics(output);setIssues(parsed);const model=editor?.getModel();if(model)monaco.editor.setModelMarkers(model,'compiler',parsed.map(d=>({startLineNumber:d.line,endLineNumber:d.line,startColumn:d.column,endColumn:d.column+1,message:d.message,severity:d.severity==='error'?monaco.MarkerSeverity.Error:d.severity==='warning'?monaco.MarkerSeverity.Warning:monaco.MarkerSeverity.Info})));}
 function jumpTo(d:SketchDiagnostic){showPanel('code');editor.focus();editor.setPosition({lineNumber:d.line,column:d.column});editor.revealLineInCenter(d.line);}
 const [library,setLibrary]=createSignal<Project[]>([]),[selected,setSelected]=createSignal("resistor"),[from,setFrom]=createSignal("uno:D13"),[to,setTo]=createSignal("resistor:1");
 const [draftingPin,setDraftingPin]=createSignal<{componentId:string;pinId:string}|undefined>(undefined);
 const [draftBends,setDraftBends]=createSignal<{x:number;y:number}[]>([]),[wireColor,setWireColor]=createSignal('auto');
 function cancelWire(){setDraftingPin(undefined);setDraftBends([]);}
 const draftWireColor=()=>wireColor()!=='auto'?wireColor():draftingPin()?.pinId.startsWith('GND')?'#334155':['5V','3.3V','VCC','V+','+'].includes(draftingPin()?.pinId??'')?'#dc2626':'#0d9488';
 let canvasHost!:HTMLDivElement,editorHost!:HTMLDivElement,importFile!:HTMLInputElement;
 let editor:monaco.editor.IStandaloneCodeEditor,canvas:Awaited<ReturnType<typeof createCanvas>>|undefined;
 let worker:Worker|undefined,token="",job="",program:Uint8Array|undefined,sourceHash="",firmwareHash="",runProject:Project|undefined;
 try{token=sessionStorage.getItem('circuit-studio.session')??'';}catch{}
 let commandId=0n,inputId=0n,lastHeartbeat=0,workerCount=0,dirtyEditor=false,partial=false,ready=false,runId="",lastControl=0;
 const trace:RuntimeEvent[]=[],inputs:AcceptedInput[]=[],latencies:number[]=[],sent=new Map<string,number>();
 let pendingControl=false,initResolve:((value?:unknown)=>void)|undefined,initReject:((reason?:unknown)=>void)|undefined;
 const locked=()=>initializing()||["Running","Paused"].includes(state())||["queued","running"].includes(buildState());
 const tell=(message:string,bad=false)=>{setNotice(message);setError(bad);};
 const report=(e:unknown)=>{const code=e instanceof Error?e.message:String(e);if(code.startsWith('MODEL_NOT_IMPLEMENTED:')){tell(code.split(':')[1]+' is available for layout editing. Remove it from this circuit to run the supported models.',true);return;}if(code.startsWith('UNSUPPORTED_SIMULATION_PIN:')){tell('This pin is available for layout editing only: '+code.split(':').slice(1).join(' ')+'. Use D2–D13 digital GPIO or analog ADC inputs.',true);return;}const [detail,id,measured,limit]=code.split(':');if(detail==='DC_SUPPLY_OVERCURRENT'){tell('Battery '+id+': '+measured+' mA exceeds the '+limit+' mA trip threshold. Reduce the load or review Battery properties, then Run again.',true);return;}if(explain[detail]){tell((id?'Component '+id+': ':'')+explain[detail],true);return;}const io=code.match(/^UNSUPPORTED_IO_(READ|WRITE):(\d+)$/);tell(explain[code]??(io?`This sketch accesses an unsupported peripheral register (0x${Number(io[2]).toString(16)}). Supported operations are D2–D13 digital I/O, connected analog sensors, Timer0, and serial TX. PWM and other peripherals are unavailable.`:code),true);};
 function refreshLibrary(){try{setLibrary(store.list());}catch(e){report(e);}}
 function navigateHome(show:boolean){
   if(initializing()||building())return;
   if(show){
     cancelWire();setShowQuickAdd(false);
     if(worker){destroyWorker();partial=true;setState('Stopped');setPressed(false);tell('Simulation stopped. Press Run to restart when you return to the workspace.');}
     refreshLibrary();
   }
   setHome(show);setHomeMessage('');
   if(location.hash!==(show?'#home':'#studio'))location.hash=show?'home':'studio';
   requestAnimationFrame(()=>{if(show)document.querySelector<HTMLElement>('.bl-nav-open')?.focus({preventScroll:true});else document.querySelector<HTMLElement>('.bl-workspace-home')?.focus({preventScroll:true});});
 }
 function launchProject(p:Project){
   if(locked()){setHomeMessage('Wait for the build or simulation to finish before opening another project.');return;}
   if(project().id===p.id){navigateHome(false);return;}
   switchProject(p);
   if(project().id!==p.id){setHomeMessage(notice());return;}
   setWorkspace('circuit');setPanels({parts:false,properties:false,code:false,serial:false,projects:false,output:false,help:false,info:false,instruments:false});
   navigateHome(false);requestAnimationFrame(()=>fitCanvas());
 }
 window.addEventListener('hashchange',()=>{const show=location.hash!=='#studio';if(show===home())return;if(initializing()||building()){historyReplaceRoute();return;}navigateHome(show);});
 function historyReplaceRoute(){window.history.replaceState(null,'',home()?'#home':'#studio');}
 function destroyWorker(){setMeterSample(undefined);if(worker){worker.terminate();worker=undefined;workerCount--;}setInitializing(false); pendingControl=false;sent.clear();}
 function invalidate(){setError(false);setBuildState("idle");setActuators({});destroyWorker();program=undefined;setHasProgram(false);sourceHash="";firmwareHash="";setState("Created");setCycle("0");setLed(false);setPressed(false);trace.length=0;inputs.length=0;setCount(0);setSerial('');setSerialDropped(0);setLiveSensors({});setIssues([]);if(editor?.getModel())monaco.editor.setModelMarkers(editor.getModel()!,'compiler',[]);}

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
   setActuators({});setMeterSample(undefined);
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
   cancelWire();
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
   cancelWire();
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
   cancelWire();
   if(locked())return;
   if(!saved()&&!save())return;
   invalidate();
   setProject(p);setIdeTab('sketch');
   setActuators({});setPanels(v=>({...v,projects:false}));
   history.reset(p);
   syncHistory();
   setSelectedWire(undefined);
   const boardComp = p.components.find(c => parts[c.type]?.board) ?? p.components[0];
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
   tell(isCodeFree(p)?'DC circuit ready: press Run, then click a switch or hold a button. No code needed.':boardFor(p).runnable?'Project opened. Build the sketch, then Run.':'Layout project opened. Place and wire components; firmware execution is not available for this board.');
 }

 function deleteSelectedWire(){
   const id=selectedWire();
   if(!id||locked())return;
   change(p=>{p.wires=p.wires.filter(w=>w.id!==id);});
   setSelectedWire(undefined);
   tell("Wire removed.");
 }

 function toggleSwitch(id:string){
   if(['Running','Paused'].includes(state())){press(!inputPressed(id),id);return;}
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

 function triggerPirMotion(id=selected()){
   if(!['Running','Paused'].includes(state()))return;
   const next=!inputPressed(id);
   press(next,id);
   tell(next?'PIR sensor: motion detected!':'PIR sensor: motion cleared.');
 }

 async function api(path:string,method="GET",body?:unknown){
   const response=await fetch('/api/'+path,{method,headers:{'X-Circuit-Client':'1','X-Circuit-Session':token,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
   const value=await response.json();if(!response.ok)throw new Error(value.error??`HTTP ${response.status}`);return value;
 }
 async function build(){
  if(codeFree()){tell('No code or build is needed. Connect a battery, switch and motor, then press Run.');return;}
  if(!runnable()){report(boardFor(project()).name+' is available for layout editing; its compiler and simulation engine are not installed.');return;}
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
 function clearTrace(){setMeterSample(undefined);setActuators({});trace.length=0;inputs.length=0;setCount(0);partial=false;setLed(false);setPressed(!!project().components.find(c=>c.type==='switch'?c.properties.closed:c.type==='pir'?c.properties.motion:false));setLiveSensors({});setSerial('');setSerialDropped(0);}
 async function initialize(){
   if(worker)return;if(!codeFree()&&!program)throw new Error("Build the current sketch before running.");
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
     if(m.type==='measurement'){if(m.generation===generation())setMeterSample(m.measurements);return;}
     if(m.type==='error'){
       observeActuators(m.events??[]);
       appendSerial(m.events??[]);
       trace.push(...(m.events??[]));inputs.push(...(m.inputs??[]));setCount(trace.length+inputs.length);partial=true;report(m.error);setState('Failed');setPressed(false);
       initReject?.(new Error(m.error));initReject=undefined;destroyWorker();return;
     }
     if(m.type==='ack') {const start=sent.get(m.id);if(start!==undefined){latencies.push(performance.now()-start);if(latencies.length>1000)latencies.shift();sent.delete(m.id);}pendingControl=false;}
     if(m.type==='batch') {
       if(m.generation===generation()){
         setMeterSample(m.measurements);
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
 let heldInput:string|undefined;
 function holdInput(){const target=inputTarget();if(target&&['button','button-mini'].includes(target.type)){heldInput=target.id;press(true,heldInput);}}
 function releaseInput(){const id=heldInput;heldInput=undefined;if(id)press(false,id);}
 function inputTarget(){return project().components.find(c=>c.id===selected()&&['button','button-mini','switch','pir'].includes(c.type))??project().components.find(c=>['button','button-mini','switch','pir'].includes(c.type));}
 function inputPressed(id:string){const c=project().components.find(c=>c.id===id);return !!(actuators()[id]?.pressed??(c?.type==='switch'?c.properties.closed:c?.type==='pir'?c.properties.motion:false));}
 function press(down:boolean,id=inputTarget()?.id){if(!id||!['Running','Paused'].includes(state())||inputPressed(id)===down)return;setPressed(down);setActuators(v=>({...v,[id]:{...v[id],pressed:down}}));worker?.postMessage({type:'input',id:(++inputId).toString(),componentId:id,pressed:down});}
 function connect(useDraft=false){
   if(locked())return;
   if(useDraft){const existing=project().wires.find(w=>[w.from.componentId+':'+w.from.pinId,w.to.componentId+':'+w.to.pinId].sort().join('|')===[from(),to()].sort().join('|'));if(existing){setSelectedWire(existing.id);tell('These pins are already connected.');return;}}
   let id='';change(p=>{if(p.wires.length>=2000)throw new Error('WIRE_LIMIT');if(from()===to())throw new Error('Choose two different pins.');const [fc,fp]=from().split(':'),[tc,tp]=to().split(':');if(!p.components.some(c=>c.id===fc)||!p.components.some(c=>c.id===tc))throw new Error('Choose pins on existing components.');id='wire-'+crypto.randomUUID();p.wires.push({id,from:{componentId:fc,pinId:fp},to:{componentId:tc,pinId:tp},...(useDraft&&draftBends().length?{points:structuredClone(draftBends())}:{}),...(wireColor()!=='auto'?{color:wireColor()}: {})});});setSelectedWire(id);tell('Wire connected: '+from()+' → '+to()+'.');
 }
 function pickPin(id:string,pin:string){
  if(meter.pick(id,pin))return;
  if(locked())return;
  const value=id+':'+pin;
  if(!draftingPin()){
   setDraftBends([]);setSelectedWire(undefined);
   setDraftingPin({componentId:id,pinId:pin});
   setFrom(value);
   tell(`Selected ${id} ${pin}. Click another pin to connect.`);
  }else{
   if(draftingPin()!.componentId===id&&draftingPin()!.pinId===pin){cancelWire();return;}
   setTo(value);
   try{connect(true);}catch(e){report(e);}finally{cancelWire();}
  }
 }
 function component(){return project().components.find(c=>c.id===selected());}
 function add(type:string,position?:{x:number;y:number}){
   if(locked())return;if(!parts[type]||parts[type].board||parts[type].status==='planned')throw new Error('Choose an insertable part.');let id=type;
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
     const r=canvasHost.getBoundingClientRect(),center=workspace()==='circuit'?canvas?.world(r.left+r.width*.6,r.top+r.height*.45):undefined,placed={...(position??center??pos)};if(!position){let attempts=0;while(p.components.some(c=>Math.abs(c.position.x-placed.x)<30&&Math.abs(c.position.y-placed.y)<30)&&attempts++<500){placed.x+=40;placed.y+=20;}}placed.x=Math.max(-100000,Math.min(100000,placed.x));placed.y=Math.max(-100000,Math.min(100000,placed.y));
     p.components.push({id,type,modelVersion:'1.0.0',position:{x:Math.round(placed.x/20)*20,y:Math.round(placed.y/20)*20},rotation:0,properties:props});
   });
   setSelected(id);setCanvasTool('select');
 }
 function duplicatePart(){const c=component();if(!c||parts[c.type]?.board)return;change(p=>{if(p.components.length>=500)throw new Error('Component limit reached.');let n=2,id=c.type+'-'+n;while(p.components.some(c=>c.id===id))id=c.type+'-'+(++n);p.components.push({...structuredClone(c),id,position:{x:Math.min(100000,c.position.x+40),y:Math.min(100000,c.position.y+40)}});setSelected(id);});}
 function exportTrace(){download(project().title+'.trace.json',{schemaVersion:1,runId,profile:project().board.profile,versions:{...(codeFree()?{engine:DC_MODEL_REVISION}:{avr8js:'0.21.1'}),core:'verified-hardware-v1',models:'1.0.0',electrical:codeFree()?DC_MODEL_REVISION:ELECTRICAL_MODEL_REVISION,toolchain:codeFree()?'none':project().firmware.toolchainProfile},firmwareHash,sourceHash,project:runProject,generation:generation(),cycle:cycle(),partial,events:trace,inputs});}
 const safe=(action:()=>void)=>()=>{try{action();}catch(e){report(e);}};
 const button=(label:string,action:()=>void,disabled:()=>boolean=()=>false,className='')=>h('button',{'aria-label':className.includes('icon-close')?label:undefined,onClick:safe(action),disabled,class:className},label);
 const infoButton=(title:string,message:string|(()=>string))=>h('button.info-button',{'aria-label':title+' information',title:title,onClick:()=>showInformation(title,typeof message==='function'?message():message)},'ⓘ');
 const menu=(name:string,items:[string,()=>void,(()=>boolean)?][])=>h('details.menu',h('summary',name),h('.menu-dropdown',...items.map(([label,action,disabled])=>button(label,()=>{action();document.querySelectorAll('details.menu[open]').forEach(e=>e.removeAttribute('open'));},disabled??(()=>false)))));
 const toggleGrid=()=>{setGrid(v=>!v);canvas?.setGrid(grid());};const toggleSnap=()=>{setSnap(v=>!v);canvas?.setSnap(snap());};
 const panelClass=()=>Object.entries(panels()).filter(([,open])=>open).map(([name])=>'show-'+name).join(' ');
 function showSpecification(type:string){showInformation(parts[type]?.name+' · specifications','');setSpecType(type);}
 const specificationView=(type:string)=>{const s=specificationFor(type);return h('div.specification-content',
  h('p',s.identity),h('span',{class:'part-status '+parts[type].status},parts[type].status==='simulation'?'Bounded simulation model':parts[type].status==='layout'?'Layout only':'Planned'),
  h('h3','Electrical specifications'),h('table',h('tbody',...s.ratings.map(([label,value])=>h('tr',h('th',{scope:'row'},label),h('td',value))))),
  h('h3','How to connect'),h('p',s.usage),h('p',h('strong','Terminals: '),parts[type].pins.join(', ')||'None'),
  h('h3','What is simulated'),h('p',s.model),h('h3','Model limits'),h('p',s.limits),
  h('h3','Manufacturer references'),...s.sources.map(s=>h('p',h('a',{href:s.url,target:'_blank',rel:'noopener noreferrer'},s.title+' ↗'))),
  s.sources.length?h('small','Documentation reviewed October 2026. Ratings depend on exact part, package and conditions. Absolute maximum ratings are not operating targets.'):h('p','No manufacturer rating has been verified for this generic entry.'),
  button('Check this circuit',electricalCheck));};
 function powerProperty(label:string,key:string,max:number,step:number){return h('label',label,h('input',{type:'number',required:true,min:0,max,step,'aria-label':label,value:()=>component()?.properties[key]??0,disabled:locked,onChange:(e:Event)=>{const input=e.target as HTMLInputElement,value=input.valueAsNumber;if(!Number.isFinite(value)||value<0||value>max||(key==='internalResistanceOhms'&&value>0&&value<.001)){input.value=String(component()?.properties[key]??0);report(label+(key==='internalResistanceOhms'?' must be 0 (ideal), or between 0.001 and 100.':' must be between 0 and '+max+'.'));return;}change(p=>{p.components.find(c=>c.id===selected())!.properties[key]=value;});}}));}
 function electricalCheck(){
  const p=project(),issues=checkSupplyConnections(p),lines=issues.map(i=>i.componentId+' · '+i.code+'\n'+i.message);
  if(!issues.length)lines.push('No issues found by the available direct-supply connection checks.');
  if(codeFree())try{const dc=new DcCircuit(p),initial=dc.step(0),battery=initial.find(r=>p.components.find(c=>c.id===r.id)?.type==='battery9v')!;lines.push('DC startup check: '+battery.voltageV.toFixed(3)+' V at the battery terminals; '+battery.currentMa.toFixed(2)+' mA supplied; '+((battery.lossW??0)*1000).toFixed(2)+' mW internal loss.');for(const r of initial)if(r.stalled)lines.push(r.id+': stalled at startup. The configured mechanical load holds the shaft; current still flows and heats the winding.');lines.push('Checked the saved switch positions at zero motor speed. Conditions may change while running.');}catch(e){const message=e instanceof Error?e.message:String(e);lines.push(message+'\n'+(explain[message.split(':')[0]]??'Unsupported DC circuit.'));}
  else if(runnable())try{const hw=configureHardware(p);const budgets=new Map<string,number>();for(const o of hw.outputs)if(o.electrical&&o.pin!=='5V'){const key=o.pin+(o.activeLow?' sink':' source');budgets.set(key,(budgets.get(key)??0)+o.electrical.currentMa);}for(const [pin,current]of budgets)if(current>20+1e-9)lines.push('Potential GPIO overload: '+pin+' loads total '+current.toFixed(2)+' mA if all active. Runtime stops above the 20 mA per-pin policy.');for(const o of hw.outputs)if(o.electrical)lines.push(o.id+(o.channel===undefined?'':' channel '+o.channel)+': ON estimate '+o.electrical.currentMa.toFixed(2)+' mA; '+o.electrical.resistors.map(r=>r.id+' '+(r.powerW*1000).toFixed(2)+' mW').join(', '));for(const a of hw.analog)if(a.temperatureType)lines.push(a.id+': '+temperatureVoltage(a.temperatureType,liveSensors()[a.id]??a.value,a.supply)+' mV at '+(liveSensors()[a.id]??a.value)+' °C');}catch(e){const message=e instanceof Error?e.message:String(e);lines.push('Simulation wiring check: '+message+'\n'+(explain[message.split(':')[0]]??'This topology is outside the supported models.'));}
  else lines.push(boardFor(p).name+': layout only; firmware execution is unavailable.');
  lines.push('Coverage: known direct supply nets (including breadboard strips), and supported AVR model topology. Nominal LED ON estimates use ideal 5V GPIO, fixed forward drops and I²R. These checks do not solve general analog circuits, total board current, transients, heating or unknown module ratings. A clean result is not full circuit validation.');
  showInformation('Electrical checks',lines.join('\n\n'));
 }
 const partCards=()=>searchParts(partSearch(),partCategory(),onlyRunnable()).map(part=>h('article.part-card',{'data-part':part.type,draggable:!part.board&&part.status!=='planned',onDragStart:(e:DragEvent)=>{if(locked()||part.board||part.status==='planned'){e.preventDefault();return;}e.dataTransfer?.setData('application/x-circuit-part',part.type);if(e.dataTransfer)e.dataTransfer.effectAllowed='copy';}},
   h('div.part-photo',photoFor(part.type)?h('img',{src:photoFor(part.type).file,alt:'Photograph of '+part.name,loading:'lazy',decoding:'async'}):h('div.part-placeholder',h('span',part.visual==='motor'?'⚙':part.visual==='display'?'▣':part.visual==='board'?'▦':'◇'),h('small','Diagram / no photo'))),
   h('.part-card-copy',h('strong',part.name),h('span',{class:'part-status '+part.status},part.status==='simulation'?'Simulated':part.status==='layout'?'Layout only':'Planned'),h('button.info-button',{'aria-label':part.name+' information',title:'Specifications and usage',onClick:()=>showSpecification(part.type)},'ⓘ'),
    
    photoFor(part.type)?h('a.photo-credit',{href:photoFor(part.type).source,target:'_blank',rel:'noreferrer',title:photoFor(part.type).author+' · '+photoFor(part.type).license},'Photo credit ↗'):null,
    button(part.status==='planned'?'Engine required':part.board?'New '+part.name:'Add '+part.name,()=>addCatalogPart(part),()=>locked()||part.status==='planned'||project().components.length>=500,'small'))));
 const wireColorControl=()=>h('select',{'aria-label':'Wire color',value:()=>draftingPin()?wireColor():project().wires.find(w=>w.id===selectedWire())?.color??'auto',disabled:locked,onChange:(e:Event)=>{const color=(e.target as HTMLSelectElement).value;setWireColor(color);if(!draftingPin()&&selectedWire())change(p=>{const w=p.wires.find(w=>w.id===selectedWire());if(w){if(color==='auto')delete w.color;else w.color=color;}});}},...[['auto','Auto color'],['#0d9488','Teal'],['#dc2626','Red'],['#334155','Black'],['#2563eb','Blue'],['#eab308','Yellow'],['#a855f7','Purple']].map(([value,label])=>h('option',{value},label)));
 const wireToolbar=()=>workspace()==='circuit'&&(draftingPin()||selectedWire())?h('.wire-toolbar',{'aria-label':'Wire actions'},h('span',()=>draftingPin()?draftingPin()!.componentId+' · '+draftingPin()!.pinId+' → choose a pin':(()=>{const w=project().wires.find(w=>w.id===selectedWire());return w?w.from.componentId+' '+w.from.pinId+' ↔ '+w.to.componentId+' '+w.to.pinId:'Wire';})()),wireColorControl(),()=>draftingPin()?h('span.wire-action-buttons',button('Undo bend',()=>setDraftBends(v=>v.slice(0,-1)),()=>!draftBends().length),button('Cancel wire',cancelWire)):h('span.wire-action-buttons',button('Delete selected wire',deleteSelectedWire,locked),button('Deselect wire',()=>setSelectedWire(undefined))),infoButton('Wiring','Click a highlighted pin, then another pin to connect. You can also drag between pins. While routing, click empty space to add bends. Backspace removes a bend; Escape or right-click cancels. Crossings do not join electrically. Wires stay above parts; move a part or add bends to arrange the cable.')):null;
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
     canvas=await createCanvas(canvasHost,(id,x,y)=>change(p=>{p.components.find(c=>c.id===id)!.position={x,y};}),pickPin,setSelectedWire,toggleSwitch,triggerPirMotion,id=>{setSelected(id);},zoom=>setZoomPercent(Math.round(zoom*100)),{bend:p=>{if(draftBends().length>=128){report('A wire supports up to 128 bends.');return;}setDraftBends(v=>[...v,p]);},cancel:cancelWire},(id,down)=>press(down,id),(id,value,key='value')=>{setSelected(id);adjustSensor(key,value,id);},()=>!!meter.armed());
     canvas.update(project(),led(),pressed(),locked(),selectedWire(),{},selected(),draftingPin());
     canvasHost.addEventListener('dblclick',()=>showPanel('properties'));
     canvasHost.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('application/x-circuit-part')){e.preventDefault();e.dataTransfer.dropEffect='copy';}});
     canvasHost.addEventListener('drop',e=>{const type=e.dataTransfer?.getData('application/x-circuit-part');if(type&&parts[type]&&!parts[type].board){e.preventDefault();try{add(type,canvas?.world(e.clientX,e.clientY));}catch(err){report(err);}}});
     pcbView=createPcbView(pcbHost,data=>change(p=>writePcb(p,data)),(message,bad=false)=>{showInformation('PCB information',message);});
     pcbView.update(project(),locked());
     windows=createWindows([
       {id:'parts',selector:'.parts-browser',title:'Components',width:265,height:Math.min(620,innerHeight-225),side:'left'},
       {id:'properties',selector:'.lower>.panel:first-child',title:'Properties',width:320,height:600},
       {id:'code',selector:'.lab>.panel:nth-child(2)',title:'Code',width:560,height:600},
       {id:'serial',selector:'.serial-panel',title:'Serial monitor',width:620,height:270},
       {id:'instruments',selector:'.instrument-panel',title:'Instruments',width:390,height:690},
       {id:'output',selector:'.lower>.panel:nth-child(2)',title:'Build output',width:650,height:300},
       {id:'projects',selector:'.library',title:'Projects and examples',width:660,height:470,side:'center'},
       {id:'help',selector:'.fidelity',title:'Help',width:650,height:480,side:'center'},
       {id:'info',selector:'.info-window',title:'Information',width:470,height:520,side:'center'}
     ]);
     ready=true;
   }catch(e){report(e);}

   window.addEventListener('keydown',e=>{
     if(home())return;
     if(e.key==='Escape'){meter.cancel();setDraftingPin(undefined);setShowQuickAdd(false);setCanvasTool('select');document.querySelectorAll('details.menu[open]').forEach(el=>el.removeAttribute('open'));}
     if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!(e.target as HTMLElement)?.closest('.monaco-editor')){e.preventDefault();void build();return;}
     if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&!(e.target as HTMLElement)?.closest('.monaco-editor')){e.preventDefault();save();return;}
     if(locked())return;
     const target=e.target as HTMLElement|null;
     const tag=(target?.tagName??'').toLowerCase();
     if(tag==='input'||tag==='textarea'||tag==='select'||target?.isContentEditable||target?.closest('.monaco-editor,.window-handle,.window-resize'))return;
     if(workspace()==='pcb')return;
     if(draftingPin()&&e.key==='Backspace'){e.preventDefault();setDraftBends(v=>v.slice(0,-1));return;}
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
 createEffect(()=>{const visible=panels().instruments&&!home()&&workspace()==='circuit';const terminals=meter.probeTerminals();state();worker?.postMessage({type:'measure',terminals:visible?terminals:null});if(!visible)setMeterSample(undefined);});
 createEffect(()=>{const draft=draftingPin();if(draft&&(locked()||!project().components.some(c=>c.id===draft.componentId)))cancelWire();const wire=selectedWire();if(wire&&!project().wires.some(w=>w.id===wire))setSelectedWire(undefined);});
 createEffect(()=>{const p=structuredClone(project()),values=liveSensors(),on=led(),down=pressed(),disabled=locked(),selW=selectedWire();for(const c of p.components)if(values[c.id]!==undefined){if(['potentiometer','slide-pot'].includes(c.type))c.properties.value=values[c.id];if(c.type==='photoresistor')c.properties.lux=values[c.id];if(temperatureTypes.includes(c.type as any))c.properties.temperatureC=values[c.id];}canvas?.update(p,on,down,disabled,selW,actuators(),selected(),draftingPin(),draftBends(),draftWireColor());canvas?.setProbes(meter.markers());pcbView?.update(p,disabled);editor?.updateOptions({readOnly:disabled});});
 window.addEventListener('blur',()=>{if(project().components.some(c=>c.type==='button'))press(false);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state()==='Running'){if(project().components.some(c=>c.type==='button'))press(false);control(2);tell('Simulation paused because this tab is hidden. Resume when you return.');}});
 window.addEventListener('beforeunload',e=>{if(!saved()){e.preventDefault();e.returnValue='';}});
 window.addEventListener('pagehide',()=>{if(job&&token)void fetch('/api/builds/'+job,{method:'DELETE',headers:{'X-Circuit-Client':'1','X-Circuit-Session':token},keepalive:true}).catch(()=>{});destroyWorker();});
 setInterval(()=>{if(worker&&performance.now()-lastHeartbeat>(initializing()?10000:2000)){partial=true;destroyWorker();setState('Failed');report('WORKER_TIMEOUT: simulation stopped; export the partial trace and reset.');initReject?.(new Error('WORKER_TIMEOUT'));initReject=undefined;}},250);

 // Read-only diagnostics used by browser acceptance tests; no session token/source is exposed.
 (window as any).monaco=monaco;
 (window as any).studio={get ready(){return ready;},get state(){return state();},get cycle(){return cycle();},get generation(){return generation();},get buildState(){return buildState();},get led(){return led();},get workers(){return workerCount;},get latency(){return latencies.slice();},get rendering(){return canvas?.metrics();},get view(){return canvas?.view();},get wiring(){return{source:draftingPin(),bends:structuredClone(draftBends()),selected:selectedWire()};},pinScreen(id:string,pin:string){return canvas?.pinScreen(id,pin);},wireScreen(id:string,t?:number){return canvas?.wireScreen(id,t);},get project(){return structuredClone(project());},get windows(){return windows?.geometry();},get pcb(){return pcbView?.view();},screenPoint(id:string,x?:number,y?:number){return canvas?.screenPoint(id,x,y);},padScreen(key:string){return pcbView?.padScreen(key);},get actuators(){return structuredClone(actuators());},get trace(){return structuredClone(trace);},get inputs(){return structuredClone(inputs);},get canUndo(){return canUndo();},get canRedo(){return canRedo();},setSource(c: string){editor?.setValue(c);},getSource(){return editor?.getValue()??'';}};

 return h('div.bytelab-root',
  ()=>home()?Landing({launch:launchProject,resume:()=>navigateHome(false),recent:library,current:project,message:()=>homeMessage()||initialError,busy:()=>initializing()||building()}):null,
  h('div',{class:()=>`studio-shell mode-${workspace()} ${panelClass()}`,inert:home,'aria-hidden':()=>home()?'true':undefined},
  h('nav.menubar',{'aria-label':'Application menu'},
   menu('File',[['New blank circuit',()=>switchProject(newProject('blank')),locked],['New Arduino Uno project',()=>switchProject(newProject('uno')),locked],['Open project…',()=>importFile.click(),locked],['Save',()=>{save();}],['Export JSON',()=>download(project().title+'.json',project())],['Export canvas PNG',()=>{void exportCanvas();}],['Print workspace',()=>window.print()],['Export BOM CSV',()=>exportText(project().title+'.bom.csv',bomCsv(project()),'text/csv')],['Export PCB SVG',()=>{if(pcbView)exportText(project().title+'.pcb.svg',pcbView.svg(),'image/svg+xml');} ],['Projects & examples',()=>showPanel('projects')]]),
   menu('Edit',[['Undo change',undo,()=>locked()||!canUndo()],['Redo change',redo,()=>locked()||!canRedo()],['Duplicate selected',duplicatePart,locked],['Rotate selected',rotatePart,locked],['Delete selected',()=>selectedWire()?deleteSelectedWire():removePart(),locked]]),
   menu('View',[['Full canvas',()=>setPanels({parts:false,properties:false,code:false,serial:false,projects:false,output:false,help:false,info:false,instruments:false})],['Parts library',()=>togglePanel('parts')],['Properties panel',()=>togglePanel('properties')],['Code editor',()=>togglePanel('code')],['Sketch libraries',()=>{showPanel('code');setIdeTab('libraries');}],['Serial panel',()=>togglePanel('serial')],['Measurement instruments',()=>showPanel('instruments')],['Fit circuit',fitCanvas],['Zoom in',()=>zoomBy(1.2)],['Zoom out',()=>zoomBy(1/1.2)],['Toggle grid',toggleGrid],['Toggle snapping',toggleSnap],['Reset window layout',()=>windows?.reset()]]),
   menu('Circuit',[['Electrical checks',electricalCheck],['Select tool (V)',()=>setCanvasTool('select')],['Wire tool (W)',()=>setCanvasTool('wire')],['Pan tool (H)',()=>setCanvasTool('pan')],['Insert component',()=>showPanel('parts')],['Fullscreen',()=>{if(document.fullscreenElement)void document.exitFullscreen();else void document.documentElement.requestFullscreen().catch(report);}]]),
   menu('Simulation',[['Compile sketch',()=>{void build();},()=>locked()||!canBuild()],['Start / resume',()=>{void run();},()=>!canRun()||state()==='Running'],['Pause simulation',()=>control(2),()=>state()!=='Running'],['Reset simulation',()=>control(5),()=>!worker],['Measurement instruments',()=>showPanel('instruments')],['Build diagnostics',()=>showPanel('output')]]),
   menu('Help',[['Getting started & example labs',()=>navigateHome(true),()=>initializing()||building()],['Shortcuts & model limits',()=>showPanel('help')],['Photo credits',()=>{window.open('/photo-credits.html','_blank','noopener');}]])),
   h('.tool-ribbon',h('.workspace-tabs',h('button',{'aria-pressed':()=>workspace()==='circuit',onClick:()=>setWorkspace('circuit')},'Circuit'),h('button',{'aria-pressed':()=>workspace()==='pcb',onClick:()=>{setWorkspace('pcb');setPanels(p=>({...p,parts:false,properties:false,code:false,serial:false,output:false,projects:false,help:false,info:false,instruments:false}));}},'PCB')),
    h('.quick-add-menu',
      h('button.btn-add-part',{onClick:()=>setShowQuickAdd(v=>!v),'aria-expanded':showQuickAdd,title:'Add component to canvas'},'+ Add Part'),
      ()=>showQuickAdd()?h('.quick-add-dropdown',
        ...quickAddParts.map(qp=>h('button',{onClick:()=>{setShowQuickAdd(false);if(parts[qp.type]?.board){chooseBoard(qp.type);}else{add(qp.type);}}},h('span',qp.icon),qp.name)),
        h('button',{style:'grid-column: 1 / -1; background: #e2e8f0; font-weight: 600;',onClick:()=>{setShowQuickAdd(false);showPanel('parts');}},'Browse all components…')
      ):null
    ),
    h('.tool-group',...(['select','wire','pan']as const).map(value=>h('button',{class:()=>tool()===value?'active':'',onClick:()=>setCanvasTool(value),'aria-pressed':()=>tool()===value},value==='select'?'↖ Select':value==='wire'?'⌁ Wire':'✋ Pan'))),h('.tool-group',button('−',()=>zoomBy(1/1.2),()=>false,'zoom-button'),h('span.zoom-label',()=>zoomPercent()+'%'),button('+',()=>zoomBy(1.2),()=>false,'zoom-button'),button('Fit',fitCanvas)),h('.tool-group',h('label',h('input',{type:'checkbox',checked:grid,onChange:toggleGrid}),' Grid'),h('label',h('input',{type:'checkbox',checked:snap,onChange:toggleSnap}),' Snap')),h('.tool-group.panel-toggles',...(['parts','properties','code','serial','projects','instruments','output']as const).map(panel=>h('button',{'aria-pressed':()=>panels()[panel],onClick:()=>togglePanel(panel)},({parts:'Components',properties:'Properties',code:'Code',serial:'Serial',projects:'Examples',instruments:'Instruments',output:'Output'})[panel])))),
  h('header',h('button.bl-workspace-home',{onClick:()=>navigateHome(true),disabled:()=>initializing()||building(),title:'ByteLab home — examples and user guide','aria-label':'ByteLab home'},logo(),wordmark(),h('span.bl-home-hint','/ Home')),h('.local','Design. Code. Test.')),
  h('.topbar',h('div',h('input.title',{'aria-label':'Project title',value:()=>project().title,maxLength:200,disabled:locked,onInput:(e:InputEvent)=>change(p=>p.title=(e.target as HTMLInputElement).value)}),h('.project-name',()=>saving()?'Autosaving changes…':(saved()?`Saved locally · ${(codeFree()?'No board · no code':project().board.mcu.toUpperCase())}`:'Unsaved changes · save or export to keep your work'))),
    h('.actions',button('Undo',()=>{undo();},()=>locked()||!canUndo(),'small'),button('Redo',()=>{redo();},()=>locked()||!canRedo(),'small'),button('Save project',()=>{save();},locked),button('Export project',()=>download(project().title+'.json',project())),button('Import',()=>importFile.click(),locked),button('Build sketch',()=>{void build();},()=>locked()||!canBuild(),'primary'))),
  h('main',wireToolbar,h('aside.parts-browser',h('.panel-head',h('strong','Component library'),button('Close components',()=>togglePanel('parts'),()=>false,'icon-close')),h('.part-filters',h('input',{'aria-label':'Search components',placeholder:'Search components...',value:partSearch,onInput:(e:InputEvent)=>setPartSearch((e.target as HTMLInputElement).value)}),h('select',{'aria-label':'Component category',value:partCategory,onChange:(e:Event)=>setPartCategory((e.target as HTMLSelectElement).value)},categories.map(c=>h('option',{value:c},c))),h('label',h('input',{type:'checkbox',checked:onlyRunnable,onChange:(e:Event)=>setOnlyRunnable((e.target as HTMLInputElement).checked)}),' Simulation ready only'),h('small',()=>searchParts(partSearch(),partCategory(),onlyRunnable()).length+' results')),h('.part-cards',partCards)),h('div',{class:'notice sr-only',role:'status','aria-live':'polite'},notice),
   h('.capabilities',()=>runnable()?'Runnable: Uno / Nano / Mega | digital GPIO | multiple parts | ADC sensors | serial TX':boardFor(project()).name+' layout only: compiler and execution engine are not installed. Save and export remain available.'),
   h('.lab',h('section.panel',h('.panel-head',h('span','01 / Circuit workspace'),()=>h('span.badge',codeFree()?'DC CIRCUIT · NO CODE':`${project().board.profile.toUpperCase().replace('-DIGITAL-POC-V1','')} · ${(project().board.clockHz/1000000).toFixed(0)} MHz`)),h('div.workspace',{ref:(e:HTMLDivElement)=>canvasHost=e}),h('.canvas-foot',infoButton('Canvas','Drag parts to move them. Drag a photo from Components to place another part. Click two pins to wire. V selects, W wires, H pans, F fits, R rotates, Ctrl+D duplicates. Escape cancels a drag or wire. Layout editing supports 500 components and 2,000 wires.'),h('span',()=>project().components.length+' components / '+project().wires.length+' wires'))),
    h('section.panel',h('.panel-head',h('span','02 / sketch.ino'),button('Close code',()=>togglePanel('code'),()=>false,'icon-close'),()=>h('span.badge',`C++ · ${boardFor(project()).name}`)),h('.ide-toolbar',button('Verify',()=>{void build();},()=>locked()||!canBuild(),'small'),button('Sketch',()=>setIdeTab('sketch'),()=>false,'small'),button('Libraries',()=>setIdeTab('libraries'),()=>false,'small'),button('Problems',()=>showPanel('output'),()=>false,'small'),h('span',()=>boardFor(project()).name)),()=>codeFree()?h('p.no-code-note','This circuit runs without a sketch. Connect a battery and supported DC parts, then press Run. Add an Arduino when you need programmable control.'):null,h('div.editor',{ref:(e:HTMLDivElement)=>editorHost=e,style:()=>ideTab()==='sketch'&&!codeFree()?'':'display:none'}),h('section.ide-libraries',{style:()=>ideTab()==='libraries'?'':'display:none','aria-label':'Sketch libraries'},h('input',{'aria-label':'Search sketch libraries',placeholder:'Search installed libraries',value:libraryQuery,onInput:(e:Event)=>setLibraryQuery((e.target as HTMLInputElement).value)}),()=>!libraryQuery()||'liquidcrystal lcd display'.includes(libraryQuery().toLowerCase())?h('article.library-package',h('strong','LiquidCrystal'),h('span.part-status.simulation','1.0.7 · installed · simulation ready'),h('p','Official Arduino character-display library. Supports the LCD1602 and LCD2004 in the simulator’s write-only 4-bit profile.'),button('Use LiquidCrystal',useLcdLibrary,()=>locked()||!canBuild()),button('Open LCD example',()=>{switchProject(displayExample());setIdeTab('sketch');},locked),h('a',{href:'https://github.com/arduino-libraries/LiquidCrystal/tree/1.0.7',target:'_blank',rel:'noopener'},'Library documentation')):h('p','No installed library matches. This phase includes LiquidCrystal; additional packages need compiler and simulation validation.'),h('p.muted','Libraries are pinned in the local WSL2 toolchain. Using a library adds its include to your sketch. Source and circuit are saved together.')),h('.editor-foot',h('span',()=>codeFree()?'No compiler needed':'Arduino AVR 1.8.8'),h('span',()=>codeFree()?'Run the circuit directly':buildState()==='succeeded'?'✓ Compiled locally':'Changes require a new build')))),
   h('section.pcb-workspace',{ref:(e:HTMLDivElement)=>pcbHost=e}),h('section.info-window',h('.panel-head',h('strong',infoTitle),button('Close information',()=>togglePanel('info'),()=>false,'icon-close')),()=>specType()?specificationView(specType()!):h('pre.info-content',infoText)),h('.controls',h('button.primary',{onClick:()=>{void run();},disabled:()=>!canRun()||locked()&&state()!=='Paused'||state()==='Running'},()=>state()==='Paused'?'Resume':'Run'),button('Pause',()=>control(2),()=>state()!=='Running'),button('Stop',()=>control(4),()=>!['Running','Paused','Ready'].includes(state())),button('Reset',()=>{if(worker)control(5);else{void initialize().catch(report);}},()=>!canRun()||initializing()),
    h('button.hold',{disabled:()=>!['button','button-mini'].includes(inputTarget()?.type??'')||!['Running','Paused'].includes(state()),'aria-pressed':()=>inputTarget()?inputPressed(inputTarget()!.id):false,onPointerDown:(e:PointerEvent)=>{if(e.isTrusted)(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);holdInput();},onPointerUp:releaseInput,onPointerCancel:releaseInput,onKeyDown:(e:KeyboardEvent)=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();holdInput();}},onKeyUp:releaseInput,onBlur:releaseInput},'Hold button'),
    h('button',{'class':()=>error()?'status-info error':'status-info','aria-label':'Status information',title:()=>error()?'View error details':'View workspace status',onClick:()=>showInformation(error()?'Action needed':'Workspace status',notice())},()=>error()?'⚠':'ⓘ'),h('.run-info',h('span',{class:()=>led()?'led-state on':'led-state'},()=>{if(codeFree())return 'DC circuit · no code';if(!runnable())return 'Execution unavailable';const leds=project().components.filter(c=>c.type==='led');return leds.length?leds.filter(c=>actuators()[c.id]?.lit).length+'/'+leds.length+' LEDs on':led()?'D13 high':'D13 low';}),h('span.muted',()=>codeFree()?`${(Number(cycle())/16000000).toFixed(3)} s`:`${(Number(cycle())/16000000).toFixed(3)} s · ${cycle()} cycles`),h('button.state',{'aria-label':'Project status',title:()=>notice(),onClick:()=>{if(buildState()==='failed')showPanel('output');showInformation('Project status',boardFor(project()).name+'\nBuild: '+buildState()+'\nSimulation: '+state()+'\nSaved: '+(saved()?'yes':'unsaved changes')+'\n\n'+notice());}},()=>!runnable()?'Layout only':['queued','running'].includes(buildState())?'Building…':buildState()==='failed'?'Build failed':state()==='Failed'?'Simulation failed':codeFree()&&state()==='Created'?'Ready · no code':!hasProgram()&&!codeFree()?'Needs build':state()==='Created'?'Build ready':state()))),
   h('.lower',h('section.panel',h('.panel-head',h('span','Properties & connections'),button('Close properties',()=>togglePanel('properties'),()=>false,'icon-close'),h('span.badge','INTERACTIVE COMPONENTS')),h('.inside',
    h('.selected-description',()=>{const c=component(),part=c&&parts[c.type];return part?h('div',h('strong',part.name),h('button.info-button',{'aria-label':'Selected part information',title:'Specifications and usage',onClick:()=>showSpecification(part.type)},'ⓘ'),h('span',{class:'part-status '+part.status},part.status),h('div.actuator-reading',{'aria-label':'Actuator state'},()=>Object.entries(actuators()[c!.id]??{}).filter(([key])=>!key.startsWith('lcd')||key==='lcdText').map(([key,v])=>key==='rpm'?'Speed: '+Number(v).toFixed(0)+' RPM':key==='voltageV'?'Voltage: '+Number(v).toFixed(2)+' V':key==='currentMa'?'Current: '+Number(v).toFixed(2)+' mA':key==='powerW'?'Electrical power: '+(Number(v)*1000).toFixed(2)+' mW':key==='lossW'?'Resistive loss: '+(Number(v)*1000).toFixed(2)+' mW':key==='torqueMNm'?'Torque: '+Number(v).toFixed(2)+' mN·m':key==='stalled'?'Stall: '+(v?'YES':'no'):key==='brightness'?'Nominal brightness: '+(Number(v)*100).toFixed(0)+'%':key+': '+(typeof v==='number'?v.toFixed(2):typeof v==='string'?v:v?'ON':'OFF')).join(' | '))):null;}),h('.component-tools',h('select',{'aria-label':'Selected component',value:selected,onChange:(e:Event)=>setSelected((e.target as HTMLSelectElement).value)},()=>project().components.map(c=>h('option',{value:c.id,selected:()=>selected()===c.id},c.id))),
     button('Rotate',()=>change(p=>{const c=p.components.find(c=>c.id===selected());if(c)c.rotation=(c.rotation+90)%360;}),locked,'small'),
     button('Remove part',removePart,locked,'small'),
     ()=>component()?.type==='text'?h('input',{'aria-label':'Annotation text',value:()=>component()?.properties.text??'',maxLength:200,disabled:locked,onInput:(e:InputEvent)=>change(p=>{p.components.find(c=>c.id===selected())!.properties.text=(e.target as HTMLInputElement).value;})}):null,()=>component()?.type==='led'?h('select',{'aria-label':'LED Color',value:()=>(component()?.properties as any)?.color??'red',disabled:locked,onChange:(e:Event)=>change(p=>{const l=p.components.find(c=>c.id===selected());if(l)(l.properties as any).color=(e.target as HTMLSelectElement).value;})},['red','green','blue','yellow'].map(c=>h('option',{value:c,selected:()=>((component()?.properties as any)?.color??'red')===c},c.toUpperCase()))):null,
     ()=>component()?.type==='resistor'?h('label','Resistance (Ω) ',h('input',{type:'number',min:1,max:10000000,step:'any','aria-label':'Resistance ohms',value:()=>component()?.properties.resistanceOhms??220,disabled:locked,onChange:(e:Event)=>change(p=>{p.components.find(c=>c.id===selected())!.properties.resistanceOhms=Number((e.target as HTMLInputElement).value);})}),h('span',' Power rating (W) '),h('input',{type:'number',min:0.01,max:10,step:'any','aria-label':'Resistor power rating',value:()=>component()?.properties.powerWatts??0.25,disabled:locked,onChange:(e:Event)=>change(p=>{p.components.find(c=>c.id===selected())!.properties.powerWatts=Number((e.target as HTMLInputElement).value);})})):null,
     ()=>codeFree()&&component()?.type==='battery9v'?h('fieldset.power-properties',h('legend','Battery model'),powerProperty('Internal resistance (Ω)','internalResistanceOhms',100,.001),powerProperty('Trip threshold (mA)','tripCurrentMa',10000,1),h('small','0 Ω keeps the ideal source. A 0 mA threshold disables the simulation trip. Values are experiment settings, not manufacturer ratings.')):null,
     ()=>codeFree()&&component()?.type==='dc-motor'?h('fieldset.power-properties',h('legend','Mechanical load'),powerProperty('Opposing load (mN·m)','loadTorqueMNm',100,.1),h('small','Opposes either direction. Sufficient load stalls the shaft while current continues to flow. Stop before changing this setting.')):null,
     ()=>temperatureTypes.includes(component()?.type as any)?h('label','Temperature (°C) ',h('input',{type:'range',min:()=>temperatureRange(component()!.type)[0],max:()=>temperatureRange(component()!.type)[1],step:0.5,'aria-label':'Temperature Celsius',value:()=>sensorValue('temperatureC'),disabled:building,onInput:(e:Event)=>adjustSensor('temperatureC',Number((e.target as HTMLInputElement).value))}),h('output',()=>sensorValue('temperatureC')+' °C')):null,
     ()=>component()?.type==='switch'?button('Toggle switch',()=>toggleSwitch(selected()),building,'small'):null,
     ()=>component()?.type==='pir'?button(inputPressed(selected())?'Clear motion':'Trigger motion',()=>triggerPirMotion(),()=>!['Running','Paused'].includes(state()),'small'):null,
     ()=>['potentiometer','slide-pot'].includes(component()?.type??'')?h('div',{style:'display:inline-flex;align-items:center;gap:6px'},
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
    h('section.panel',h('.panel-head',h('span','Build output & trace'),button('Close output',()=>togglePanel('output'),()=>false,'icon-close'),h('.actions',button('Cancel build',()=>{if(job)void api('builds/'+job,'DELETE').catch(report);},()=>!['queued','running'].includes(buildState()),'small'),button('Open instruments',()=>showPanel('instruments'),()=>false,'small'),button('Export trace',exportTrace,()=>count()===0,'small'))),h('.inside',h('.runtime-diagnostic',{class:()=>error()?'runtime-diagnostic error':'runtime-diagnostic'},()=>notice()),h('pre.diagnostics',diagnostics),h('.compiler-issues',()=>issues().map(d=>button(`${d.severity} | line ${d.line}: ${d.message}`,()=>jumpTo(d),()=>false,'diagnostic-link'))),h('.muted',()=>`${count().toLocaleString()} events · generation ${generation()} · trace limit 100,000`)))),
   meter.element,
   h('section.panel.serial-panel',h('.panel-head',h('span','Serial monitor | TX | 8N1'),button('Close serial',()=>togglePanel('serial'),()=>false,'icon-close'),button('Clear serial',()=>{setSerial('');setSerialDropped(0);},()=>false,'small')),h('pre.serial',{'aria-label':'Serial output'},()=>serial()||'Build and run a sketch using Serial.begin(115200) and Serial.println().'),h('.inside.muted',()=>serialDropped()?`${serialDropped()} earlier display bytes omitted. Full accepted bytes remain in the trace.`:'Latest 16 KiB | receive only | timestamps retained in exported trace')),
   h('.library',h('.panel-head',h('strong','Projects & examples'),button('Close examples',()=>togglePanel('projects'),()=>false,'icon-close')),h('select',{'aria-label':'Saved projects',onChange:(e:Event)=>{const p=library().find(p=>p.id===(e.target as HTMLSelectElement).value);if(p)switchProject(p);},disabled:locked},h('option',{value:''},'Open a saved project…'),()=>library().map(p=>h('option',{value:p.id},p.title))),
     button('Breadboard blink example',()=>switchProject(breadboardExample()),locked,'small'),button('Servo knob example',()=>switchProject(roboticsExample('servo')),locked,'small'),button('Stepper example',()=>switchProject(roboticsExample('stepper')),locked,'small'),button('Relay example',()=>switchProject(roboticsExample('relay')),locked,'small'),button('New blank project',()=>switchProject(newProject('blank')),locked,'small'),
     button('Temperature lab example',()=>switchProject(temperatureExample()),locked,'small'),
     button('Analog dial example',()=>switchProject(sensorExample('potentiometer')),locked,'small'),
     ...(['lcd1602','lcd2004','rgb-led','seven-segment']as const).map(kind=>button(({lcd1602:'Battery LCD example',lcd2004:'20×4 LCD example','rgb-led':'RGB LED example','seven-segment':'Seven-segment example'})[kind],()=>switchProject(displayExample(kind)),locked,'small')),
     button('Red / green LEDs example',()=>switchProject(alternatingLedsExample()),locked,'small'),
     button('Nano analog example',()=>switchProject(sensorExample('potentiometer','nano')),locked,'small'),
     button('Light meter example',()=>switchProject(sensorExample('photoresistor')),locked,'small'),
     button('Motion detector example',()=>switchProject(sensorExample('pir')),locked,'small'),
     button('Mega LCD example',()=>switchProject(megaDashboardExample()),locked,'small'),...(['mega','pico','stm32-l031']as const).map(type=>button('New '+parts[type].name+(parts[type].status==='layout'?' (layout only)':''),()=>switchProject(newBoardProject(type)),locked,'small')),
     button('New Arduino Uno project',()=>switchProject(newProject('uno')),locked,'small'),
     button('Battery sag and motor load lab',()=>switchProject(dcPowerExample()),locked,'small'),
     button('Battery and motor example',()=>switchProject(dcMotorExample()),locked,'small'),
     button('Battery, button & LED example',()=>switchProject(dcLedExample()),locked,'small'),
     button('New Nano project',()=>switchProject(newProject('nano')),locked,'small'),
     button('New ESP32 project (layout only)',()=>switchProject(newProject('esp32')),locked,'small'),
     button('New button project',()=>switchProject(newProject('button')),locked,'small'),
     button('New blink project',()=>switchProject(newProject('blink')),locked,'small'),
     button('Delete saved copy',()=>{store.remove(project().id);setSaved(false);refreshLibrary();tell('Saved copy deleted. The open editor is still available to export or save.');},locked,'small danger')),
   h('section.fidelity',button('Close help',()=>togglePanel('help'),()=>false,'small'),h('p','Keyboard: V select, W wire, H pan, F fit, R rotate, Escape cancel wiring. Mouse wheel zooms around the pointer; use Pan or middle-drag to move the canvas. Ctrl+Enter builds; Ctrl+S saves.'),h('h3','About this simulation profile'),h('p',h('strong','A bounded learning simulation. '),'Uno and Nano execute ATmega328P firmware; Mega executes ATmega2560 firmware. All run at 16 MHz. GPIO is D2–D13 on Uno/Nano or D2–D53 on Mega. ADC sensors, Timer0 and Serial0 TX are supported. The potentiometer is an ideal voltage divider. The light sensor uses a 10 kilohm divider and a declared LDR curve. PIR motion is an ideal active-HIGH input; warm-up and retrigger timing are not modeled. Buzzer activity is visual only. Runs are capped at 60 simulated seconds.'),h('p','Use the component ⓘ for specifications, wiring guidance, manufacturer links and exact model limits. Circuit → Electrical checks inspects known supply nets. LM35, TMP36 and NTC convert temperature to ADC voltages. LED current and resistor power use nominal fixed-drop and Ohm’s-law models; they do not replace general analog, thermal or power-system analysis.'),h('p','Robotics examples support a D13 servo with manual pulses, a D13 active-high relay, and an A4988 bipolar stepper with D13 STEP and D12 DIR. The driver requires verified 5 V logic, 12 V motor power, common ground and fixed mode straps. Actuator position and relay state are modeled; motor torque, inertia, current and relay load circuits are not. Servo.h and arbitrary motor libraries are not supported by this profile.'),h('p','Catalog badges distinguish simulated parts, layout-only diagrams and planned boards. ESP32, Pico, STM32, HC-SR04, DHT22 and most expanded catalog entries have no execution model yet. Repeated LEDs, series resistors, buttons, switches, PIR sensors, analog modules, buzzers, servos, relays and stepper systems have independent instance state. D0/D1 GPIO, hardware PWM, serial RX, switch bounce and general analog circuit solving are not implemented. Each LED needs its own resistor branch; analog sensor outputs need separate ADC pins. Reference photos may show a different manufacturer variant; canvas terminal diagrams are not exact physical footprints.'),h('p','Projects stay in this browser until you delete them. Builds run in the local WSL2 sandbox; scratch source is removed after each build, and in-memory firmware expires after one hour. Export a project before clearing browser storage. This is a private prototype.')),
   h('input',{type:'file',accept:'.json,application/json',hidden:true,ref:(e:HTMLInputElement)=>importFile=e,onChange:async()=>{try{const f=importFile.files?.[0];if(!f)return;if(f.size>1048576)throw new Error('PROJECT_TOO_LARGE');switchProject(parseProject(JSON.parse(await f.text())));}catch(e){report(e);}finally{importFile.value='';}}})
  )
  ));
}
render(()=>h(App)() as HTMLElement,document.getElementById('root')!);

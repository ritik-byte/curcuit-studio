import h from 'solid-js/h';
import {createSignal,createMemo,createEffect,on,onCleanup} from 'solid-js';
import type {Project} from '../../../packages/project-schema/src/storage.ts';
import type {ElectricalSnapshot} from '../../../packages/simulation-dc/src/circuit.ts';
import {terminalOptions,voltageReading,continuityReading,type MeterReading} from '../../../packages/simulation-dc/src/instruments.ts';
import {isCodeFree} from '../../../packages/project-schema/src/boards.ts';

type Mode='voltage'|'current'|'continuity';
type Probe='red'|'black';
type Props={project:()=>Project;state:()=>string;cycle:()=>string;generation:()=>string;sample:()=>ElectricalSnapshot|undefined;actuators:()=>Record<string,Record<string,number|boolean|string>>;visible:()=>boolean;close:()=>void;arm:()=>void};
export function createInstruments(p:Props){
 const [mode,setMode]=createSignal<Mode>('voltage'),[red,setRed]=createSignal(''),[black,setBlack]=createSignal(''),[branch,setBranch]=createSignal(''),[armed,setArmed]=createSignal<Probe>();
 const [held,setHeld]=createSignal<{reading:MeterReading;cycle:string}>(),[sound,setSound]=createSignal(false);
 let audio:AudioContext|undefined;
 const terminals=createMemo(()=>terminalOptions(p.project()));
 const branches=createMemo(()=>p.project().components.filter(c=>isCodeFree(p.project())?['resistor','led','dc-motor','buzzer','battery9v'].includes(c.type):c.type==='led'));
 const active=()=>['Running','Paused'].includes(p.state());
 const reading=createMemo<MeterReading>(()=>{
  if(mode()==='continuity')return active()?{label:'Stop to test',detail:'Stop simulation before the offline continuity test. Virtual power sources are isolated in this mode.'}:continuityReading(p.project(),red(),black());
  if(!active())return{label:p.state()==='Failed'?'Simulation failed':'Run to measure',detail:'Start simulation for live readings. Stopped or failed runs do not provide a live measurement.'};
  if(mode()==='voltage')return voltageReading(p.sample(),red(),black());
  if(!branch())return{label:'Select a branch',detail:'Select a supported component to inspect its branch current.'};
  const value=isCodeFree(p.project())?p.sample()?.branches.find(r=>r.id===branch())?.currentMa:p.actuators()[branch()]?.currentMa;
  return typeof value==='number'?{value,label:'DC branch current',detail:isCodeFree(p.project())?'Positive direction: battery current supplied out of +; resistor 1 → 2, LED A → K, motor + → −, buzzer POS → NEG.':'Nominal AVR LED branch estimate. Other AVR currents are not modeled.'}:{label:'No sample',detail:'No current sample is available for this component.'};
 });
 const display=()=>held()?.reading??reading();
 const unit=()=>mode()==='voltage'?'V':mode()==='current'?'mA':'Ω';
 const digits=()=>{const n=display().value;return n===undefined?(display().label==='OL'?'OL':'— —'):Math.abs(n)<.0005?'0.000':Math.abs(n)>=10000?n.toFixed(0):n.toFixed(3);};
 const resetHold=()=>setHeld(undefined);
 function selectMode(value:Mode){setMode(value);resetHold();setArmed(undefined);}
 function choose(which:Probe,value:string){(which==='red'?setRed:setBlack)(value);resetHold();setArmed(undefined);}
 function arm(which:Probe){p.arm();setArmed(armed()===which?undefined:which);resetHold();}
 createEffect(on(()=>[p.project(),p.generation()],()=>{resetHold();setArmed(undefined);const available=new Set(terminals().map(t=>t.value));if(!available.has(red()))setRed('');if(!available.has(black()))setBlack('');if(!branches().some(c=>c.id===branch()))setBranch('');}));
 createEffect(()=>{if(!p.visible()){setArmed(undefined);resetHold();}});
 createEffect(on(p.state,()=>{if(!active())resetHold();}));
 createEffect(on(()=>p.visible()&&mode()==='continuity'&&sound()&&reading().connected===true,connected=>{
  if(!connected||!audio||audio.state!=='running')return;
  const oscillator=audio.createOscillator(),gain=audio.createGain();oscillator.frequency.value=1800;gain.gain.setValueAtTime(.025,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.12);oscillator.connect(gain);gain.connect(audio.destination);oscillator.start();oscillator.stop(audio.currentTime+.12);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
 }));
 onCleanup(()=>{void audio?.close();});
 const probeControl=(which:Probe)=>h('.meter-probe',{'data-probe':which},h('label',h('span.meter-jack',{'aria-hidden':'true'}),which==='red'?'Red · V / Ω':'Black · COM',h('select',{'aria-label':which==='red'?'Red probe terminal':'Black probe terminal',value:()=>which==='red'?red():black(),onChange:(e:Event)=>choose(which,(e.target as HTMLSelectElement).value)},h('option',{value:''},'Choose terminal'),()=>terminals().map(t=>h('option',{value:t.value,selected:()=>t.value===(which==='red'?red():black())},t.label)))),h('button',{'aria-label':'Place '+which+' probe on canvas','aria-pressed':()=>armed()===which,onClick:()=>arm(which)},()=>armed()===which?'Cancel placement':'Pick on canvas'));
 const element=h('section.panel.instrument-panel',h('.panel-head',h('span','Instruments · output'),h('button.icon-close',{'aria-label':'Close instruments',onClick:p.close},'Close')),
  h('.inside.meter-body',h('.meter-brand',h('strong','ByteLab'),h('span','VIRTUAL MULTIMETER')),
   h('.meter-modes',{'aria-label':'Measurement mode'},...([['voltage','V ⎓','DC voltage'],['current','A ⎓','DC current'],['continuity','↔','Continuity']]as const).map(([value,symbol,label])=>h('button',{'aria-pressed':()=>mode()===value,onClick:()=>selectMode(value)},h('strong',symbol),h('span',label)))),
   h('.meter-display',{'aria-label':'Meter display'},h('.meter-display-top',h('span',()=>mode()==='continuity'?'PASSIVE NETWORK':'DC · MODEL READING'),h('span',()=>held()?'HOLD':mode()==='continuity'?'OFFLINE':p.state()==='Paused'?'PAUSED':active()?'LIVE':'IDLE')),h('.meter-digits',h('output',{'aria-label':'Measurement value'},digits),h('span',unit)),h('.meter-reading-status',{'role':'status'},()=>display().label),h('.meter-display-bottom',h('span',()=>mode()==='continuity'?(display().connected===true?'● PATH FOUND':display().connected===false?'○ NO LOW-RESISTANCE PATH':'30 Ω THRESHOLD'):'t '+(Number(held()?.cycle??p.cycle())/16000000).toFixed(3)+' s'),h('span','BL–01'))),
   h('.meter-actions',h('button',{'aria-pressed':()=>!!held(),disabled:()=>!held()&&reading().value===undefined,onClick:()=>held()?resetHold():setHeld({reading:{...reading()},cycle:p.cycle()})},()=>held()?'Release hold':'Hold reading'),h('button',{disabled:()=>mode()==='current',onClick:()=>{const r=red();setRed(black());setBlack(r);resetHold();}},'Swap probes')),
   h('.meter-probes',{style:()=>mode()==='current'?'display:none':''},probeControl('red'),probeControl('black')),
   h('label.meter-branch',{style:()=>mode()==='current'?'':'display:none'},'Component branch',h('select',{'aria-label':'Current measurement branch',value:branch,onChange:(e:Event)=>{setBranch((e.target as HTMLSelectElement).value);resetHold();}},h('option',{value:''},'Choose component'),()=>branches().map(c=>h('option',{value:c.id,selected:()=>branch()===c.id},c.id+' · '+c.type)))),
   h('p.meter-placement',{'role':'status'},()=>armed()?'Click a circuit pin to place the '+armed()+' probe. Escape cancels.':''),
   h('p.meter-guidance',()=>mode()==='current'?'Non-invasive branch inspection. A physical ammeter connects in series; never place its current leads across a supply.':mode()==='continuity'?'Stop simulation to test passive paths with virtual sources isolated. Closed switches and breadboard strips are included.':'Measure between two circuit pins. Red is positive; black is the reference. Live voltage is supported for code-free DC circuits.'),
   h('label.meter-sound',{style:()=>mode()==='continuity'?'':'display:none'},h('input',{type:'checkbox',checked:sound,onChange:async(e:Event)=>{const enabled=(e.target as HTMLInputElement).checked;if(enabled){try{audio??=new AudioContext();await audio.resume();}catch{setSound(false);return;}}setSound(enabled);}}),' Continuity sound'),
   h('details.meter-help',h('summary','ⓘ Measurement details & limits'),h('p',()=>display().detail),h('p','Ideal simulation instruments: no loading, burden voltage, fuse, lead resistance, tolerance or AC/RMS model. Display precision does not imply hardware accuracy. Continuity excludes semiconductors and module internals; an OL result describes the modeled passive path only.'),h('a',{href:'https://www.fluke.com/en-au/learn/blog/maintenance-monitoring/how-to-use-a-multimeter-guide',target:'_blank',rel:'noopener'},'Physical multimeter guide ↗'))));
 return{element,armed,probeTerminals:()=>[red(),black()].filter(Boolean),markers:()=>p.visible()&&mode()!=='current'?{red:red(),black:black()}:{red:'',black:''},cancel:()=>setArmed(undefined),pick(id:string,pin:string){const probe=armed();if(!probe||!p.visible())return false;choose(probe,id+':'+pin);return true;}};
}

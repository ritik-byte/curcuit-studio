import h from 'solid-js/h';
import {createSignal} from 'solid-js';
import {MotorDemo} from './motor-demo.ts';
import {labs} from './home-labs.ts';
import {analogExample} from '../../../packages/project-schema/src/analog-examples.ts';
import type {Project} from '../../../packages/project-schema/src/storage.ts';
import './project-showcase.css';

export function ProjectShowcase(props:{launch:(p:Project)=>void;busy:()=>boolean;library:()=>void}){
 const [selected,setSelected]=createSignal('motor');
 const [expanded,setExpanded]=createSignal(false);
 const projects=[{id:'motor',label:'DC motor',title:'Close the switch. Watch it come alive.',text:'Live nominal motor model: speed and current respond to the switch.',make:()=>labs.find(l=>l.id==='motor')!.make()},
  ...['blink','object-testing','lcd'].map(id=>{const lab=labs.find(l=>l.id===id)!;return{id,label:id==='blink'?'Blinking LEDs':id==='lcd'?'LCD dashboard':'Object testing',title:lab.name,text:lab.description,make:lab.make};}),
  {id:'rc',label:'RC analyzer',title:'Discover the shape of a charging capacitor.',text:'Open the wired RC example to solve its transient response and AC filtering.',make:()=>analogExample('rc')}];
 const current=()=>projects.find(p=>p.id===selected())!;
 function motor(){
  const art=document.createElement('div');art.className='bl-circuit-art';art.setAttribute('role','img');
  art.innerHTML='<svg viewBox="0 0 560 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><pattern id="showcase-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#456352"/></pattern></defs><rect width="560" height="320" fill="#143c32"/><rect width="560" height="320" fill="url(#showcase-grid)"/><path d="M120 150V75H235M291 75H422V164M422 240V280H120V220" fill="none" stroke="#8fc6a2" stroke-width="3"/><path class="bl-demo-current" d="M120 150V75H422V280H120V220" fill="none" stroke="#d4ef9e" stroke-width="2" stroke-dasharray="5 15"/><rect x="94" y="150" width="52" height="70" rx="7" fill="#d3dea9"/><path d="M110 144H130" stroke="#d3dea9" stroke-width="6"/><text x="120" y="183" text-anchor="middle" fill="#183b34" font-size="18">9V</text><text x="120" y="204" text-anchor="middle" fill="#183b34" font-size="12">+ / −</text><path class="bl-demo-switch-arm" d="M235 75H291" stroke="#e3eabf" stroke-width="5" stroke-linecap="round"/><g fill="#d4ef9e"><circle cx="235" cy="75" r="5"/><circle cx="291" cy="75" r="5"/></g><circle cx="422" cy="202" r="38" fill="#315c49" stroke="#c2d6ac" stroke-width="3"/><g class="bl-demo-rotor" fill="#d3dea9"><path d="M422 202C390 176 420 161 426 176Z M422 202C460 186 460 218 444 218Z M422 202C417 243 390 226 398 211Z"/><circle cx="422" cy="202" r="6" fill="#8daf92"/></g><g fill="#a9c9af" font-family="monospace" font-size="11"><text x="220" y="41">CLICK SWITCH</text><text x="380" y="308">DC MOTOR</text><text x="82" y="251">SUPPLY</text></g></svg>';
  return MotorDemo(art);
 }
 return h('section.bl-project-showcase',{'aria-label':'Featured interactive projects','data-expanded':expanded},
  h('div.bl-showcase-heading',h('div',h('p','EXPLORE. EXPERIMENT. MAKE IT YOURS.'),h('h2','Projects worth playing with')),h('button',{onClick:props.library},'Browse all examples →')),
  h('button.bl-showcase-mobile-toggle',{'aria-expanded':expanded,'aria-controls':'bl-showcase-content',onClick:()=>setExpanded(v=>!v)},()=>expanded()?'Hide project preview ↑':'Try animated projects: motor, LEDs, sensors & RC ↓'),
  h('div.bl-showcase-body#bl-showcase-content',h('div.bl-showcase-menu',{'aria-label':'Featured project selector'},...projects.map(p=>h('button',{'aria-pressed':()=>selected()===p.id,onClick:()=>setSelected(p.id)},h('span',p.label),h('span',{'aria-hidden':'true'},'↗')))),
   h('div.bl-showcase-stage',()=>selected()==='motor'?motor():selected()==='rc'?h('div.bl-showcase-graph',h('span','TRANSIENT RESPONSE · VISUAL PREVIEW'),h('svg',{viewBox:'0 0 560 220','aria-label':'Illustration of capacitor charging toward supply voltage',role:'img'},h('path',{d:'M40 20V190H530',stroke:'#63856e',fill:'none'}),h('path.bl-charge-curve',{d:'M40 190C90 90 150 35 260 28S440 24 530 24',stroke:'#cce99e','stroke-width':4,fill:'none'})),h('code','V(t) = Vs × (1 − e^(−t/RC))')):h('div.bl-showcase-image',h('img',{src:()=>'lab-'+selected()+'.webp',alt:()=>current().title,width:1080,height:547,loading:'lazy'}),h('span.bl-showcase-image-label','WORKING EXAMPLE · OPEN TO RUN'),()=>selected()==='blink'?h('div.bl-showcase-leds',{'aria-hidden':'true'},h('i'),h('i')):null)),
   h('div.bl-showcase-detail',h('h3',()=>current().title),h('p',()=>current().text),h('button.bl-button.bl-primary',{'aria-label':()=>'Open featured project: '+current().label,onClick:()=>props.launch(current().make()),disabled:props.busy},'Open project ↗'),h('small',()=>selected()==='motor'?'Same motor model as the workspace. Rotation slowed for visibility.':'Includes components, connections and a ready-to-use starting point.')))
 );
}

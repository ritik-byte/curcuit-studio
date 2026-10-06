import h from 'solid-js/h';
import {createSignal} from 'solid-js';
import type {Project} from '../../../packages/project-schema/src/storage.ts';
import {dcLedExample,dcMotorExample} from '../../../packages/project-schema/src/dc-examples.ts';
import {alternatingLedsExample} from '../../../packages/project-schema/src/examples.ts';
import {temperatureExample} from '../../../packages/project-schema/src/temperature-examples.ts';

const audiences=[
 {id:'students',name:'Students',kicker:'LEARN BY EXPERIMENTING',title:'Make the theory visible.',description:'Connect a circuit and see how each change affects it. Build confidence with current, resistance, inputs, and your first lines of Arduino code.',steps:['Open a ready-wired LED circuit.','Press the button and inspect the current.','Stop, change the resistance, and compare.'],lab:'Battery, button & LED',mode:'No code required',action:'Start learning',make:dcLedExample,tags:['Circuit fundamentals','Guided examples','Component specifications']},
 {id:'educators',name:'Educators',kicker:'MAKE ROOM FOR DISCOVERY',title:'Bring the lesson to life.',description:'Demonstrate a working circuit, change the sketch together, and let learners explore. Export the circuit and source as a project file they can import into their own browser.',steps:['Open the two-LED teaching example.','Build the sketch and demonstrate the sequence.','Export the project for learners to adapt.'],lab:'Alternating LEDs',mode:'Arduino Uno · build then run',action:'Open a teaching lab',make:alternatingLedsExample,tags:['Live demonstrations','Editable sketches','Portable project files']},
 {id:'makers',name:'Makers',kicker:'TRY YOUR NEXT IDEA',title:'Start with a little motion.',description:'Explore switches, power, and motor behavior before assembling your project. Start with an empty canvas or adapt a complete experiment as your idea develops.',steps:['Open the battery and motor circuit.','Toggle the switch and watch the motor coast.','Inspect voltage, current, and speed.'],lab:'Battery, switch & motor',mode:'No code required',action:'Explore a motor circuit',make:dcMotorExample,tags:['Code-free circuits','Interactive controls','Reusable parts']},
 {id:'engineers',name:'Engineers',kicker:'UNDERSTAND THE BEHAVIOR',title:'Explore firmware and sensor models.',description:'Run supported AVR sketches, compare sensor readings, and follow the serial output in one workspace. Use each component’s model notes to understand the scope of an experiment.',steps:['Open the three-sensor temperature lab.','Build and run the Arduino sketch.','Adjust a temperature and inspect Serial.'],lab:'LM35, TMP36 & NTC',mode:'Arduino Uno · build then run',action:'Explore the sensor lab',make:temperatureExample,tags:['AVR execution','Build diagnostics','Serial inspection']},
];

export function Audiences(launch:(project:Project)=>void,busy:()=>boolean){
 const [active,setActive]=createSignal(0);
 function navigate(event:KeyboardEvent,index:number){
  const next=event.key==='ArrowRight'?(index+1)%audiences.length:event.key==='ArrowLeft'?(index+audiences.length-1)%audiences.length:event.key==='Home'?0:event.key==='End'?audiences.length-1:undefined;
  if(next===undefined)return;
  event.preventDefault();setActive(next);
  (event.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLButtonElement>('[role=tab]')[next]?.focus();
 }
 return h('section.bl-audiences#bl-audiences',{'aria-labelledby':'bl-audiences-title'},
  h('.bl-audience-intro',h('p.bl-eyebrow','WHO IS BYTELAB FOR?'),h('h2#bl-audiences-title','A place to learn.',h('br'),'Room to build.'),h('p','From your first LED to a working embedded prototype, choose an experiment that fits what you want to do.'),h('.bl-audience-principle',h('span','ONE SHARED WORKFLOW'),h('strong','Design. Code. Test.'),h('small','Explore at your own pace. Keep your work in a portable project file.'))),
  h('.bl-audience-explorer',h('.bl-audience-tabs',{role:'tablist','aria-label':'Choose how you use ByteLab'},...audiences.map((a,index)=>h('button',{id:'bl-audience-'+a.id,role:'tab','aria-selected':()=>active()===index,'aria-controls':'bl-audience-panel',tabIndex:()=>active()===index?0:-1,onClick:()=>setActive(index),onKeyDown:(event:KeyboardEvent)=>navigate(event,index)},a.name))),
   h('div#bl-audience-panel.bl-audience-panel',{role:'tabpanel','aria-labelledby':()=>'bl-audience-'+audiences[active()].id,tabIndex:0},()=>{
    const a=audiences[active()];
    return h('.bl-audience-content',h('p.bl-eyebrow',a.kicker),h('h3',a.title),h('p.bl-audience-description',a.description),h('.bl-audience-tags',...a.tags.map(t=>h('span',t))),
     h('.bl-audience-experiment',h('div',h('small','YOUR FIRST EXPERIMENT'),h('strong',a.lab),h('span',a.mode)),h('ol',...a.steps.map(s=>h('li',s)))),
     h('.bl-audience-action',h('button.bl-button.bl-primary',{onClick:()=>launch(a.make()),disabled:busy},a.action,h('span',{'aria-hidden':'true'},' →')),h('span','Complete wiring included')));
   })),
  h('p.bl-audience-scope','Built around supported component models. Open a part’s ⓘ for its ratings, wiring, and simulation limits.'));
}

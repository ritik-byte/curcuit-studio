import h from 'solid-js/h';
import {createSignal,createEffect,onMount,onCleanup} from 'solid-js';
import {ultrasonicExample} from '../../../packages/project-schema/src/examples.ts';
import type {Project} from '../../../packages/project-schema/src/storage.ts';
import './platform-hero.css';

export function PlatformHero(props:{create:()=>void;explore:()=>void;launch:(project:Project)=>void;busy:()=>boolean}){
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const [stage,setStage]=createSignal(0),[paused,setPaused]=createSignal(false),[reduced,setReduced]=createSignal(media.matches),[visible,setVisible]=createSignal(false),[tabVisible,setTabVisible]=createSignal(!document.hidden);
 const running=()=>!paused()&&!reduced()&&visible()&&tabVisible();
 let host!:HTMLElement;
 createEffect(()=>{if(!running())return;const timer=setInterval(()=>setStage(s=>(s+1)%3),2800);onCleanup(()=>clearInterval(timer));});
 onMount(()=>{
  const observer=new IntersectionObserver(entries=>setVisible(entries[0].isIntersecting),{threshold:.15});observer.observe(host);
  const visibility=()=>setTabVisible(!document.hidden),preference=()=>setReduced(media.matches);
  document.addEventListener('visibilitychange',visibility);media.addEventListener('change',preference);
  onCleanup(()=>{observer.disconnect();document.removeEventListener('visibilitychange',visibility);media.removeEventListener('change',preference);});
 });
 return h('section.bl-platform-hero#bl-platform',{'aria-labelledby':'bl-platform-title',ref:(el:HTMLElement)=>host=el,'data-story-stage':stage,'data-story-running':running},
  h('div.bl-platform-copy',
   h('p.bl-platform-eyebrow',h('span',{'aria-hidden':'true'}),'BYTELAB · VIRTUAL ELECTRONICS LAB'),
   h('h1#bl-platform-title','Design circuits.',h('br'),h('span','Understand the results.')),
   h('p.bl-platform-description','ByteLab brings circuit design, Arduino programming and analog analysis into one workspace. Build your own circuit, test how it behaves, and learn from the measurements.'),
   h('div.bl-platform-actions',h('button.bl-button.bl-primary',{onClick:props.create,disabled:props.busy},'Start designing',h('span',{'aria-hidden':'true'},'→')),h('button.bl-platform-secondary',{onClick:props.explore},'Explore what you can build',h('span',{'aria-hidden':'true'},'↗'))),
   h('div.bl-hero-process',{'aria-label':'From circuit to results'},...['Design','Code','Measure'].map((label,i)=>h('button.bl-process-step',{'aria-label':'Show '+label.toLowerCase()+' step','aria-pressed':()=>stage()===i,onClick:()=>{setStage(i);setPaused(true);}},h('span','0'+(i+1)),label)),h('button.bl-process-pause',{'aria-label':()=>paused()?'Play landing animation':'Pause landing animation',disabled:reduced,onClick:()=>setPaused(p=>!p),title:()=>reduced()?'Animation follows your reduced-motion preference':paused()?'Play animation':'Pause animation'},()=>paused()?'▶':'Ⅱ')),
   h('div.bl-platform-audience',h('span','BEST FOR'),h('p','Students learning electronics. Educators teaching it. Makers and engineers exploring their next idea.'))
  ),
  h('div.bl-platform-preview',{'aria-label':'ByteLab circuit workspace preview'},
   h('div.bl-preview-chrome',h('span.bl-preview-window-dots',{'aria-hidden':'true'},h('i'),h('i'),h('i')),h('span','ByteLab / Distance sensor lab'),h('span.bl-preview-mode','ARDUINO UNO')),
   h('div.bl-preview-canvas',h('div.bl-preview-tools',h('span',{'data-active':()=>stage()===0},'Circuit'),h('span',{'data-active':()=>stage()===1},'Code'),h('span',{'data-active':()=>stage()===2},'Results')),h('div.bl-preview-circuit',h('img',{src:'lab-ultrasonic.webp',alt:'Actual ByteLab circuit canvas showing an Arduino Uno wired to an ultrasonic distance sensor.',width:1080,height:547,fetchpriority:'high'}),h('span.bl-sensor-pulse',{'aria-hidden':'true'}),h('span.bl-preview-story-caption',()=>['Connect the sensor to your board','Turn the echo pulse into a distance','Read the result. Change your design.'][stage()]))),
   h('div.bl-preview-insight',h('div.bl-preview-code',h('span.bl-preview-label','WRITE THE LOGIC'),h('code',h('span','distanceCm'), ' = duration / 58;',h('br'),'Serial.println(',h('span','distanceCm'),');')),h('div.bl-preview-result',h('span.bl-preview-label','ILLUSTRATIVE EXAMPLE'),h('strong','60.0 ',h('small.bl-reading-unit','cm')),h('small','3480 µs echo ÷ 58 = 60 cm'))),
   h('button.bl-preview-try',{'aria-label':'Open distance sensor example',onClick:()=>props.launch(ultrasonicExample()),disabled:props.busy},h('span','Try this working circuit'),h('span',{'aria-hidden':'true'},'↗'))
  )
 );
}

export function PlatformCapabilities(){
 return h('section.bl-platform-capabilities#bl-capabilities',{'aria-label':'What you can do with ByteLab'},...[
  ['01','Design your circuit','Find components, connect pins and configure physical values.'],
  ['02','Run Arduino code','Build and execute supported Uno, Nano and Mega sketches.'],
  ['03','Analyze the behavior','Explore DC, transient, AC and noise analysis with SPICE.'],
  ['04','Measure and share','Inspect readings and waveforms, then export your work.'],
 ].map(([number,title,description])=>h('article',h('span',{'aria-hidden':'true'},number),h('div',h('h2',title),h('p',description)))));
}

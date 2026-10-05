import h from 'solid-js/h';
import {createSignal,createEffect,onMount,onCleanup} from 'solid-js';
import {DcCircuit} from '../../../packages/simulation-dc/src/circuit.ts';
import {dcMotorExample} from '../../../packages/project-schema/src/dc-examples.ts';

/** Isolated landing preview using the same nominal motor model as the workspace. */
export function MotorDemo(art:HTMLElement){
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const [powered,setPowered]=createSignal(true),[paused,setPaused]=createSignal(media.matches);
 const [visible,setVisible]=createSignal(false),[tabVisible,setTabVisible]=createSignal(!document.hidden);
 const [rpm,setRpm]=createSignal(0),[current,setCurrent]=createSignal(500);
 const circuit=new DcCircuit(dcMotorExample());circuit.contact('switch',true);
 let host!:HTMLDivElement,frame=0,last=0,elapsed=0,angle=0;
 const rotor=art.querySelector('.bl-demo-rotor')!,arm=art.querySelector('.bl-demo-switch-arm')!;
 const running=()=>!paused()&&visible()&&tabVisible();
 function draw(time:number){
  const dt=last?Math.min((time-last)/1000,0.05):0;last=time;
  let remaining=dt,reading=circuit.step(0)[0];
  while(remaining>0){const step=Math.min(0.001,remaining);reading=circuit.step(step)[0];remaining-=step;}
  // Display rotation is deliberately slowed to keep the blades legible.
  angle=(angle+Math.min(720,Math.abs(reading.rpm??0)*0.24)*dt)%360;
  rotor.setAttribute('transform',`rotate(${angle} 422 202)`);
  elapsed+=dt;
  if(elapsed>=0.1){setRpm(Math.round(reading.rpm??0));setCurrent(Math.round(Math.abs(reading.currentMa)));elapsed=0;}
  frame=requestAnimationFrame(draw);
 }
 createEffect(()=>{
  const on=powered();circuit.contact('switch',on);
  arm.setAttribute('d',on?'M235 75H291':'m235 75 46-27');
  art.setAttribute('aria-label',`9 volt battery connected to a DC motor. Switch ${on?'closed; motor powered':'open; motor coasting to a stop'}.`);
  setCurrent(Math.round(Math.abs(circuit.step(0)[0].currentMa)));
 });
 createEffect(()=>{cancelAnimationFrame(frame);last=0;if(running())frame=requestAnimationFrame(draw);});
 onMount(()=>{
  const observer=new IntersectionObserver(entries=>setVisible(entries[0].isIntersecting),{threshold:0});observer.observe(host);
  const visibility=()=>setTabVisible(!document.hidden),preference=()=>{if(media.matches)setPaused(true);};
  document.addEventListener('visibilitychange',visibility);media.addEventListener('change',preference);
  onCleanup(()=>{observer.disconnect();document.removeEventListener('visibilitychange',visibility);media.removeEventListener('change',preference);});
 });
 onCleanup(()=>cancelAnimationFrame(frame));
 return h('.bl-demo',{ref:(el:HTMLDivElement)=>host=el,'data-powered':powered,'data-running':running},
  h('.bl-demo-diagram',art,h('button.bl-demo-switch',{'aria-label':'Toggle circuit demo switch','aria-pressed':powered,title:'Click to open or close the circuit',onClick:()=>setPowered(v=>!v)},h('span.sr-only','Toggle switch'))),
  h('.bl-demo-dashboard',
   h('.bl-demo-readings',{'aria-label':'Live demo readings'},
    h('div',h('span','SUPPLY'),h('strong','9',h('small',' V'))),
    h('div',h('span','MOTOR SPEED'),h('strong',{'data-demo':'rpm'},rpm,h('small',' RPM'))),
    h('div',h('span','CURRENT'),h('strong',{'data-demo':'current'},current,h('small',' mA')))),
   h('.bl-demo-controls',h('button.bl-demo-power',{'aria-label':'Motor demo power','aria-pressed':powered,onClick:()=>setPowered(v=>!v)},h('i',{'aria-hidden':'true'}),()=>powered()?'Switch ON':'Switch OFF'),
    h('span.bl-demo-state',()=>paused()?'Demo paused':powered()?'Circuit closed':rpm()>1?'Motor coasting':'Circuit open'),
    h('button.bl-demo-pause',{'aria-label':()=>paused()?'Play circuit demo':'Pause circuit demo',onClick:()=>setPaused(v=>!v)},()=>paused()?'▶ Play':'Ⅱ Pause')),
   h('p.bl-demo-note','Try the switch. Watch the motor accelerate and coast.')));
}

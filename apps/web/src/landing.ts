import h from 'solid-js/h';
import {createSignal,onCleanup} from 'solid-js';
import {logo,wordmark} from './brand.ts';
import {Audiences} from './audiences.ts';
import {PlatformHero,PlatformCapabilities} from './platform-hero.ts';
import {ProjectShowcase} from './project-showcase.ts';
import {homeWorkflows,type HomeWorkflow,type HomeBoard} from './home-workflows.ts';
import {labs} from './home-labs.ts';
import {analogExample,analogExamples} from '../../../packages/project-schema/src/analog-examples.ts';
import {boardFor} from '../../../packages/project-schema/src/boards.ts';
import type {Project} from '../../../packages/project-schema/src/storage.ts';
import './home-dashboard.css';

type Props={launch:(p:Project)=>void;startAnalog:()=>void;startCircuit:(board?:HomeBoard)=>void;resume:()=>void;recent:()=>Project[];current:()=>Project;message:()=>string;busy:()=>boolean;deleteSaved:(id:string)=>boolean;exportSaved:(p:Project)=>void};
const analogDescriptions:Record<string,string>={rc:'Charging, time constants and AC filtering.',rlc:'Ringing, resonance and damping.',transistor:'Bias and small-signal amplification.',opamp:'Feedback and frequency response.',motor:'MOSFET switching and flyback.',battery:'Load current, voltage and state of charge.',noise:'Sensor noise and RC filtering.'};

export function Landing(props:Props){
 let initial:HomeWorkflow='arduino';try{const saved=sessionStorage.getItem('bytelab.home.workflow');if(homeWorkflows.some(w=>w.id===saved))initial=saved as HomeWorkflow;}catch{}
 const [active,setActive]=createSignal<HomeWorkflow>(initial),[page,setPage]=createSignal(0),[query,setQuery]=createSignal('');
 const [board,setBoard]=createSignal<HomeBoard>('uno'),[layoutBoard,setLayoutBoard]=createSignal<HomeBoard>('esp32');
 const [guide,setGuide]=createSignal<'design'|'audiences'|'projects'|'examples'>(),[step,setStep]=createSignal(0),[libraryQuery,setLibraryQuery]=createSignal('');
 const [deleting,setDeleting]=createSignal<string>(),[projectStatus,setProjectStatus]=createSignal('');
 function manageProjects(){setDeleting(undefined);setProjectStatus('');setGuide('projects');}
 const libraryEntries=[...labs.map(l=>({id:l.id,name:l.name,description:l.description,tag:l.category,make:l.make})),...analogExamples.map(e=>({id:'analog-'+e.id,name:e.name.replace('SPICE: ',''),description:analogDescriptions[e.id],tag:'Analog analysis',make:()=>analogExample(e.id)}))];
 const libraryMatches=()=>libraryEntries.filter(e=>(e.name+' '+e.description+' '+e.tag).toLowerCase().includes(libraryQuery().trim().toLowerCase()));
 function openLibrary(){setLibraryQuery('');setGuide('examples');}
 const media=matchMedia('(max-width: 640px)'),[mobile,setMobile]=createSignal(media.matches);
 const resize=()=>{setMobile(media.matches);setPage(0);};media.addEventListener('change',resize);onCleanup(()=>media.removeEventListener('change',resize));
 const flow=()=>homeWorkflows.find(w=>w.id===active())!;
 const pageSize=()=>mobile()?2:3;
 const entries=()=>{
  if(active()==='analog')return analogExamples.map(e=>({id:e.id,name:e.name.replace('SPICE: ',''),description:analogDescriptions[e.id],image:'',tag:'Analog · no code',make:()=>analogExample(e.id)}));
  if(active()==='layout')return[];
  const selected=labs.filter(l=>active()==='arduino'?l.category.startsWith('Arduino'):l.category==='No code');
  if(active()==='arduino'){const order=['blink','ultrasonic','lcd','temperature','dht22','mq2','mega'];const rank=(id:string)=>order.includes(id)?order.indexOf(id):99;selected.sort((a,b)=>rank(a.id)-rank(b.id));}
  return selected.map(l=>({id:l.id,name:l.name,description:l.description,image:'lab-'+l.id+'.webp',tag:l.category,make:l.make}));
 };
 const matches=()=>entries().filter(e=>(e.name+' '+e.description).toLowerCase().includes(query().trim().toLowerCase()));
 const pages=()=>Math.max(1,Math.ceil(matches().length/pageSize()));
 const visible=()=>matches().slice(page()*pageSize(),(page()+1)*pageSize());
 function choose(id:HomeWorkflow){setActive(id);setPage(0);setQuery('');setStep(0);try{sessionStorage.setItem('bytelab.home.workflow',id);}catch{}}
 function keyboard(event:KeyboardEvent,index:number){
  const next=event.key==='ArrowRight'?(index+1)%homeWorkflows.length:event.key==='ArrowLeft'?(index+homeWorkflows.length-1)%homeWorkflows.length:event.key==='Home'?0:event.key==='End'?homeWorkflows.length-1:undefined;
  if(next===undefined)return;event.preventDefault();choose(homeWorkflows[next].id);document.getElementById('bl-flow-tab-'+homeWorkflows[next].id)?.focus();
 }
 function start(){if(active()==='analog')props.startAnalog();else props.startCircuit(active()==='arduino'?board():active()==='layout'?layoutBoard():undefined);}
 function openGuide(){setStep(0);setGuide('design');}
 const shortBoards:Record<string,string>={uno:'Uno',nano:'Nano',mega:'Mega',esp32:'ESP32',pico:'Pico','stm32-l031':'STM32'};
 const boardSelect=(layout=false)=>h('label.bl-board-choice','Board',h('select',{'aria-label':layout?'Layout board':'Arduino board',value:layout?layoutBoard:board,onChange:(e:Event)=>(layout?setLayoutBoard:setBoard)((e.target as HTMLSelectElement).value as HomeBoard)},...(layout?[['esp32','ESP32'],['pico','Raspberry Pi Pico'],['stm32-l031','STM32 Nucleo L031']]:[['uno','Arduino Uno'],['nano','Arduino Nano'],['mega','Arduino Mega']]).map(([value,label])=>h('option',{value,selected:()=>(layout?layoutBoard():board())===value},()=>mobile()?shortBoards[value]:label))));
 return h('div.bl-home.bl-home-compact',{'aria-label':'ByteLab home'},
  h('a.bl-skip',{href:'#bl-flow-tabs'},'Skip to circuit workflows'),
  h('nav.bl-nav',{'aria-label':'Home navigation'},h('a.bl-wordmark',{href:'#home','aria-label':'ByteLab home'},logo(),wordmark()),h('span.bl-home-product','Virtual electronics lab'),h('div.bl-compact-nav',h('button',{onClick:openGuide},'Design guide'),h('button',{'aria-label':'My projects',onClick:()=>setGuide('projects')},'Projects'),h('button.bl-button.bl-nav-open',{onClick:props.resume,disabled:props.busy},'Open workspace ↗'))),
  ()=>props.message()?h('div.bl-alert',{role:'alert'},h('span',props.message()),h('button.bl-manage-projects',{onClick:manageProjects},'Manage saved projects')):null,
  h('main.bl-home-dashboard',
   PlatformHero({create:()=>props.startCircuit(),explore:()=>document.getElementById('bl-build')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'}),launch:props.launch,busy:props.busy}),
   PlatformCapabilities(),
   ProjectShowcase({launch:props.launch,busy:props.busy,library:openLibrary}),
   h('div.bl-build-heading#bl-build',h('h2','Choose how you want to build'),h('p','Start from scratch or make an example your own.')),
   h('div.bl-flow-tabs#bl-flow-tabs',{role:'tablist','aria-label':'Circuit workflow'},...homeWorkflows.map((w,i)=>h('button',{role:'tab',id:'bl-flow-tab-'+w.id,'aria-selected':()=>active()===w.id,'aria-controls':'bl-flow-panel',tabIndex:()=>active()===w.id?0:-1,onClick:()=>choose(w.id),onKeyDown:(e:KeyboardEvent)=>keyboard(e,i)},w.label))),
   h('section#bl-flow-panel.bl-flow-panel',{role:'tabpanel','aria-labelledby':()=>'bl-flow-tab-'+active(),tabIndex:0,'data-home-workflow':active},
    h('div.bl-flow-top',h('article.bl-flow-card',h('p.bl-flow-kicker',()=>active()==='layout'?'LAYOUT WORKSPACE':active()==='analog'?'CIRCUIT ANALYZER':active()==='dc'?'INTERACTIVE CIRCUIT':'FIRMWARE WORKSPACE'),h('h2',()=>flow().title),h('p',()=>flow().description),h('div.bl-flow-tags',()=>flow().tags.map(tag=>h('span',tag))),h('div.bl-flow-actions',()=>active()==='arduino'?boardSelect():active()==='layout'?boardSelect(true):null,h('button.bl-button.bl-primary',{'aria-label':()=>flow().action,onClick:start,disabled:props.busy},()=>mobile()?(active()==='layout'?'Create layout':'Create circuit'):flow().action),h('button.bl-guide-link',{onClick:openGuide},'How to build your own →'))),
     h('aside.bl-quick-guide',h('span.bl-help-icon',{'aria-hidden':'true'},'?'),h('h3','From blank canvas to results'),h('p','Find the parts, connect your circuit and choose the right way to test it.'),h('ol',h('li','Choose parts in Components'),h('li','Wire pins and set Properties'),h('li',()=>active()==='arduino'?'Build sketch → Run':active()==='analog'?'Choose analysis → Solve':active()==='dc'?'Run → interact → measure':'Review layout → export')),h('button',{onClick:openGuide},'Open step-by-step guide ↗'))),
    h('p.bl-flow-note',()=>flow().note),
    ()=>active()!=='layout'?h('section.bl-compact-examples',{'aria-label':'Example circuits'},h('div.bl-examples-head',h('h2',()=>mobile()?'Examples':'Explore an example'),h('label',h('span.sr-only','Search example circuits'),h('input',{type:'search',placeholder:'Search examples…','aria-label':'Search example circuits',value:query,onInput:(e:Event)=>{setQuery((e.target as HTMLInputElement).value);setPage(0);}}))),
     h('div.bl-compact-labs',()=>visible().map(e=>h('article',{'data-home-example':e.id},e.image?h('img',{src:e.image,alt:'',loading:'lazy',width:130,height:90}):h('div.bl-example-mark',{'aria-hidden':'true'},e.id==='rc'?'RC':e.id==='rlc'?'RLC':e.id==='opamp'?'OP':e.id==='transistor'?'BJT':e.id==='battery'?'SOC':e.id==='noise'?'σ':'M'),h('div',h('small',e.tag),h('h3',e.name.charAt(0).toUpperCase()+e.name.slice(1)),h('p',e.description),h('button',{'aria-label':'Open example: '+e.name,onClick:()=>props.launch(e.make()),disabled:props.busy},'Open circuit ↗'))))),
     ()=>matches().length===0?h('p.bl-no-examples',{role:'status'},'No matching examples. Try another name or clear the search.'):null,
     h('div.bl-example-paging',h('span',{'aria-live':'polite'},()=>matches().length?`${page()*pageSize()+1}–${Math.min((page()+1)*pageSize(),matches().length)} of ${matches().length} examples`:'0 examples'),h('div',h('button',{'aria-label':'Previous examples',disabled:()=>page()===0,onClick:()=>setPage(v=>v-1)},'←'),h('span',()=>`${page()+1} / ${pages()}`),h('button',{'aria-label':'Next examples',disabled:()=>page()>=pages()-1,onClick:()=>setPage(v=>v+1)},'→')))):
     h('div.bl-layout-summary',h('h3','A workspace for your schematic and PCB'),h('p','Place components, connect nets and inspect pinouts. Switch to PCB for footprint placement and routing, then export your project for review.'),h('button',{onClick:openGuide},'See the layout workflow →'))
   ),
   h('footer.bl-compact-footer',h('span','Autosaved locally · Export JSON for backup'),h('button',{onClick:()=>setGuide('audiences')},'For students, educators, makers & engineers ↗'))
  ),
  ()=>guide()?h('dialog.bl-design-dialog',{'aria-labelledby':'bl-design-title',ref:(el:HTMLDialogElement)=>queueMicrotask(()=>{if(el.isConnected)el.showModal();}),onCancel:()=>setGuide(undefined),onClose:()=>setGuide(undefined)},
   h('header',h('div',h('p.bl-eyebrow',()=>guide()==='design'?flow().label:'YOUR WORKSPACE'),h('h2#bl-design-title',()=>guide()==='design'?'Build your own circuit':guide()==='projects'?'Your local projects':guide()==='examples'?'All example projects':'Find your starting point')),h('button',{'aria-label':'Close design guide',onClick:()=>setGuide(undefined)},'Close ✕')),
   ()=>guide()==='design'?h('div',h('div.bl-design-steps',{'aria-label':'Design guide steps'},()=>flow().steps.map((s,i)=>h('button',{'aria-current':()=>step()===i?'step':undefined,onClick:()=>setStep(i),'aria-label':`Step ${i+1}: ${s.title}`},h('span',i+1),h('small',s.title)))),h('article.bl-design-step-content',{'aria-live':'polite'},h('p.bl-step-number',()=>`STEP ${step()+1} OF ${flow().steps.length}`),h('h3',()=>flow().steps[step()].title),h('p',()=>flow().steps[step()].text),()=>flow().steps[step()].items?h('ul',...flow().steps[step()].items!.map(item=>h('li',item))):null,()=>flow().steps[step()].code?h('pre',h('code',flow().steps[step()].code)):null),h('footer',h('button',{disabled:()=>step()===0,onClick:()=>setStep(v=>v-1)},'Back'),h('span',()=>`${step()+1} / ${flow().steps.length}`),()=>step()<flow().steps.length-1?h('button.bl-button.bl-primary',{onClick:()=>setStep(v=>v+1)},'Next step →'):h('button.bl-button.bl-primary',{disabled:props.busy,onClick:()=>{setGuide(undefined);start();}},'Start my circuit →'))):
    guide()==='audiences'?Audiences(props.launch,props.busy):
    guide()==='examples'?h('div',h('div.bl-library-tools',h('label',h('span.sr-only','Search all projects'),h('input',{type:'search',placeholder:'Search Arduino, sensors, motors, analog...', 'aria-label':'Search all projects',value:libraryQuery,onInput:(e:Event)=>setLibraryQuery((e.target as HTMLInputElement).value)}))),h('div.bl-project-library',()=>libraryMatches().map(e=>h('article',{'data-library-example':e.id},h('small',e.tag),h('h3',e.name),h('p',e.description),h('button',{'aria-label':'Open library project: '+e.name,disabled:props.busy,onClick:()=>props.launch(e.make())},'Open project')))),()=>libraryMatches().length===0?h('p.bl-library-tools',{role:'status'},'No matching projects. Try a component name or clear the search.'):null):
    h('div.bl-saved-projects',h('p.bl-project-storage-note',()=>`${props.recent().length} of 20 saved projects in this browser. Export a JSON backup before deleting anything you want to keep.`),h('p.bl-project-status',{role:'status'},projectStatus),()=>props.recent().length?props.recent().slice().reverse().map(p=>h('article.bl-saved-project',{'data-saved-project':p.id},h('div',h('strong',p.title),h('span',boardFor(p).name+' · '+p.components.length+' parts')),h('div.bl-saved-actions',h('button',{disabled:props.busy,onClick:()=>props.launch(p),'aria-label':'Open saved project: '+p.title},'Open'),h('button',{onClick:()=>props.exportSaved(p),'aria-label':'Export saved project: '+p.title},'Export JSON'),h('button.bl-delete-project',{disabled:props.busy,onClick:()=>setDeleting(p.id),'aria-label':'Delete saved project: '+p.title},'Delete')),()=>deleting()===p.id?h('div.bl-delete-confirm',h('p','Delete this saved copy? This cannot be undone. Export JSON first if you need a backup.'),h('button',{disabled:props.busy,onClick:()=>{if(props.deleteSaved(p.id)){setDeleting(undefined);setProjectStatus('Deleted saved copy: '+p.title+'. Space is available for another project.');}},'aria-label':'Confirm delete saved project: '+p.title},'Delete saved copy'),h('button',{onClick:()=>setDeleting(undefined)},'Cancel')):null)):h('p','No saved projects yet. Create a circuit and it will appear here.'))
  ):null
 );
}

import h from 'solid-js/h';
import {createSignal} from 'solid-js';
import {logo,wordmark} from './brand.ts';
import {MotorDemo} from './motor-demo.ts';
import {Audiences} from './audiences.ts';
import {newProject,newBoardProject,type Project} from '../../../packages/project-schema/src/storage.ts';
import {boardFor} from '../../../packages/project-schema/src/boards.ts';
import {dcMotorExample,dcLedExample,dcPowerExample} from '../../../packages/project-schema/src/dc-examples.ts';
import {alternatingLedsExample} from '../../../packages/project-schema/src/examples.ts';
import {displayExample,megaDashboardExample} from '../../../packages/project-schema/src/display-examples.ts';
import {temperatureExample} from '../../../packages/project-schema/src/temperature-examples.ts';

type Props={launch:(p:Project)=>void;resume:()=>void;recent:()=>Project[];current:()=>Project;message:()=>string;busy:()=>boolean};
const labs=[
 {id:'power',category:'No code',kind:'motor',name:'See what happens under load',description:'Measure battery voltage sag, motor current and mechanical load. Change the settings and compare.',parts:'3 parts · configurable models',next:'Run → open Instruments',make:dcPowerExample},
 {id:'motor',category:'No code',kind:'motor',name:'Make your first motor turn',description:'A 9V battery, a switch, and a DC motor. Close the circuit and watch it accelerate.',parts:'3 parts',next:'Run → click the switch',make:dcMotorExample},
 {id:'led',category:'No code',kind:'led',name:'Light at the push of a button',description:'Explore a complete LED circuit with a current-limiting resistor and a momentary button.',parts:'4 parts',next:'Run → hold the button',make:dcLedExample},
 {id:'blink',category:'Arduino Uno',kind:'blink',name:'Two LEDs, one rhythm',description:'Start with a wired circuit and a sketch that alternates two LEDs. Make the timing your own.',parts:'C++ sketch included',next:'Build sketch → Run',make:alternatingLedsExample},
 {id:'lcd',category:'Arduino Uno',kind:'lcd',name:'Build a live LCD dashboard',description:'Display readings on a 16 × 2 screen using the installed LiquidCrystal library.',parts:'LiquidCrystal included',next:'Build sketch → Run',make:()=>displayExample()},
 {id:'temperature',category:'Arduino Uno',kind:'temperature',name:'Measure a changing world',description:'Compare LM35, TMP36 and NTC readings. Adjust temperature and inspect the serial output.',parts:'3 sensor models',next:'Build sketch → Run',make:temperatureExample},
 {id:'mega',category:'Arduino Mega',kind:'mega',name:'Give your project more room',description:'Explore a Mega 2560 dashboard with a character display and multiple analog inputs.',parts:'C++ sketch included',next:'Build sketch → Run',make:megaDashboardExample},
];
function circuitArt():HTMLElement{
 const el=document.createElement('div');el.className='bl-circuit-art';el.setAttribute('role','img');el.setAttribute('aria-label','Wired example: a 9 volt battery connected through an open switch to a DC motor, with a return wire.');
 el.innerHTML=`<svg viewBox="0 0 560 345" xmlns="http://www.w3.org/2000/svg" fill="none">
 <defs><pattern id="bl-dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#31584a"/></pattern></defs>
 <path fill="#163e34" d="M0 0h560v345H0z"/><path fill="url(#bl-dots)" d="M0 0h560v345H0z"/>
 <g stroke-linecap="round" stroke-linejoin="round"><path d="M120 130V75h111m61 0h130v93" stroke="#acd6b5" stroke-width="4"/><path d="M422 236v51H160V130" stroke="#9ab6ad" stroke-width="4"/><path class="bl-demo-switch-arm" d="m235 75 46-27" stroke="#f4f8ec" stroke-width="4"/>
 <path class="bl-demo-current" d="M120 130V75H235M291 75H422V164M422 240v47H160V130" stroke="#d8eee0" stroke-width="3" stroke-dasharray="3 17"/>
 <circle cx="235" cy="75" r="5" fill="#163e34" stroke="#acd6b5" stroke-width="3"/><circle cx="291" cy="75" r="5" fill="#163e34" stroke="#acd6b5" stroke-width="3"/>
 <rect x="105" y="126" width="70" height="113" rx="8" fill="#dee5d9" stroke="#f4f8ec"/><path d="M105 172h70v59a8 8 0 0 1-8 8h-54a8 8 0 0 1-8-8Z" fill="#bfcdbb"/>
 <path d="M114 126v-9h12v9m28 0v-9h12v9" stroke="#e6eee3" stroke-width="3"/><path d="M116 146h10m-5-5v10m27-5h10" stroke="#163e34" stroke-width="2"/>
 <circle cx="422" cy="202" r="38" fill="#cedbd1" stroke="#f4f8ec" stroke-width="2"/><circle cx="422" cy="202" r="29" fill="#36574d"/><path class="bl-demo-rotor" d="m422 202-6-24q16-2 17 10Zm0 0 24 7q-8 15-16 8Zm0 0-18 17q-9-13 3-17Z" fill="#dcf4e6"/><circle cx="422" cy="202" r="5" fill="#acd6b5"/>
 <circle cx="120" cy="130" r="4" fill="#163e34" stroke="#acd6b5" stroke-width="2"/><circle cx="160" cy="130" r="4" fill="#163e34" stroke="#9ab6ad" stroke-width="2"/>
 </g><g font-family="'Segoe UI',sans-serif" font-size="12" fill="#d9e7dd"><text x="125" y="205" fill="#163e34" font-size="19" font-weight="600">9V</text><text x="102" y="262">BATTERY</text><text x="234" y="112">SWITCH</text><text x="390" y="149">DC MOTOR</text><text x="28" y="321" fill="#b2cabb">BATTERY → SWITCH → MOTOR → RETURN</text></g></svg>`;
 return el;
}
function labArt(kind:string){
 if(kind==='motor')return h('.bl-mini-motor',h('span.bl-rotor','✣'),h('span.bl-mini-label','9V → SWITCH → MOTOR'));
 if(kind==='led'||kind==='blink')return h('.bl-mini-leds',h('i.bl-diode.red'),kind==='blink'?h('i.bl-diode.green'):h('span.bl-resistor'),h('span.bl-mini-label',kind==='blink'?'HIGH / LOW':'470 Ω · CURRENT LIMITED'));
 if(kind==='lcd'||kind==='mega')return h('.bl-mini-lcd',h('span','ByteLab'),h('span',kind==='mega'?'MEGA 2560 READY':'Sensor: 512'),h('i'));
 return h('.bl-mini-sensors',...['LM35','TMP36','NTC'].map(t=>h('span',h('i'),t)));
}
export function Landing(props:Props){
 const [filter,setFilter]=createSignal('All labs');
 const open=(make:()=>Project)=>()=>props.launch(make());
 const jump=(id:string)=>()=>document.getElementById(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
 return h('div.bl-home',{'aria-label':'ByteLab home'},
  h('a.bl-skip',{href:'#bl-start',onClick:(e:MouseEvent)=>{e.preventDefault();document.getElementById('bl-start')?.focus();}},'Skip to project starters'),
  h('nav.bl-nav',{'aria-label':'Home navigation'},h('a.bl-wordmark',{href:'#home','aria-label':'ByteLab home'},logo(),wordmark()),
   h('.bl-nav-links',h('button',{onClick:jump('bl-audiences')},'Who it’s for'),h('button',{onClick:jump('bl-labs')},'Example labs'),h('button',{onClick:jump('bl-guide')},'Getting started')),
   h('button.bl-button.bl-nav-open',{onClick:props.resume,disabled:props.busy},'Open workspace',h('span',{'aria-hidden':'true'},' ↗'))),
  ()=>props.message()?h('.bl-alert',{role:'alert'},props.message()):null,
  h('.bl-content',
   h('section.bl-hero',{'aria-labelledby':'bl-title'},
    h('.bl-hero-copy',h('p.bl-eyebrow','THE VIRTUAL ENGINEERING LAB'),h('h1#bl-title','Design.',h('br'),'Code. ',h('span','Test.')),
     h('p.bl-hero-line','Turn your ideas into working hardware—before you ever touch a wire.'),
     h('p.bl-hero-description','Design circuits, write firmware, and test your ideas in one interactive workspace. A place to experiment, understand, and build.'),
     h('.bl-hero-actions',h('button.bl-button.bl-primary',{onClick:open(()=>newProject('blank')),disabled:props.busy},'Create a blank circuit',h('span',{'aria-hidden':'true'},' →')),h('button.bl-text-button',{onClick:jump('bl-labs')},'Explore example labs ↓')),
     h('p.bl-small-note','Start with a circuit. Add code when you need it.'),h('button.bl-audience-link',{onClick:jump('bl-audiences')},'For students, educators, makers & engineers →')),
    h('.bl-hero-visual',h('.bl-preview-title',h('span',h('i.bl-live-dot'),'LIVE CIRCUIT DEMO'),h('span','01 / FIRST PRINCIPLES')),
     MotorDemo(circuitArt()),h('.bl-preview-footer',h('div',h('strong','A little power. A little motion.'),h('span','Open the full circuit to make it yours.')),h('button.bl-preview-open',{onClick:open(dcMotorExample),disabled:props.busy,'aria-label':'Open motor example'},'Open lab ↗')),
     h('.bl-preview-caption',h('span','Nominal motor model · motion slowed for clarity'),h('span','NO CODE')))),
   h('section.bl-start#bl-start',{'aria-labelledby':'bl-start-title',tabIndex:-1},
    h('.bl-section-heading',h('div',h('p.bl-eyebrow','YOUR NEXT IDEA STARTS HERE'),h('h2#bl-start-title','Choose your starting point.')),h('p','An empty canvas or a board on the bench. You decide.')),
    h('.bl-starters',
     h('button.bl-starter',{onClick:open(()=>newProject('blank')),disabled:props.busy},h('span.bl-starter-symbol','＋'),h('strong','Blank circuit'),h('span','No board. No code. Just your idea.'),h('span.bl-starter-link','Create circuit →')),
     ...(['uno','nano','mega']as const).map((b,i)=>h('button.bl-starter',{onClick:open(()=>b==='mega'?newBoardProject(b):newProject(b)),disabled:props.busy},h('span.bl-board-symbol',h('i'),h('i'),h('i')),h('strong','Arduino '+['Uno','Nano','Mega'][i]),h('span',['The familiar place to start.','A compact board for your next build.','More pins for bigger experiments.'][i]),h('span.bl-starter-link','Start with board →')))),
    h('.bl-layout-row',h('span','Planning with another board?'),...(['esp32','pico','stm32-l031']as const).map((b,i)=>h('button',{onClick:open(()=>b==='esp32'?newProject(b):newBoardProject(b)),disabled:props.busy},['ESP32','Raspberry Pi Pico','STM32'][i],h('span','Layout only ↗'))),h('small','Placement and wiring available; firmware execution is not supported for these boards yet.'))),
   Audiences(props.launch,props.busy),
   ()=>props.recent().length?h('section.bl-recent',{'aria-label':'Your local projects'},h('.bl-section-heading',h('h2','Back to your work'),h('p','Saved in this browser')),
    h('.bl-recent-list',...props.recent().slice(-3).reverse().map(p=>h('button',{onClick:()=>props.launch(p),disabled:props.busy},h('span',h('strong',p.title),h('small',boardFor(p).name+' · '+p.components.length+' parts')),h('span',{'aria-hidden':'true'},'↗'))))):null,
   h('section.bl-labs#bl-labs',{'aria-labelledby':'bl-labs-title'},h('.bl-section-heading',h('div',h('p.bl-eyebrow','BUILT TO BE TAKEN APART'),h('h2#bl-labs-title','Open a lab. Make it yours.')),h('p','Complete wiring. Editable parts. A useful first experiment.')),
    h('.bl-filters',{'aria-label':'Filter example labs'},...['All labs','No code','Arduino'].map(f=>h('button',{'aria-pressed':()=>filter()===f,onClick:()=>setFilter(f)},f))),
    h('.bl-lab-grid',()=>labs.filter(l=>filter()==='All labs'||l.category.startsWith(filter())).map(l=>h('article.bl-lab-card',
     h('div',{class:'bl-lab-art bl-art-'+l.kind,'aria-hidden':'true'},labArt(l.kind)),h('.bl-lab-body',h('span.bl-lab-category',l.category),h('h3',l.name),h('p',l.description),h('small',l.parts),h('.bl-lab-next',h('span',l.next),h('button',{'aria-label':'Open '+l.name,onClick:open(l.make),disabled:props.busy},'Open lab ↗'))))))),
   h('section.bl-workflow',{'aria-labelledby':'bl-flow-title'},h('.bl-section-heading',h('div',h('p.bl-eyebrow','FROM AN IDEA TO AN EXPERIMENT'),h('h2#bl-flow-title','One workspace. A clear path.'))),
    h('.bl-steps',...[
     ['01','Design the circuit','Add parts from the library. Click a pin, then its destination to connect a wire. Open the part’s ⓘ for ratings and wiring guidance.'],
     ['02','Code when it counts','Use the C++ editor for Arduino projects, then select Build sketch. Battery-powered DC circuits run without a program.'],
     ['03','Test and understand','Press Run. Toggle switches, adjust sensors, and inspect readings. Pause to inspect state; stop before editing the circuit.'],
    ].map(([n,t,d])=>h('div.bl-step',h('span',n),h('h3',t),h('p',d))))),
   h('section.bl-guide#bl-guide',{'aria-labelledby':'bl-guide-title'},
    h('.bl-guide-intro',h('p.bl-eyebrow','A LITTLE GUIDANCE GOES A LONG WAY'),h('h2#bl-guide-title','Keep building.'),h('p','The details you need, when you need them. Every component has an information panel; build errors link back to your sketch.'),h('.bl-shortcuts',h('h3','A few useful shortcuts'),...[
     ['V','Select'],['W','Wire'],['H','Pan'],['F','Fit circuit'],['R','Rotate'],['Esc','Cancel wiring'],['Ctrl / ⌘ + S','Save'],['Ctrl / ⌘ + Enter','Build sketch'],
    ].map(([k,d])=>h('div',h('kbd',k),h('span',d))),h('small','Canvas shortcuts work when you are not typing in an editor or input. More in Help → Shortcuts & model limits.'))),
    h('.bl-faq',...[
     ['How do I run a circuit without code?','Create a blank circuit and add a 9V battery, DC motor, and switch. Wire battery + to switch 1, switch 2 to motor +, and motor − to battery −. Press Run, then click the switch. Or open the motor lab above for complete wiring. The motor model includes acceleration and coasting.'],
     ['How do I connect wires and move around?','Click the center of a component pin to start a wire, then click a destination pin to finish. Click empty space while wiring to add a bend; Escape cancels. Use Select (V) to drag parts, Pan (H) to move the view, and the wheel to zoom. Fit (F) brings your circuit into view.'],
     ['Why is my project not running?','Needs build means the Arduino sketch must be compiled first. Build failed: open Output and select a diagnostic to find its source line. Simulation failed: select the status or warning icon for a connection or model error and the suggested fix. A blank DC circuit needs one 9V battery and a complete load circuit. Layout-only boards cannot execute firmware.'],
     ['Which simulation features are available?','Arduino Uno, Nano, and Mega execute AVR firmware with the supported GPIO, sensor, display, and actuator models. No-code DC projects support one ideal 9V source, motors, resistors, LEDs, buzzers, contacts, and breadboard connections. Parts marked Layout only can be placed and wired but have no simulation model. Component information explains model limits. Runs are limited to 60 simulated seconds.'],
     ['Where is my work saved?','Projects autosave in this browser. Return through your local projects or Open workspace. Export project downloads a portable JSON backup with your circuit and source. Browser storage is not cloud sync; export before clearing it. Arduino sketches compile through ByteLab’s isolated build service.'],
    ].map(([q,a],i)=>h('details',{open:i===0},h('summary',q,h('span',{'aria-hidden':'true'},'+')),h('p',a))))),
   h('.bl-endnote',h('p',h('strong','Build smarter. Test earlier. Iterate faster.'),h('span','Your next prototype starts with an experiment.')),h('button.bl-button.bl-primary',{onClick:open(()=>newProject('blank')),disabled:props.busy},'Start building →')),
   h('footer.bl-footer',h('.bl-footer-brand',logo(),wordmark(),h('span.bl-tagline','Design. Code. Test.')),h('p','A virtual engineering lab for turning concepts into working prototypes.'),h('button',{onClick:jump('bl-guide')},'User guide ↑')))
 );
}

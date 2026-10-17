import {createSignal,createEffect,onCleanup} from 'solid-js';
import h from 'solid-js/h';
import type {Project} from '../../../packages/project-schema/src/storage.ts';
import {analogCircuit,analogSample,analogCsv,defaultAnalysis,type AnalogAnalysis,type AnalogCircuit,type AnalogResult} from '../../../packages/simulation-dc/src/analog.ts';
import './analog.css';

export function createAnalogPanel(options:{project:()=>Project;request:(body:unknown,signal:AbortSignal)=>Promise<AnalogResult>;sample:(snapshot:ReturnType<typeof analogSample>)=>void}){
 const [visible,setVisible]=createSignal(false),[busy,setBusy]=createSignal(false),[error,setError]=createSignal('');
 const [settings,setSettings]=createSignal<AnalogAnalysis>({...defaultAnalysis});
 const [result,setResult]=createSignal<AnalogResult>(),[circuit,setCircuit]=createSignal<AnalogCircuit>();
 const [vector,setVector]=createSignal(1),[cursor,setCursor]=createSignal(0),[display,setDisplay]=createSignal('magnitude');
 let chart:HTMLCanvasElement|undefined,controller:AbortController|undefined;
 const exportFile=(name:string,data:string,type='text/plain')=>{const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 const friendly=(name:string)=>{
  const c=circuit(),r=result();if(!c)return name;
  const id=Object.entries(r?.currents??{}).find(([,v])=>v===name)?.[0];if(id)return id+' current into terminal 1 (A)';
  if(name.startsWith('v(soc'))return 'State of charge '+name;
  if(name.startsWith('v(omega'))return 'Motor speed (rad/s) '+name;
  return c.labels[name]??name;
 };
 const ordinate=(r:AnalogResult,i:number,j:number)=>{
  const real=r.values[i][j],imag=r.imaginary?.[i]?.[j]??0;
  if(!r.imaginary)return real;
  if(display()==='phase')return Math.atan2(imag,real)*180/Math.PI;
  const magnitude=Math.hypot(real,imag);return display()==='db'?20*Math.log10(Math.max(magnitude,1e-300)):magnitude;
 };
 const xValue=(r:AnalogResult,i:number)=>['ac','noise'].includes(r.mode)?Math.log10(Math.max(r.values[i][0],1e-300)):r.values[i][0];
 function draw(){
  const r=result(),canvas=chart,j=vector(),selected=cursor();display();
  if(!r||!canvas||r.mode==='op')return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const W=canvas.width,H=canvas.height,L=90,R=25,T=25,B=48;
  ctx.fillStyle='#0b1821';ctx.fillRect(0,0,W,H);
  let ymin=Infinity,ymax=-Infinity;for(let i=0;i<r.values.length;i++){const y=ordinate(r,i,j);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);}
  const pad=Math.max((ymax-ymin)*.08,Math.abs(ymax)*.01,1e-12);ymin-=pad;ymax+=pad;
  const xmin=xValue(r,0),xmax=xValue(r,r.values.length-1),xd=Math.max(xmax-xmin,1e-30);
  const px=(i:number)=>L+(xValue(r,i)-xmin)/xd*(W-L-R),py=(i:number)=>H-B-(ordinate(r,i,j)-ymin)/(ymax-ymin)*(H-T-B);
  ctx.font='12px monospace';ctx.lineWidth=1;
  for(let k=0;k<=4;k++){
   const y=T+(H-T-B)*k/4,x=L+(W-L-R)*k/4;
   ctx.strokeStyle='#273b48';ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(W-R,y);ctx.moveTo(x,T);ctx.lineTo(x,H-B);ctx.stroke();
   ctx.fillStyle='#adc4d0';ctx.fillText((ymax-(ymax-ymin)*k/4).toExponential(2),4,y+4);
   const xv=xmin+xd*k/4,label=['ac','noise'].includes(r.mode)?Math.pow(10,xv).toExponential(2):xv.toExponential(2);ctx.fillText(label,x-25,H-B+23);
  }
  ctx.strokeStyle='#50e3b5';ctx.lineWidth=2;ctx.beginPath();
  const stride=Math.max(1,Math.ceil(r.values.length/2000));
  ctx.moveTo(px(0),py(0));
  // Keep both extrema in each bucket so decimation does not hide narrow spikes.
  for(let start=0;start<r.values.length;start+=stride){
   let lo=start,hi=start;for(let i=start+1;i<Math.min(start+stride,r.values.length);i++){if(ordinate(r,i,j)<ordinate(r,lo,j))lo=i;if(ordinate(r,i,j)>ordinate(r,hi,j))hi=i;}
   for(const i of lo<hi?[lo,hi]:[hi,lo])ctx.lineTo(px(i),py(i));
  }
  const last=r.values.length-1;ctx.lineTo(px(last),py(last));ctx.stroke();
  ctx.strokeStyle='#fbbf24';ctx.beginPath();ctx.moveTo(px(selected),T);ctx.lineTo(px(selected),H-B);ctx.stroke();
  ctx.fillStyle='#adc4d0';ctx.fillText(['ac','noise'].includes(r.mode)?'Frequency (Hz), logarithmic':'Time (s)',W/2-95,H-7);
 }
 createEffect(()=>{const r=result(),c=circuit(),i=cursor();if(r&&c)options.sample(analogSample(c,r,i));draw();});
 createEffect(()=>{settings();setResult(undefined);options.sample(undefined);});
 onCleanup(()=>controller?.abort());
 function close(){controller?.abort();setVisible(false);options.sample(undefined);}
 function ratingWarnings(){
  const r=result(),c=circuit();if(!r||!c||r.imaginary||r.mode==='noise')return[];
  const warnings:string[]=[];
  for(const part of c.project.components){
   const idx=r.variables.findIndex(v=>v.name===r.currents[part.id]);if(idx<0)continue;
   let peak=0;for(const row of r.values)peak=Math.max(peak,Math.abs(row[idx]));
   if(part.type==='resistor'){
    const power=peak*peak*Number(part.properties.resistanceOhms),rating=Number(part.properties.powerWatts??.25);
    if(power>rating)warnings.push(part.id+': peak resistor dissipation '+power.toPrecision(4)+' W exceeds '+rating+' W rating.');
   }
   if(part.type==='led'&&peak>.02)warnings.push(part.id+': peak LED current '+(peak*1000).toPrecision(4)+' mA exceeds the nominal 20 mA limit.');
   if(part.type==='battery9v'&&Number(part.properties.tripCurrentMa??0)>0&&peak*1000>Number(part.properties.tripCurrentMa))warnings.push(part.id+': current exceeds the configured DC trip threshold. SPICE reports the electrical solution; it does not simulate a protection switch.');
  }
  return warnings;
 }
 async function run(){
  if(busy())return;setBusy(true);setError('');setResult(undefined);options.sample(undefined);
  const control=new AbortController();controller=control;
  try{
   const c=analogCircuit(options.project());setCircuit(c);
   const r=await options.request({elements:c.elements,analysis:settings()},control.signal);
   if(control.signal.aborted)return;
   if(!r.values?.length)throw new Error('The engine returned no samples.');
   let output=r.variables.findIndex(v=>v.name==='onoise_spectrum');
   if(r.mode!=='noise')for(let i=0;i<r.variables.length;i++)if(/^v\(\d+\)$/.test(r.variables[i].name))output=i;
   setVector(output>=0?output:Math.min(1,r.variables.length-1));setCursor(0);setResult(r);
  }catch(e){if(!control.signal.aborted)setError(e instanceof Error?e.message:String(e));}
  finally{if(controller===control){setBusy(false);controller=undefined;}}
 }
 function open(){setVisible(true);setError('');setResult(undefined);try{setCircuit(analogCircuit(options.project()));}catch(e){setError(String(e instanceof Error?e.message:e));}}
 const numeric=(label:string,key:keyof AnalogAnalysis,min:number,max:number,step:number|'any'='any')=>h('label',label,h('input',{type:'number',required:true,min,max,step,value:()=>settings()[key],disabled:busy,'aria-label':label,onChange:(e:Event)=>{const input=e.target as HTMLInputElement;if(!input.validity.valid||!Number.isFinite(input.valueAsNumber)){input.value=String(settings()[key]);return;}setSettings(v=>({...v,[key]:input.valueAsNumber}));}}));
 const sources=()=>circuit()?.elements.filter(e=>e.type==='voltage-source')??[];
 const view=()=>h('div.analog-backdrop',h('section.analog-panel',{role:'dialog','aria-modal':'true','aria-label':'Analog analysis'},
  h('header',h('div',h('h2','Analog analysis'),h('p','SPICE operating point, transient, frequency response and noise')),h('button',{onClick:close,'aria-label':'Close analog analysis'},'Close')),
  h('p.analog-note','Uses the saved circuit and contact positions. AVR firmware and live contact interactions run separately. Current is positive into the first listed terminal. Component parameters are generic unless you supply measured device values.'),
  h('div.analog-settings',
   h('label','Analysis',h('select',{'aria-label':'Analysis mode',value:()=>settings().mode,disabled:busy,onChange:(e:Event)=>setSettings(v=>({...v,mode:(e.target as HTMLSelectElement).value as AnalogAnalysis['mode']}))},...(['op','tran','ac','noise']as const).map((mode,i)=>h('option',{value:mode,selected:()=>settings().mode===mode},['DC operating point','Transient waveform','AC frequency response','Small-signal noise'][i])))),
   numeric('Temperature (°C)','temperatureC',-55,150),numeric('Noise seed','seed',1,2147483646,1),
   ()=>settings().mode==='tran'?h('div.analog-settings',numeric('Duration (s)','duration',1e-9,60),numeric('Maximum timestep (s)','step',1e-9,60),h('label',h('input',{type:'checkbox',checked:()=>settings().initialConditions,disabled:busy,onChange:(e:Event)=>setSettings(v=>({...v,initialConditions:(e.target as HTMLInputElement).checked}))}),'Start from capacitor/inductor initial conditions')):null,
   ()=>['ac','noise'].includes(settings().mode)?h('div.analog-settings',numeric('Start frequency (Hz)','startHz',.001,1e12),numeric('Stop frequency (Hz)','stopHz',.001,1e12),numeric('Points per decade','points',2,2000,1)):null,
   ()=>settings().mode==='noise'?h('div.analog-settings',h('label','Output node',h('select',{'aria-label':'Noise output node',value:()=>settings().outputNode,disabled:busy,onChange:(e:Event)=>setSettings(v=>({...v,outputNode:Number((e.target as HTMLSelectElement).value)}))},h('option',{value:0,selected:()=>settings().outputNode===0},'Choose output'),()=>Object.entries(circuit()?.terminals??{}).filter(([,n],i,all)=>n!==0&&all.findIndex(([,node])=>node===n)===i).map(([pin,n])=>h('option',{value:n,selected:()=>settings().outputNode===n},pin)))),h('label','Input reference source',h('select',{'aria-label':'Noise input reference source',value:()=>settings().inputSource,disabled:busy,onChange:(e:Event)=>setSettings(v=>({...v,inputSource:(e.target as HTMLSelectElement).value}))},h('option',{value:'',selected:()=>!settings().inputSource},'Choose source'),()=>sources().map(s=>h('option',{value:s.id,selected:()=>settings().inputSource===s.id},s.id))))):null
  ),
  h('div.analog-actions',h('button',{onClick:()=>void run(),disabled:busy},()=>busy()?'Solving…':'Solve circuit'),()=>busy()?h('button',{onClick:()=>controller?.abort()},'Cancel'):null),
  ()=>error()?h('pre.analog-error',{role:'alert'},error()):null,
  ()=>result()?h('div.analog-results',h('p',()=>(result()!.engineVersion??result()!.engine)+' · '+result()!.modelRevision+' · '+result()!.values.length+' samples'),
   ()=>ratingWarnings().length?h('div.analog-error',{role:'status'},h('strong','Rating checks'),...ratingWarnings().map(w=>h('p',w))):null,
   h('div.analog-actions',h('button',{onClick:()=>exportFile('analog-results.csv',analogCsv(result()!),'text/csv')},'Export CSV'),h('button',{onClick:()=>exportFile('analog-analysis.json',JSON.stringify({project:circuit()!.project,analysis:settings(),result:result()},null,2),'application/json')},'Export analysis'),h('button',{onClick:()=>exportFile('circuit.cir',result()!.netlist)},'Export SPICE netlist')),
   ()=>result()!.mode!=='op'?h('div',h('label','Waveform',h('select',{'aria-label':'Waveform variable',value:vector,onChange:(e:Event)=>setVector(Number((e.target as HTMLSelectElement).value))},()=>result()!.variables.map((v,i)=>h('option',{value:i,selected:()=>vector()===i},friendly(v.name)+' · '+v.unit)))),
    ()=>result()!.imaginary?h('label','Display',h('select',{'aria-label':'AC display',value:display,onChange:(e:Event)=>setDisplay((e.target as HTMLSelectElement).value)},h('option',{value:'magnitude',selected:()=>display()==='magnitude'},'Magnitude'),h('option',{value:'phase',selected:()=>display()==='phase'},'Phase (degrees)'),h('option',{value:'db',selected:()=>display()==='db'},'Magnitude (dB relative to 1 unit)'))):null,
    h('canvas.analog-chart',{width:900,height:320,'aria-label':'Analysis waveform',ref:(e:HTMLCanvasElement)=>{chart=e;queueMicrotask(draw);},onPointerDown:(e:PointerEvent)=>{const r=result()!,rect=(e.currentTarget as HTMLCanvasElement).getBoundingClientRect(),fraction=Math.max(0,Math.min(1,((e.clientX-rect.left)/rect.width*900-90)/785)),target=xValue(r,0)+fraction*(xValue(r,r.values.length-1)-xValue(r,0));let index=0;for(let i=1;i<r.values.length;i++)if(Math.abs(xValue(r,i)-target)<Math.abs(xValue(r,index)-target))index=i;setCursor(index);}}),
    h('label','Sample cursor',h('input',{type:'range',min:0,max:()=>result()!.values.length-1,step:1,value:cursor,'aria-label':'Analysis sample cursor',onInput:(e:Event)=>setCursor(Number((e.target as HTMLInputElement).value))})),h('p',()=>result()!.variables[0].name+': '+result()!.values[cursor()][0].toPrecision(7))
   ):null,
   h('div.analog-table',h('table',h('thead',h('tr',h('th','Measurement'),h('th','Value'),h('th','Unit'))),h('tbody',()=>result()!.variables.map((v,i)=>h('tr',h('td',friendly(v.name)),h('td',()=>result()!.imaginary?Math.hypot(result()!.values[cursor()][i],result()!.imaginary![cursor()][i]).toPrecision(7)+' ∠ '+(Math.atan2(result()!.imaginary![cursor()][i],result()!.values[cursor()][i])*180/Math.PI).toFixed(2)+'°':result()!.values[cursor()][i].toPrecision(7)),h('td',v.unit)))))),
   h('details',h('summary','Solver diagnostics'),h('pre',()=>result()!.diagnostics)),h('details',h('summary','Generated SPICE circuit'),h('pre',()=>result()!.netlist))
  ):null
 ));
 return{open,visible,view};
}

import {parseProject,type Project} from '../../project-schema/src/storage.ts';
import {isCodeFree} from '../../project-schema/src/boards.ts';
import {analogModels} from '../../project-schema/src/analog-models.ts';
import {ledForwardVoltage} from '../../project-schema/src/electrical-models.ts';
import profile from '../../project-schema/uno-profile.json' with {type:'json'};

export type AnalogAnalysis={mode:'op'|'tran'|'ac'|'noise';duration:number;step:number;startHz:number;stopHz:number;points:number;temperatureC:number;seed:number;initialConditions:boolean;outputNode:number;inputSource:string};
export const defaultAnalysis:AnalogAnalysis={mode:'tran',duration:.02,step:.00001,startHz:10,stopHz:100000,points:40,temperatureC:27,seed:17,initialConditions:true,outputNode:0,inputSource:''};
export type AnalogElement={id:string;type:string;nodes:number[];parameters:Record<string,number>};
export type AnalogCircuit={elements:AnalogElement[];terminals:Record<string,number>;labels:Record<string,string>;project:Project};
export type AnalogResult={engine:string;engineVersion?:string;modelRevision:string;mode:string;variables:{name:string;unit:string}[];values:number[][];imaginary?:number[][];diagnostics:string;netlist:string;currents:Record<string,string>};

/** Collapse actual wires/breadboard contacts; model internals stay inside SPICE. */
export function analogCircuit(raw:unknown):AnalogCircuit{
 const project=parseProject(raw);if(!isCodeFree(project))throw new Error('Analog analysis currently requires a code-free project; AVR firmware co-simulation is separate.');
 const components=new Map(project.components.map(c=>[c.id,c]));
 const parents=new Map<string,string>();
 const root=(key:string):string=>{let r=key;while(parents.has(r))r=parents.get(r)!;while(parents.has(key)){const next=parents.get(key)!;parents.set(key,r);key=next;}return r;};
 const join=(a:string,b:string)=>{a=root(a);b=root(b);if(a!==b)parents.set(a,b);};
 const key=(id:string,pin:string)=>components.get(id)?.type==='breadboard'?id+':'+('abcde'.includes(pin[0])?'top':'bottom')+pin.slice(1):id+':'+pin;
 for(const w of project.wires)join(key(w.from.componentId,w.from.pinId),key(w.to.componentId,w.to.pinId));
 for(const c of project.components)if(c.type==='switch'&&c.properties.closed===true)join(key(c.id,'1'),key(c.id,'2'));
 const grounds=project.components.filter(c=>c.type==='analog-ground').map(c=>key(c.id,'GND'));
 // Existing battery-only projects retain their negative terminal reference.
 if(!grounds.length){const battery=project.components.find(c=>c.type==='battery9v'||c.type==='battery-cell');if(battery)grounds.push(key(battery.id,'-'));}
 if(!grounds.length)throw new Error('Add Analog ground and connect it to the circuit return.');
 for(const g of grounds.slice(1))join(grounds[0],g);
 const netIds=new Map<string,number>([[root(grounds[0]),0]]),terminals:Record<string,number>={},labels:Record<string,string>={};
 const net=(id:string,pin:string)=>{const r=root(key(id,pin));if(!netIds.has(r))netIds.set(r,netIds.size);const n=netIds.get(r)!;terminals[id+':'+pin]=n;labels['v('+n+')']=(labels['v('+n+')']?labels['v('+n+')']+' / ':'')+id+':'+pin;return n;};
 for(const c of project.components)for(const pin of (profile.pins as Record<string,string[]>)[c.type]??[])net(c.id,pin);
 const elements:AnalogElement[]=[];
 let nextNode=netIds.size;
 for(const c of project.components){
  const n=(pin:string)=>net(c.id,pin),p=c.properties;
  if(['analog-ground','breadboard','text'].includes(c.type))continue;
  if(['switch','button','button-mini'].includes(c.type)){
   // Saved contacts only; use a pulse source for time-dependent excitation.
   elements.push({id:c.id,type:'resistor',nodes:[n('1'),n('2')],parameters:{resistanceOhms:c.type==='switch'&&p.closed===true?1e-6:1e12}});continue;
  }
  if(c.type==='battery9v'){
   const resistance=Number(p.internalResistanceOhms??0),plus=resistance>0?nextNode++:n('+');
   elements.push({id:c.id,type:'voltage-source',nodes:[plus,n('-')],parameters:{voltageV:9,acAmplitudeV:0}});
   if(resistance>0)elements.push({id:c.id+' internal',type:'resistor',nodes:[plus,n('+')],parameters:{resistanceOhms:resistance}});
   continue;
  }
  if(c.type==='buzzer'){elements.push({id:c.id,type:'resistor',nodes:[n('POS'),n('NEG')],parameters:{resistanceOhms:100}});continue;}
  const model=analogModels[c.type];if(!model)throw new Error('No analog model for '+c.id+' ('+c.type+').');
  const parameters=Object.fromEntries(Object.keys(model.parameters).filter(k=>typeof p[k]==='number').map(k=>[k,Number(p[k])]));
  if(c.type==='led')parameters.forwardVoltageV=ledForwardVoltage(String(p.color??'red'));
  elements.push({id:c.id,type:c.type,nodes:model.pins.map(n),parameters});
 }
 if(elements.length>128)throw new Error('Analog analysis supports at most 128 modeled elements including internal source resistors.');
 return{elements,terminals,labels,project};
}

export function analogSample(circuit:AnalogCircuit,result:AnalogResult,index:number){
 const row=result.values[index];if(!row||result.imaginary||result.mode==='noise')return;
 const columns=new Map(result.variables.map((v,i)=>[v.name,i]));
 const voltage=(node:number)=>node===0?0:row[columns.get('v('+node+')')??-1];
 const terminals=Object.fromEntries(Object.entries(circuit.terminals).map(([pin,n])=>[pin,{voltageV:voltage(n),reference:'analog'}]));
 const branches=circuit.project.components.filter(c=>result.currents[c.id]).map(c=>{
  const element=circuit.elements.find(e=>e.id===c.id)!,current=row[columns.get(result.currents[c.id])??-1];
  const pins=(profile.pins as Record<string,string[]>)[c.type]??[];
  const voltagePins=['lm35','tmp36','ntc'].includes(c.type)?['OUT','GND']:c.type==='opamp'?['OUT','V-']:pins;
  const voltageV=voltage(circuit.terminals[c.id+':'+voltagePins[0]])-voltage(circuit.terminals[c.id+':'+voltagePins[1]]);
  const extra:Record<string,number>={};
  if(c.type==='dc-motor'){
   const i=circuit.elements.indexOf(element),omegaColumn=columns.get('v(omega'+i+')');
   if(omegaColumn!==undefined){
    const omega=row[omegaColumn];extra.rpm=omega*60/(2*Math.PI);extra.torqueMNm=Number(c.properties.motorConstant??.02)*current*1000;
    extra.lossW=current*current*Number(c.properties.windingResistanceOhms??18);
    if(result.mode==='tran'){
     let angle=0;for(let j=1;j<=index;j++)angle+=(result.values[j-1][omegaColumn]+result.values[j][omegaColumn])*.5*(result.values[j][0]-result.values[j-1][0]);
     extra.angle=((angle*180/Math.PI)%360+360)%360;
    }
   }
  }
  return{id:c.id,voltageV,currentMa:current*1000,...(element.nodes.length===2?{powerW:voltageV*current}:{}),...extra};
 });
 return{terminals,branches};
}

export function analogCsv(result:AnalogResult):string{
 const header=result.variables.flatMap(v=>result.imaginary?[v.name+' real',v.name+' imaginary']:[v.name]);
 return [header.join(','),...result.values.map((row,i)=>row.flatMap((v,j)=>result.imaginary?[v,result.imaginary[i][j]]:[v]).join(','))].join('\n');
}

import type {Project} from './storage.ts';
import {parts} from './catalog.ts';
export interface ElectricalIssue {code:string;componentId:string;message:string}
// Topology checks only: these do not claim that every terminal or circuit was solved.
export function checkSupplyConnections(project:Project):ElectricalIssue[] {
 const parent=new Map<string,string>(),issues:ElectricalIssue[]=[],seen=new Set<string>();
 const root=(k:string):string=>{while(parent.has(k))k=parent.get(k)!;return k;};
 const join=(a:string,b:string)=>{a=root(a);b=root(b);if(a!==b)parent.set(a,b);};
 const components=new Map(project.components.map(c=>[c.id,c]));
 const key=(id:string,pin:string)=>{
  if(components.get(id)?.type==='breadboard')return id+':'+('abcde'.includes(pin[0])?'top':'bottom')+pin.slice(1);
  return id+':'+pin;
 };
 for(const c of project.components)if(parts[c.type]?.board){join(key(c.id,'GND'),key(c.id,'GND2'));join(key(c.id,'3V3'),key(c.id,'3.3V'));if(c.type==='pico')join(key(c.id,'GND'),key(c.id,'AGND'));}
 for(const w of project.wires)join(key(w.from.componentId,w.from.pinId),key(w.to.componentId,w.to.pinId));
 const rails=new Map<string,Set<number>>();
 const rail=(id:string,pin:string,v:number)=>{const k=root(key(id,pin)),values=rails.get(k)??new Set();values.add(v);rails.set(k,values);};
 for(const c of project.components){
  if(parts[c.type]?.board){rail(c.id,'GND',0);rail(c.id,'3V3',3.3);if(c.type==='esp32')rail(c.id,'VIN',5);else if(c.type!=='pico')rail(c.id,'5V',5);else rail(c.id,'VBUS',5);}
  if(c.type==='battery9v'||c.type==='supply12')rail(c.id,'+',c.type==='battery9v'?9:12);
 }
 const add=(code:string,id:string,message:string)=>{const k=code+':'+id+':'+message;if(!seen.has(k)){issues.push({code,componentId:id,message});seen.add(k);}};
 for(const c of project.components)for(const pin of parts[c.type]?.pins??[]){
  const values=rails.get(root(key(c.id,pin)));if(!values)continue;
  if(values.size>1){add('SUPPLY_CONFLICT',c.id,pin+': different supply rails or ground are directly joined.');continue;}
  const v=[...values][0];
  if(parts[c.type]?.board){
   const logic=['esp32','pico','stm32-l031'].includes(c.type)?3.3:5;
   if(/^(D\d+|A\d+|GP\d+|GPIO\d+|VP|VN|RX0|TX0|EN)$/.test(pin)&&v>logic)add('GPIO_OVERVOLTAGE',c.id,`${pin}: ${v}V source exceeds the ${logic}V logic-domain policy. Use a compatible signal or level shifter.`);
   if(c.type==='pico'&&pin==='VSYS'&&v>5.5)add('SUPPLY_RANGE',c.id,'VSYS: source exceeds 5.5V.');
  }
  const supplyPin=['lcd1602','lcd2004'].includes(c.type)?'VDD':c.type==='servo'?'V+':'VCC';
  const ranges:Record<string,[number,number]>={dht22:[4.5,5.5],mq2:[4.5,5.5],ultrasonic:[4.5,5.5],lm35:[4,30],tmp36:[2.7,5.5],ntc:[0.1,5.5],potentiometer:[0.1,5.5],'slide-pot':[0.1,5.5],photoresistor:[0.1,5.5],lcd1602:[4.5,5.5],lcd2004:[4.5,5.5]};
  const range=ranges[c.type];if(pin===supplyPin&&range&&(v<range[0]||v>range[1]))add('SUPPLY_RANGE',c.id,`${pin}: ${v}V is outside the ${range[0]}–${range[1]}V range used by this model.`);
 }
 return issues;
}

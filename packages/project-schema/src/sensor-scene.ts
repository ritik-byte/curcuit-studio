import type {Project} from './storage.ts';
import type {RangeScene,TargetObject} from './range-scene.ts';
import {measureScene,targetFor} from './range-scene.ts';
export const sceneSensorTypes=['ultrasonic','photoresistor','pir','lm35','tmp36','ntc','dht22','mq2'];
export function sceneSensorCenter(sensor:Project['components'][number]){
 const legacy=['photoresistor','pir','dht22'].includes(sensor.type),x=legacy?55:90,y=legacy?44:75,a=sensor.rotation*Math.PI/180;
 return {x:sensor.position.x+x*Math.cos(a)-y*Math.sin(a),y:sensor.position.y+x*Math.sin(a)+y*Math.cos(a)};
}
export function sourceFor(sensor:Project['components'][number],id='source-1'):TargetObject {
 if(sensor.type==='ultrasonic')return targetFor(sensor,id,100);
 const center=sceneSensorCenter(sensor),kind=sensor.type==='photoresistor'?'lamp':sensor.type==='pir'?'person':sensor.type==='mq2'?'gas':'heater';
 return {id,name:kind==='lamp'?'Lamp':kind==='person'?'Moving person':kind==='gas'?'Gas source':'Heater',kind,intensity:100,on:true,x:center.x+180,y:center.y-20,width:40,height:40};
}
function blocked(a:{x:number;y:number},b:{x:number;y:number},object:TargetObject){
 let lo=0,hi=1;for(const axis of ['x','y']as const){const delta=b[axis]-a[axis],min=object[axis],max=min+(axis==='x'?object.width:object.height);if(Math.abs(delta)<1e-9){if(a[axis]<min||a[axis]>max)return false;}else{const t1=(min-a[axis])/delta,t2=(max-a[axis])/delta;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo>hi)return false;}}return hi>0&&lo<1;
}
// Declared steady-state educational fields, not calibrated physical solvers.
// A source has unit strength at its center, half strength at 100 cm.
export function sceneSensorInputs(sensor:Project['components'][number],scene:RangeScene):Record<string,number>{
 if(sensor.type==='ultrasonic')return {distanceCm:measureScene(sensor,scene).distanceCm};
 if(!sceneSensorTypes.includes(sensor.type)||sensor.type==='pir')return {};
 const center=sceneSensorCenter(sensor),ambient=scene.ambient??{};
 let light=ambient.lightLux??10,temperature=ambient.temperatureC??24,humidity=ambient.humidityPercent??40,gas=ambient.gasLevel??0;
 for(const o of scene.objects){if(o.on===false)continue;const kind=o.kind??'box',point={x:o.x+o.width/2,y:o.y+o.height/2},distance=Math.hypot(point.x-center.x,point.y-center.y),weight=(o.intensity??100)/100/(1+(distance/100)**2);
  if(kind==='lamp'&&!scene.objects.some(w=>(w.kind??'box')==='box'&&w.on!==false&&w.id!==o.id&&blocked(point,center,w)))light+=1000*weight;
  if(kind==='heater')temperature+=75*weight;
  if(kind==='humidifier')humidity+=60*weight;
  if(kind==='gas')gas+=1000*weight;
 }
 const clamp=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,value)),tenth=(n:number)=>Math.round(n*10)/10;
 if(sensor.type==='photoresistor')return {lux:Math.round(clamp(light,0,10000))};
 if(sensor.type==='mq2')return {value:Math.round(clamp(gas,0,1023))};
 if(sensor.type==='dht22')return {temperatureC:tenth(clamp(temperature,-40,80)),humidityPercent:tenth(clamp(humidity,0,100))};
 return {temperatureC:tenth(clamp(temperature,sensor.type==='lm35'?2:-40,sensor.type==='lm35'?150:125))};
}
export function personInView(sensor:Project['components'][number],object:TargetObject){
 if(object.kind!=='person'||object.on===false||(object.intensity??100)===0)return false;
 const center=sceneSensorCenter(sensor),dx=object.x+object.width/2-center.x,dy=object.y+object.height/2-center.y,a=sensor.rotation*Math.PI/180;
 const forward=dx*Math.sin(a)-dy*Math.cos(a),side=dx*Math.cos(a)+dy*Math.sin(a);
 return forward>0&&Math.hypot(dx,dy)<=300&&Math.abs(side)<=forward*Math.tan(Math.PI/3);
}
export function sceneMotion(sensor:Project['components'][number],before:RangeScene,after:RangeScene){return after.objects.some(o=>{const old=before.objects.find(p=>p.id===o.id);return personInView(sensor,o)&&(!old||old.x!==o.x||old.y!==o.y||old.width!==o.width||old.height!==o.height||old.kind!==o.kind||old.on!==o.on);});}

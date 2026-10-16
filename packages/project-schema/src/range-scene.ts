import type {Project} from './storage.ts';
export const RANGE_SCENE_KEY='bytelab:range-scene';
export const sourceKinds=['box','lamp','heater','humidifier','gas','person'] as const;
export type TargetObject={id:string;name:string;x:number;y:number;width:number;height:number;kind?:typeof sourceKinds[number];intensity?:number;on?:boolean};
export type RangeScene={version:1;enabled:boolean;objects:TargetObject[];ambient?:{temperatureC?:number;humidityPercent?:number;lightLux?:number;gasLevel?:number}};
type Point={x:number;y:number};
export function validRangeScene(value:unknown):value is RangeScene {
 if(!value||typeof value!=='object')return false;const s=value as RangeScene;
 const finite=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
 if(s.version!==1||typeof s.enabled!=='boolean'||!Array.isArray(s.objects)||s.objects.length>32)return false;
 if(s.ambient!==undefined){const a=s.ambient;if(!a||typeof a!=='object'||Array.isArray(a))return false;for(const [key,value]of Object.entries(a)){const bounds=key==='temperatureC'?[-40,80]:key==='humidityPercent'?[0,100]:key==='lightLux'?[0,10000]:key==='gasLevel'?[0,1023]:undefined;if(!bounds||!finite(value,bounds[0],bounds[1]))return false;}}
 const ids=new Set<string>();return s.objects.every(o=>{
  if(!o||typeof o.id!=='string'||!/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(o.id)||ids.has(o.id)||typeof o.name!=='string'||o.name.length<1||o.name.length>60)return false;
  ids.add(o.id);return finite(o.x,-100000,100000)&&finite(o.y,-100000,100000)&&finite(o.width,2,400)&&finite(o.height,2,400)&&(o.kind===undefined||sourceKinds.includes(o.kind))&&(o.intensity===undefined||finite(o.intensity,0,100))&&(o.on===undefined||typeof o.on==='boolean');
 });
}
export function rangeSceneFor(project:Project):RangeScene|undefined {const v=project.extensions?.[RANGE_SCENE_KEY];return validRangeScene(v)?v:undefined;}
export function writeRangeScene(project:Project,scene:RangeScene){if(!validRangeScene(scene))throw new Error('INVALID_RANGE_SCENE');project.extensions={...project.extensions,[RANGE_SCENE_KEY]:structuredClone(scene)};}
// One canvas world unit is one cm in object-testing mode. The transducers face
// upward in the component artwork; rotating the sensor rotates its sensing cone.
export function sensorPose(sensor:Project['components'][number]){
 const a=sensor.rotation*Math.PI/180,cos=Math.cos(a),sin=Math.sin(a);
 return {x:sensor.position.x+70*cos-12*sin,y:sensor.position.y+70*sin+12*cos,dx:sin,dy:-cos};
}
export function targetFor(sensor:Project['components'][number],id='target-1',distance=50):TargetObject {
 const p=sensorPose(sensor),cx=p.x+p.dx*(distance+20),cy=p.y+p.dy*(distance+20);
 return {id,name:'Target box',x:cx-20,y:cy-20,width:40,height:40};
}
function clip(polygon:Point[],inside:(p:Point)=>number):Point[]{
 const out:Point[]=[];
 for(let i=0;i<polygon.length;i++){
  const a=polygon[i],b=polygon[(i+1)%polygon.length],fa=inside(a),fb=inside(b);
  if(fa>=-1e-9)out.push(a);
  if((fa>=0)!==(fb>=0)){const t=fa/(fa-fb);out.push({x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)});}
 }
 return out;
}
export function measureScene(sensor:Project['components'][number],scene:RangeScene):{distanceCm:number;objectId?:string;point?:Point}{
 const p=sensorPose(sensor),tan=Math.tan(7.5*Math.PI/180);let nearest=Infinity,result:{distanceCm:number;objectId?:string;point?:Point}={distanceCm:0};
 for(const object of scene.objects){
  if(object.on===false)continue;
  let poly=[{x:object.x,y:object.y},{x:object.x+object.width,y:object.y},{x:object.x+object.width,y:object.y+object.height},{x:object.x,y:object.y+object.height}];
  const forward=(q:Point)=>(q.x-p.x)*p.dx+(q.y-p.y)*p.dy;
  const sideways=(q:Point)=>(q.x-p.x)*-p.dy+(q.y-p.y)*p.dx;
  poly=clip(poly,forward);poly=clip(poly,q=>forward(q)*tan-sideways(q));poly=clip(poly,q=>forward(q)*tan+sideways(q));
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],vx=b.x-a.x,vy=b.y-a.y,length=vx*vx+vy*vy;
   const t=length?Math.max(0,Math.min(1,((p.x-a.x)*vx+(p.y-a.y)*vy)/length)):0;
   const q={x:a.x+t*vx,y:a.y+t*vy},distance=Math.hypot(q.x-p.x,q.y-p.y);
   if(distance<nearest){nearest=distance;result={distanceCm:distance>=2&&distance<=400?Math.round(distance*10)/10:0,objectId:object.id,point:q};}
  }
 }
 return result;
}

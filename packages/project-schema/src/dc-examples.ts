import {newProject,parseProject,type Project} from './storage.ts';
export function dcMotorExample():Project {
 const p=newProject('blank');p.title='Battery, switch and DC motor';
 for(const [id,type,x,y,properties]of [
  ['battery','battery9v',80,140,{}],['switch','switch',360,100,{closed:false}],['motor','dc-motor',600,140,{}]
 ]as const)p.components.push({id,type,modelVersion:'1.0.0',position:{x,y},rotation:0,properties});
 p.wires=[
  {id:'positive',from:{componentId:'battery',pinId:'+'},to:{componentId:'switch',pinId:'1'},color:'#dc2626',points:[{x:50,y:175},{x:50,y:60},{x:340,y:60},{x:340,y:150}]},
  {id:'switched',from:{componentId:'switch',pinId:'2'},to:{componentId:'motor',pinId:'+'},color:'#dc2626'},
  {id:'return',from:{componentId:'motor',pinId:'-'},to:{componentId:'battery',pinId:'-'},color:'#334155',points:[{x:810,y:175},{x:810,y:350},{x:280,y:350},{x:280,y:175}]},
 ];
 return parseProject(p);
}

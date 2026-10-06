import {newProject,parseProject,type Project} from './storage.ts';
export function dcPowerExample():Project{
 const p=dcMotorExample();p.title='Battery sag and motor load';
 p.components.find(c=>c.type==='battery9v')!.properties={internalResistanceOhms:2,tripCurrentMa:600};
 p.components.find(c=>c.type==='dc-motor')!.properties={loadTorqueMNm:4};
 p.components.find(c=>c.type==='switch')!.properties.closed=true;
 return parseProject(p);
}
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

export function dcLedExample():Project {
 const p=newProject('blank');p.title='Battery, button and LED';
 p.components=[
  {id:'battery',type:'battery9v',modelVersion:'1.0.0',position:{x:80,y:150},rotation:0,properties:{}},
  {id:'button',type:'button',modelVersion:'1.0.0',position:{x:330,y:100},rotation:0,properties:{}},
  {id:'resistor',type:'resistor',modelVersion:'1.0.0',position:{x:530,y:100},rotation:0,properties:{resistanceOhms:470,powerWatts:0.25}},
  {id:'led',type:'led',modelVersion:'1.0.0',position:{x:730,y:150},rotation:0,properties:{color:'red'}},
 ];
 p.wires=[
  {id:'positive',from:{componentId:'battery',pinId:'+'},to:{componentId:'button',pinId:'1'},color:'#dc2626'},
  {id:'button-out',from:{componentId:'button',pinId:'2'},to:{componentId:'resistor',pinId:'1'},color:'#dc2626'},
  {id:'resistor-out',from:{componentId:'resistor',pinId:'2'},to:{componentId:'led',pinId:'A'},color:'#0d9488'},
  {id:'return',from:{componentId:'led',pinId:'K'},to:{componentId:'battery',pinId:'-'},color:'#334155',points:[{x:910,y:195},{x:910,y:350},{x:280,y:350},{x:280,y:185}]},
 ];
 return parseProject(p);
}

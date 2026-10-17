import {newProject,parseProject,type Project} from './storage.ts';
import {parts} from './catalog.ts';
export const analogExamples=[{id:'rc',name:'SPICE: RC charging and AC filter'},{id:'rlc',name:'SPICE: RLC ringing'},{id:'transistor',name:'SPICE: transistor amplifier'},{id:'opamp',name:'SPICE: op-amp feedback'},{id:'motor',name:'SPICE: motor inductance and flyback'},{id:'battery',name:'SPICE: battery discharge'},{id:'noise',name:'SPICE: sensor noise and filtering'}];
export function analogExample(kind:string):Project{
 const example=analogExamples.find(e=>e.id===kind);if(!example)throw new Error('UNKNOWN_ANALOG_EXAMPLE');
 const p=newProject('blank');p.title=example.name;
 const add=(id:string,type:string,x:number,y:number,properties:Record<string,number>={})=>{p.components.push({id,type,position:{x,y},rotation:0,modelVersion:'1.0.0',properties:{...parts[type].defaults,...properties}});};
 const wire=(a:string,ap:string,b:string,bp:string)=>p.wires.push({id:'w'+p.wires.length,from:{componentId:a,pinId:ap},to:{componentId:b,pinId:bp}});
 add('ground','analog-ground',100,350);
 if(['rc','rlc','motor','transistor','opamp'].includes(kind)){
  add('source','voltage-source',100,100,{voltageV:['transistor','motor'].includes(kind)?9:kind==='opamp'?5:1,waveform:0,acAmplitudeV:kind==='motor'?0:1});wire('source','-','ground','GND');
 }
 if(kind==='rc'||kind==='rlc'){
  add('r','resistor',340,100,{resistanceOhms:kind==='rc'?1000:10});add('c','capacitor',640,100,{capacitanceF:1e-6});
  wire('source','+','r','1');wire('c','2','ground','GND');
  if(kind==='rlc'){add('l','inductor',490,240,{inductanceH:.01,seriesResistanceOhms:.1});wire('r','2','l','1');wire('l','2','c','1');}else wire('r','2','c','1');
 }else if(kind==='transistor'){
  add('input','voltage-source',100,570,{voltageV:.65,amplitudeV:.002,frequencyHz:1000,waveform:1});
  add('q','npn',600,150);add('rc','resistor',350,100,{resistanceOhms:2200});add('rb','resistor',350,520,{resistanceOhms:1000});
  wire('source','+','rc','1');wire('rc','2','q','C');wire('input','+','rb','1');wire('rb','2','q','B');wire('q','E','ground','GND');wire('input','-','ground','GND');
 }else if(kind==='opamp'){
  add('input','voltage-source',100,570,{voltageV:1,amplitudeV:.1,frequencyHz:1000,waveform:1});add('u','opamp',500,150);add('load','resistor',750,160,{resistanceOhms:10000});
  wire('source','+','u','V+');wire('u','V-','ground','GND');wire('input','-','ground','GND');wire('input','+','u','IN+');wire('u','OUT','u','IN-');wire('u','OUT','load','1');wire('load','2','ground','GND');
 }else if(kind==='motor'){
  add('gate','voltage-source',100,570,{voltageV:0,waveform:2,pulseHighV:5,pulseWidthS:.01,pulsePeriodS:.1,acAmplitudeV:0});add('motor','dc-motor',600,100,{windingInductanceH:.01});add('driver','nmos',600,350,{transconductanceAperV2:1});add('flyback','diode',360,200);add('suppression','capacitor',850,140,{capacitanceF:1e-6});
  wire('source','+','motor','+');wire('motor','-','driver','D');wire('driver','S','ground','GND');wire('gate','-','ground','GND');wire('gate','+','driver','G');wire('flyback','A','motor','-');wire('flyback','K','motor','+');
  wire('suppression','1','motor','+');wire('suppression','2','motor','-');
 }else if(kind==='battery'){
  add('cell','battery-cell',100,100,{capacityAh:.001,polarizationCapacitanceF:1});add('load','resistor',500,100,{resistanceOhms:10,powerWatts:10});wire('cell','+','load','1');wire('cell','-','ground','GND');wire('load','2','ground','GND');
 }else if(kind==='noise'){
  add('sensor','noise-source',100,100,{voltageV:.25,noiseRmsV:.005,noiseIntervalS:.0001});add('r','resistor',350,100,{resistanceOhms:1000});add('c','capacitor',600,100,{capacitanceF:1e-6,initialVoltageV:.25});
  wire('sensor','-','ground','GND');wire('sensor','+','r','1');wire('r','2','c','1');wire('c','2','ground','GND');
 }
 return parseProject(p);
}

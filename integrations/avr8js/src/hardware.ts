import {boardFor} from '../../../packages/project-schema/src/boards.ts';
import {parseProject,type Project} from '../../../packages/project-schema/src/storage.ts';
export interface HardwareCore {
  hardware_clear(mask:number):void;hardware_wire(a:number,b:number):number;
  hardware_validate():number;hardware_channel(kind:number):number;hardware_supply(kind:number):number;
  hardware_microstep():number;hardware_motor_enabled():number;
}
export interface HardwarePlan {project:Project;inputMode:number;initialInput:boolean;robotics:{mask:number;divisor:number;enabled:number};analog:{id:string;kind:number;channel:number;value:number;supply:number}[]}
export function configureHardware(core:HardwareCore,raw:unknown):HardwarePlan {
  const project=parseProject(raw),board=boardFor(project);
  if(!board.runnable)throw new Error('BOARD_ENGINE_UNAVAILABLE:'+board.name);
  const seen=new Set<string>();
  for(const c of project.components){if(c.type==='text')continue;if(seen.has(c.type))throw new Error('SIMULATION_INSTANCE_LIMIT:'+c.type);seen.add(c.type);}
  const boardPins:Record<string,number>={D13:0,D2:1,GND:2,GND2:2,'5V':9,'3.3V':10,'3V3':10};
  for(let i=0;i<board.analogChannels;i++)boardPins['A'+i]=11+i;
  const pins:Record<string,Record<string,number>>={uno:boardPins,nano:boardPins,led:{A:3,K:4},resistor:{'1':5,'2':6},button:{'1':7,'2':8},switch:{'1':7,'2':8},pir:{VCC:25,OUT:26,GND:27},potentiometer:{VCC:19,SIG:20,GND:21},photoresistor:{VCC:22,SIG:23,GND:24},buzzer:{POS:28,NEG:29}};
  Object.assign(pins,{servo:{'V+':30,PWM:31,GND:32},relay:{VCC:33,IN:34,GND:35,NC:36,COM:37,NO:38},a4988:{ENABLE:40,MS1:41,MS2:42,MS3:43,RESET:44,SLEEP:45,STEP:46,DIR:47,VDD:48,GND:49,'1B':50,'1A':51,'2A':52,'2B':53,VMOT:54,GND2:55},stepper:{'A-':56,'A+':57,'B+':58,'B-':59},supply12:{'+':60,'-':61}});
  if(project.components.some(c=>c.type==='a4988'))boardPins.D12=39;
  const bits:Record<string,number>={uno:1,nano:1,led:2,resistor:4,button:8,switch:16,pir:32,potentiometer:64,photoresistor:128,buzzer:256};
  Object.assign(bits,{servo:512,relay:1024,a4988:2048,stepper:4096,supply12:8192,text:0});pins.text={};
  const components=new Map(project.components.map(c=>[c.id,c]));
  for(const c of project.components)if(!pins[c.type])throw new Error('MODEL_NOT_IMPLEMENTED:'+c.type);
  core.hardware_clear(project.components.reduce((mask,c)=>mask|bits[c.type],0));
  function terminal(end:{componentId:string;pinId:string}):number{
    const component=components.get(end.componentId)!;const value=pins[component.type][end.pinId];
    if(value===undefined)throw new Error('UNSUPPORTED_SIMULATION_PIN:'+component.type+':'+end.pinId);return value;
  }
  for(const w of project.wires)if(core.hardware_wire(terminal(w.from),terminal(w.to)))throw new Error('INVALID_TERMINAL');
  const result=core.hardware_validate();
  const codes:Record<number,string>={10:'MISSING_COMPONENT',11:'POWER_SHORT',12:'REVERSED_LED',13:'FLOATING_BUTTON',14:'RESISTOR_BYPASSED',15:'UNSUPPORTED_TOPOLOGY',16:'INPUT_MODEL_CONFLICT',17:'SENSOR_POWER',18:'SENSOR_SIGNAL',19:'ANALOG_DRIVER_CONFLICT'};
  Object.assign(codes,{20:'MOTOR_DRIVER_REQUIRED',21:'ACTUATOR_WIRING',22:'INVALID_MICROSTEP_MODE'});
  if(result)throw new Error(codes[result]??'INVALID_CIRCUIT');
  const input=project.components.find(c=>['button','switch','pir'].includes(c.type));
  const analog=project.components.filter(c=>['potentiometer','photoresistor'].includes(c.type)).map(c=>{const kind=c.type==='potentiometer'?1:2;return {id:c.id,kind,channel:core.hardware_channel(kind),supply:core.hardware_supply(kind),value:kind===1?c.properties.value??512:c.properties.lux??500};});
  const mask=project.components.reduce((v,c)=>v|({servo:1,relay:2,stepper:4}[c.type]??0),0);
  return {project,inputMode:input?.type==='pir'?1:0,initialInput:input?.type==='pir'?input.properties.motion??false:input?.type==='switch'?input.properties.closed??false:false,analog,robotics:{mask,divisor:core.hardware_microstep(),enabled:core.hardware_motor_enabled()}};
}

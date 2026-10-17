import {temperatureTypes,ledBranch,ledForwardVoltage} from '../../../packages/project-schema/src/electrical-models.ts';
import {boardFor} from '../../../packages/project-schema/src/boards.ts';
import {rangeSceneFor,measureScene} from '../../../packages/project-schema/src/range-scene.ts';
import {sceneSensorInputs} from '../../../packages/project-schema/src/sensor-scene.ts';
import {parseProject,type Project} from '../../../packages/project-schema/src/storage.ts';
export type OutputPlan={id:string;type:'led'|'buzzer'|'servo'|'relay'|'stepper'|'rgb-led'|'seven-segment';pin:string;channel?:number;electrical?:{currentMa:number;resistors:{id:string;powerW:number}[]};activeLow?:boolean;direction?:string;divisor?:number;enabled?:boolean};
export type InputPlan={id:string;pin:string;mode:number;initial:boolean};
export type DisplayPlan={id:string;columns:number;rows:number;rs:string;enable:string;data:string[];backlight:boolean};
export interface HardwarePlan {project:Project;dht22:{id:string;pin:string;temperatureC:number;humidityPercent:number}[];gas:{id:string;pin:string;value:number;threshold:number}[];ultrasonic:{id:string;trigger:string;echo:string;distanceCm:number}[];displays:DisplayPlan[];outputs:OutputPlan[];inputs:InputPlan[];analog:{id:string;kind:number;channel:number;value:number;supply:number;temperatureType?:string}[]}
class Nets {
 parent=new Map<string,string>();
 find(key:string):string {let root=key;while(this.parent.has(root))root=this.parent.get(root)!;while(this.parent.has(key)){const next=this.parent.get(key)!;this.parent.set(key,root);key=next;}return root;}
 join(a:string,b:string){a=this.find(a);b=this.find(b);if(a!==b)this.parent.set(a,b);}
 same(a:string,b:string){return this.find(a)===this.find(b);}
}
// Component-ID terminal identities are retained through breadboards and every model.
// This validates bounded digital/module topologies, not a general analog solver.
export function configureHardware(raw:unknown):HardwarePlan {
 const project=parseProject(raw),board=boardFor(project);
 const scene=rangeSceneFor(project),sceneValues=(c:Project['components'][number])=>scene?.enabled?sceneSensorInputs(c,scene):{};
 if(board.engine!=='avr8js')throw new Error('BOARD_ENGINE_UNAVAILABLE:'+board.name);
 const components=new Map(project.components.map(c=>[c.id,c])),nets=new Nets(),accepted=new Nets();
 const supported=new Set(['uno','nano','mega','led','resistor','button','switch','pir','potentiometer','photoresistor','ultrasonic','dht22','mq2','buzzer','servo','relay','a4988','stepper','supply12','text','breadboard','lcd1602','lcd2004','rgb-led','seven-segment','battery9v','button-mini','slide-pot',...temperatureTypes]);
 for(const c of project.components)if(!supported.has(c.type))throw new Error('MODEL_NOT_IMPLEMENTED:'+c.type);
 for(const c of project.components)if(temperatureTypes.includes(c.type as any)&&['offsetV','noiseRmsV','noiseIntervalS','outputResistanceOhms'].some(key=>c.properties[key]!==undefined))throw new Error('ANALOG_PROFILE_ONLY:'+c.id);
 const mcu=project.components.find(c=>c.type===board.component)!;
 const key=(id:string,pin:string)=>id+':'+pin;
 const ground=key(mcu.id,'GND'),vcc=key(mcu.id,'5V'),v33=key(mcu.id,board.component==='nano'?'3V3':'3.3V');
 // Board aliases are the only terminals that intentionally share identity.
 for(const p of ['GND2']){nets.join(ground,key(mcu.id,p));accepted.join(ground,key(mcu.id,p));}
 nets.join(v33,key(mcu.id,'3V3'));nets.join(v33,key(mcu.id,'3.3V'));accepted.join(v33,key(mcu.id,'3V3'));accepted.join(v33,key(mcu.id,'3.3V'));
 function terminal(end:{componentId:string;pinId:string}) {
  const c=components.get(end.componentId)!;
  if(c.type==='breadboard')return c.id+':'+('abcde'.includes(end.pinId[0])?'top':'bottom')+end.pinId.slice(1);
  if(c===mcu){const p=end.pinId,n=Number(p.slice(1)),digital=p.startsWith('D')&&n>=2&&n<=(board.component==='mega'?53:13),analog=p.startsWith('A')&&n>=0&&n<board.analogChannels;if(!digital&&!analog&&!['GND','GND2','5V','3V3','3.3V','VIN'].includes(p))throw new Error('UNSUPPORTED_SIMULATION_PIN:'+c.type+':'+p);}
  return key(c.id,end.pinId);
 }
 const terminals=new Set<string>();
 for(const w of project.wires){const a=terminal(w.from),b=terminal(w.to);nets.join(a,b);for(const e of [w.from,w.to])if(components.get(e.componentId)!.type!=='breadboard')terminals.add(terminal(e));}
 const same=(a:string,b:string)=>nets.same(a,b);
 const allow=(a:string,b:string,code='UNSUPPORTED_TOPOLOGY')=>{if(!same(a,b))throw new Error(code);accepted.join(a,b);};
 const gpio=Array.from({length:board.component==='mega'?52:12},(_,i)=>'D'+(i+2));
 const supplies=[ground,vcc,v33,...project.components.filter(c=>['supply12','battery9v'].includes(c.type)).map(c=>key(c.id,'+'))];
 for(let i=0;i<supplies.length;i++)for(let j=0;j<i;j++)if(same(supplies[i],supplies[j]))throw new Error('POWER_SHORT');
 for(const pin of gpio)for(const supply of supplies)if(same(key(mcu.id,pin),supply))throw new Error('POWER_SHORT');
 const channels=Array.from({length:board.analogChannels},(_,i)=>'A'+i);
 for(const pin of channels)for(const supply of supplies)if(same(key(mcu.id,pin),supply))throw new Error('UNSUPPORTED_TOPOLOGY');
 const signals=[...gpio,...channels];
 for(let i=0;i<signals.length;i++)for(let j=0;j<i;j++)if(same(key(mcu.id,signals[i]),key(mcu.id,signals[j])))throw new Error('DRIVER_CONTENTION');
 function digital(t:string,code='ACTUATOR_WIRING'){const pin=gpio.find(p=>same(t,key(mcu.id,p)));if(!pin)throw new Error(code);allow(t,key(mcu.id,pin));return pin;}
 function power(id:string,v='VCC',g='GND',analog=false){const t=key(id,v),supply=same(t,vcc)?5000:analog&&same(t,v33)?3300:0;if(!supply)throw new Error('SENSOR_POWER');allow(t,supply===5000?vcc:v33,'SENSOR_POWER');allow(key(id,g),ground,'SENSOR_POWER');return supply;}
 const dht22:HardwarePlan['dht22']=[],gas:HardwarePlan['gas']=[],ultrasonic:HardwarePlan['ultrasonic']=[],displays:DisplayPlan[]=[],outputs:OutputPlan[]=[],inputs:InputPlan[]=[],analog:HardwarePlan['analog']=[];
 const resistors=project.components.filter(c=>c.type==='resistor'),used=new Set<string>();
 const resistorEdges=new Map<string,{to:string;id:string;a:string;b:string}[]>();
 for(const r of resistors){const a=key(r.id,'1'),b=key(r.id,'2');if(same(a,b))throw new Error('RESISTOR_BYPASSED');for(const [x,y]of [[a,b],[b,a]]){const root=nets.find(x);const list=resistorEdges.get(root)??[];list.push({to:nets.find(y),id:r.id,a:x,b:y});resistorEdges.set(root,list);}}
 function endPath(start:string){
  let t=start;const path:{id:string;a:string;b:string}[]=[],seen=new Set<string>();
  while(true){const root=nets.find(t);if(seen.has(root))throw new Error('UNSUPPORTED_TOPOLOGY');seen.add(root);
   const end=[ground,vcc,...gpio.map(p=>key(mcu.id,p))].find(e=>same(t,e));
   if(end){allow(t,end);return {end,path};}
   const edges=(resistorEdges.get(root)??[]).filter(e=>!path.some(r=>r.id===e.id));
   if(edges.length!==1)throw new Error('UNSUPPORTED_TOPOLOGY');
   const e=edges[0];allow(t,e.a);path.push(e);t=e.b;
  }
 }
 function electrical(chain:{id:string}[],forwardV:number,id:string){
  const resistance=chain.reduce((n,r)=>n+Number(components.get(r.id)!.properties.resistanceOhms),0);
  const {currentMa}=ledBranch(resistance,forwardV);
  if(currentMa>20+1e-9)throw new Error('LED_OVERCURRENT:'+id);
  const resistors=chain.map(r=>{const c=components.get(r.id)!,powerW=(currentMa/1000)**2*Number(c.properties.resistanceOhms);if(powerW>Number(c.properties.powerWatts??0.25))throw new Error('RESISTOR_POWER:'+c.id);return{id:r.id,powerW};});
  return{currentMa,resistors};
 }
 const drivers=new Map<string,string>();
 function claim(t:string,id:string,code:string){const root=nets.find(t);if(drivers.has(root))throw new Error(code);drivers.set(root,id);}
 const usedMotors=new Set<string>(),usedSupplies=new Set<string>();
 for(const c of [...project.components].sort((a,b)=>Number(a.type==='led')-Number(b.type==='led'))){const t=(p:string)=>key(c.id,p);
  if(c.type==='led'){
   const a=endPath(t('A')),k=endPath(t('K')),chain=[...a.path,...k.path];
   if(!chain.length)throw new Error('RESISTOR_BYPASSED');
   if(chain.some(r=>used.has(r.id)))throw new Error('UNSUPPORTED_TOPOLOGY');chain.forEach(r=>used.add(r.id));
   const e=electrical(chain,ledForwardVoltage(String(c.properties.color??'red')),c.id);
   const ap=gpio.find(p=>a.end===key(mcu.id,p)),kp=gpio.find(p=>k.end===key(mcu.id,p));
   if(ap&&k.end===ground)outputs.push({id:c.id,type:'led',pin:ap,electrical:e});
   else if(a.end===vcc&&kp)outputs.push({id:c.id,type:'led',pin:kp,activeLow:true,electrical:e});
   else if(a.end===vcc&&k.end===ground)outputs.push({id:c.id,type:'led',pin:'5V',electrical:e});
   else if(a.end===ground||k.end===vcc)throw new Error('REVERSED_LED');
   else throw new Error('UNSUPPORTED_TOPOLOGY');
  }else if(c.type==='battery9v'){
   if(Number(c.properties.internalResistanceOhms??0)!==0||Number(c.properties.tripCurrentMa??0)!==0)throw new Error('DC_POWER_PROFILE_ONLY:'+c.id);
   allow(t('-'),ground,'BATTERY_WIRING');allow(t('+'),key(mcu.id,'VIN'),'BATTERY_WIRING');
  }else if(c.type==='lcd1602'||c.type==='lcd2004'){
   power(c.id,'VDD','VSS');allow(t('RW'),ground,'LCD_WIRING');allow(t('VO'),ground,'LCD_WIRING');
   const rs=digital(t('RS'),'LCD_WIRING'),enable=digital(t('E'),'LCD_WIRING'),data=['D4','D5','D6','D7'].map(p=>digital(t(p),'LCD_WIRING'));
   if(new Set([rs,enable,...data]).size!==6)throw new Error('LCD_WIRING');
   if(['D0','D1','D2','D3'].some(p=>terminals.has(t(p))))throw new Error('LCD_4BIT_ONLY');
   const backlight=terminals.has(t('A'));if(backlight){allow(t('A'),vcc,'LCD_WIRING');allow(t('K'),ground,'LCD_WIRING');}else if(terminals.has(t('K')))allow(t('K'),ground,'LCD_WIRING');
   displays.push({id:c.id,columns:c.type==='lcd1602'?16:20,rows:c.type==='lcd1602'?2:4,rs,enable,data,backlight});
  }else if(c.type==='rgb-led'||c.type==='seven-segment'){
   allow(t('COM'),ground,'SEGMENT_WIRING');
   const channels=c.type==='rgb-led'?['R','G','B']:['A','B','C','D','E','F','G','DP'];
   for(const [channel,pin]of channels.entries())if(terminals.has(t(pin))){
    const a=endPath(t(pin));if(!a.path.length)throw new Error('RESISTOR_BYPASSED');
    if(a.path.some(r=>used.has(r.id)))throw new Error('UNSUPPORTED_TOPOLOGY');a.path.forEach(r=>used.add(r.id));
    const gpioPin=gpio.find(p=>a.end===key(mcu.id,p));if(!gpioPin)throw new Error('SEGMENT_WIRING');
    outputs.push({id:c.id,type:c.type,pin:gpioPin,channel,electrical:electrical(a.path,c.type==='rgb-led'?ledForwardVoltage(['red','green','blue'][channel]):2,c.id)});
   }
  }else if(['button','button-mini','switch'].includes(c.type)){
   const [signal,gnd]=same(t('1'),ground)?[t('2'),t('1')]:[t('1'),t('2')];allow(gnd,ground,'FLOATING_BUTTON');const pin=digital(signal,'FLOATING_BUTTON');
   inputs.push({id:c.id,pin,mode:0,initial:c.type==='switch'&&c.properties.closed===true});
  }else if(c.type==='dht22'){
   power(c.id);const pin=digital(t('DATA'),'SENSOR_SIGNAL');claim(t('DATA'),c.id,'INPUT_MODEL_CONFLICT');
   const values=sceneValues(c);dht22.push({id:c.id,pin,temperatureC:Number(values.temperatureC??c.properties.temperatureC??24),humidityPercent:Number(values.humidityPercent??c.properties.humidityPercent??50)});
  }else if(c.type==='mq2'){
   const supply=power(c.id),value=Number(sceneValues(c).value??c.properties.value??200),threshold=Number(c.properties.threshold??512);
   let connected=false;
   if(terminals.has(t('AO'))){const channel=channels.findIndex(p=>same(t('AO'),key(mcu.id,p)));if(channel<0)throw new Error('SENSOR_SIGNAL');allow(t('AO'),key(mcu.id,'A'+channel));claim(t('AO'),c.id,'ANALOG_DRIVER_CONFLICT');analog.push({id:c.id,kind:1,channel,supply,value});connected=true;}
   if(terminals.has(t('DO'))){const pin=digital(t('DO'),'SENSOR_SIGNAL');claim(t('DO'),c.id,'INPUT_MODEL_CONFLICT');gas.push({id:c.id,pin,value,threshold});connected=true;}
   if(!connected)throw new Error('SENSOR_SIGNAL');
  }else if(c.type==='ultrasonic'){
   power(c.id);const trigger=digital(t('TRIG'),'ULTRASONIC_WIRING'),echo=digital(t('ECHO'),'ULTRASONIC_WIRING');
   if(trigger===echo)throw new Error('ULTRASONIC_WIRING');
   claim(t('ECHO'),c.id,'INPUT_MODEL_CONFLICT');
   const scene=rangeSceneFor(project);
   ultrasonic.push({id:c.id,trigger,echo,distanceCm:scene?.enabled?measureScene(c,scene).distanceCm:c.properties.distanceCm??50});
  }else if(c.type==='pir'){
   power(c.id);const pin=digital(t('OUT'),'FLOATING_BUTTON');claim(t('OUT'),c.id,'INPUT_MODEL_CONFLICT');inputs.push({id:c.id,pin,mode:scene?.enabled?2:1,initial:scene?.enabled?false:c.properties.motion===true});
  }else if(temperatureTypes.includes(c.type as any)){
   const supply=power(c.id,'VCC','GND',true);if(c.type==='lm35'&&supply<4000)throw new Error('SENSOR_SUPPLY_RANGE:'+c.id);
   const channel=channels.findIndex(p=>same(t('OUT'),key(mcu.id,p)));if(channel<0)throw new Error('SENSOR_SIGNAL:'+c.id);
   allow(t('OUT'),key(mcu.id,'A'+channel));claim(t('OUT'),c.id,'ANALOG_DRIVER_CONFLICT');
   analog.push({id:c.id,kind:3,temperatureType:c.type,channel,supply,value:Number(sceneValues(c).temperatureC??c.properties.temperatureC??25)});
  }else if(c.type==='potentiometer'||c.type==='slide-pot'||c.type==='photoresistor'){
   const supply=power(c.id,'VCC','GND',true),channel=channels.findIndex(p=>same(t('SIG'),key(mcu.id,p)));if(channel<0)throw new Error('SENSOR_SIGNAL');
   allow(t('SIG'),key(mcu.id,'A'+channel));claim(t('SIG'),c.id,'ANALOG_DRIVER_CONFLICT');
   analog.push({id:c.id,kind:c.type!=='photoresistor'?1:2,channel,supply,value:c.type!=='photoresistor'?c.properties.value??512:sceneValues(c).lux??c.properties.lux??500});
  }else if(c.type==='buzzer'){allow(t('NEG'),ground);outputs.push({id:c.id,type:'buzzer',pin:digital(t('POS'),'UNSUPPORTED_TOPOLOGY')});
  }else if(c.type==='servo'||c.type==='relay'){power(c.id,c.type==='servo'?'V+':'VCC');outputs.push({id:c.id,type:c.type,pin:digital(t(c.type==='servo'?'PWM':'IN'))});
  }else if(c.type==='a4988'){
   power(c.id,'VDD');allow(t('GND2'),ground,'SENSOR_POWER');
   const supply=project.components.find(s=>s.type==='supply12'&&same(t('VMOT'),key(s.id,'+')));if(!supply)throw new Error('SENSOR_POWER');
   usedSupplies.add(supply.id);allow(t('VMOT'),key(supply.id,'+'));allow(key(supply.id,'-'),ground,'SENSOR_POWER');
   for(const p of ['RESET','SLEEP'])allow(t(p),vcc,'ACTUATOR_WIRING');
   const pin=digital(t('STEP')),direction=digital(t('DIR'));if(pin===direction)throw new Error('ACTUATOR_WIRING');
   const motor=project.components.find(m=>m.type==='stepper'&&same(t('1B'),key(m.id,'B-')));if(!motor||usedMotors.has(motor.id))throw new Error('MOTOR_DRIVER_REQUIRED');
   for(const [a,b]of [['1B','B-'],['1A','B+'],['2A','A+'],['2B','A-']])allow(t(a),key(motor.id,b),'ACTUATOR_WIRING');usedMotors.add(motor.id);
   let mode=0;for(const [i,p]of ['MS1','MS2','MS3'].entries()){if(same(t(p),vcc)){allow(t(p),vcc);mode|=1<<i;}else if(same(t(p),ground))allow(t(p),ground);}
   const divisor=({0:1,1:2,2:4,3:8,7:16} as Record<number,number>)[mode];if(!divisor)throw new Error('INVALID_MICROSTEP_MODE');
   let enabled=true;if(same(t('ENABLE'),vcc)){enabled=false;allow(t('ENABLE'),vcc);}else if(same(t('ENABLE'),ground))allow(t('ENABLE'),ground);
   outputs.push({id:motor.id,type:'stepper',pin,direction,divisor,enabled});
  }
 }
 for(const i of inputs)if(i.mode===0&&drivers.has(nets.find(key(mcu.id,i.pin))))throw new Error('INPUT_MODEL_CONFLICT');
 if(resistors.some(c=>!used.has(c.id)))throw new Error('MISSING_COMPONENT');
 if(project.components.some(c=>c.type==='stepper'&&!usedMotors.has(c.id)||c.type==='supply12'&&!usedSupplies.has(c.id)))throw new Error('MOTOR_DRIVER_REQUIRED');
 // Reject any extra conductive connection that no model accounts for. This also
 // prevents silently treating wired relay contacts or motor coils as generic loads.
 const groups=new Map<string,string>();
 for(const t of terminals){const root=nets.find(t),previous=groups.get(root);if(previous&&!accepted.same(previous,t))throw new Error('UNSUPPORTED_TOPOLOGY');groups.set(root,t);}
 for(const sensor of ultrasonic)if(drivers.has(nets.find(key(mcu.id,sensor.trigger))))throw new Error('INPUT_MODEL_CONFLICT');
 return {project,outputs,inputs,analog,displays,ultrasonic,dht22,gas};
}

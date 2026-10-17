import {parseProject,type Project} from '../../project-schema/src/storage.ts';
import {isCodeFree} from '../../project-schema/src/boards.ts';
import {ledForwardVoltage} from '../../project-schema/src/electrical-models.ts';
import profile from '../../project-schema/uno-profile.json' with {type:'json'};

export const DC_MODEL_REVISION='dc-circuit-v4';
// Generic demonstration motor, not vendor ratings. SI units; inductance omitted.
export const MOTOR={resistance:18,constant:0.02,inertia:0.00002,damping:0.00001};
type Branch={id:string;type:'dc-motor'|'resistor'|'led'|'buzzer'|'source-resistance';a:string;b:string;resistance:number;rating:number;forwardV?:number;loadTorque?:number};
export type Reading={id:string;voltageV:number;currentMa:number;powerW?:number;lossW?:number;torqueMNm?:number;stalled?:number;rpm?:number;angle?:number;lit?:number;active?:number;brightness?:number};
export type ElectricalSnapshot={terminals:Record<string,{voltageV:number;reference:string}>;branches:Reading[]};

export class DcCircuit {
 readonly project:Project;
 readonly contacts=new Map<string,boolean>();
 private speed=new Map<string,number>();private angle=new Map<string,number>();
 private branches:Branch[]=[];private fixed=new Map<string,number>();private nodes:string[]=[];
 private terminalNodes=new Map<string,string>();private references=new Map<string,string>();
 private latest:{voltages:Map<string,number>;branches:Reading[]}|undefined;
 private supply!:{id:string;plus:string;minus:string;internal:string;resistance:number;tripMa:number};
 measurements(pins?:string[]):ElectricalSnapshot|undefined{
  const last=this.latest;if(!last)return;
  const nodes=pins?pins.filter(pin=>this.terminalNodes.has(pin)).map(pin=>[pin,this.terminalNodes.get(pin)!]as const):[...this.terminalNodes];
  return{terminals:Object.fromEntries(nodes.map(([pin,node])=>[pin,{voltageV:last.voltages.get(node)??0,reference:this.references.get(node)??'floating:'+node}])),branches:last.branches};
 }
 constructor(raw:unknown){
  this.project=parseProject(raw);if(!isCodeFree(this.project))throw new Error('DC_PROJECT_REQUIRED');
  const supported=new Set(['battery9v','dc-motor','switch','button','button-mini','resistor','breadboard','text','led','buzzer']);
  for(const c of this.project.components)if(!supported.has(c.type))throw new Error('DC_MODEL_UNAVAILABLE:'+c.type);
  if(this.project.components.filter(c=>c.type==='battery9v').length!==1)throw new Error('DC_BATTERY_REQUIRED');
  if(this.project.components.filter(c=>['resistor','dc-motor','led','buzzer'].includes(c.type)).length>64)throw new Error('DC_NETWORK_LIMIT');
  this.reset();
 }
 reset(){
  this.contacts.clear();this.speed.clear();this.angle.clear();
  for(const c of this.project.components){if(['switch','button','button-mini'].includes(c.type))this.contacts.set(c.id,c.type==='switch'&&c.properties.closed===true);if(c.type==='dc-motor'){this.speed.set(c.id,0);this.angle.set(c.id,0);}}
  this.rebuild();
 }
 contact(id:string,closed:boolean){if(!this.contacts.has(id)||typeof closed!=='boolean')throw new Error('INVALID_INPUT');this.contacts.set(id,closed);this.rebuild();}
 private rebuild(){
  this.latest=undefined;this.references.clear();this.terminalNodes.clear();
  const parent=new Map<string,string>(),components=new Map(this.project.components.map(c=>[c.id,c]));
  const root=(k:string):string=>{let r=k;while(parent.has(r))r=parent.get(r)!;while(parent.has(k)){const next=parent.get(k)!;parent.set(k,r);k=next;}return r;};
  const join=(a:string,b:string)=>{a=root(a);b=root(b);if(a!==b)parent.set(a,b);};
  const terminal=(id:string,pin:string)=>components.get(id)?.type==='breadboard'?id+':'+('abcde'.includes(pin[0])?'top':'bottom')+pin.slice(1):id+':'+pin;
  for(const w of this.project.wires)join(terminal(w.from.componentId,w.from.pinId),terminal(w.to.componentId,w.to.pinId));
  for(const [id,closed]of this.contacts)if(closed)join(id+':1',id+':2');
  const battery=this.project.components.find(c=>c.type==='battery9v')!,plus=root(battery.id+':+'),minus=root(battery.id+':-');
  if(plus===minus)throw new Error('DC_BATTERY_SHORT:'+battery.id);
  const resistance=Number(battery.properties.internalResistanceOhms??0),internal=resistance>0?'@battery-source':plus;
  this.supply={id:battery.id,plus,minus,internal,resistance,tripMa:Number(battery.properties.tripCurrentMa??0)};
  this.fixed=new Map([[minus,0],[internal,9]]);this.branches=[];
  for(const c of this.project.components)for(const pin of (profile.pins as Record<string,string[]>)[c.type]??[])this.terminalNodes.set(c.id+':'+pin,root(terminal(c.id,pin)));
  this.references.set(minus,'supply');this.references.set(plus,'supply');
  for(const c of this.project.components){
   if(c.type==='dc-motor'){
    this.branches.push({id:c.id,type:'dc-motor',a:root(c.id+':+'),b:root(c.id+':-'),resistance:MOTOR.resistance,rating:0,loadTorque:Number(c.properties.loadTorqueMNm??0)/1000});
   }else if(c.type==='resistor'){
    this.branches.push({id:c.id,type:'resistor',a:root(c.id+':1'),b:root(c.id+':2'),resistance:Number(c.properties.resistanceOhms),rating:Number(c.properties.powerWatts??0.25)});
   }else if(c.type==='led'){
    const vf=ledForwardVoltage(String(c.properties.color??'red'));
    this.branches.push({id:c.id,type:'led',a:root(c.id+':A'),b:root(c.id+':K'),resistance:15,rating:0.02,forwardV:vf});
   }else if(c.type==='buzzer'){
    this.branches.push({id:c.id,type:'buzzer',a:root(c.id+':POS'),b:root(c.id+':NEG'),resistance:100,rating:0.25});
   }
  }
  if(resistance>0)this.branches.push({id:battery.id,type:'source-resistance',a:internal,b:plus,resistance,rating:0});
  const adjacency=new Map<string,Set<string>>();
  for(const {a,b}of this.branches){if(!adjacency.has(a))adjacency.set(a,new Set());if(!adjacency.has(b))adjacency.set(b,new Set());adjacency.get(a)!.add(b);adjacency.get(b)!.add(a);}
  const seen=new Set<string>();
  // Give each floating island an arbitrary reference; no source is invented.
  for(const start of adjacency.keys())if(!seen.has(start)){const pending=[start],island:string[]=[];while(pending.length){const n=pending.pop()!;if(seen.has(n))continue;seen.add(n);island.push(n);for(const next of adjacency.get(n)??[])pending.push(next);}const powered=island.some(n=>this.fixed.has(n));if(!powered)this.fixed.set(start,0);for(const n of island)this.references.set(n,powered?'supply':'floating:'+start);}
  this.nodes=[...adjacency.keys()].filter(n=>!this.fixed.has(n));
 }
 step(dt:number):Reading[]{
  if(!Number.isFinite(dt)||dt<0||dt>0.001)throw new Error('DC_TIMESTEP');
  let activeLeds=new Set<string>();
  const solve=(conductanceLeds:Set<string>)=>{
   const index=new Map(this.nodes.map((n,i)=>[n,i])),count=this.nodes.length;
   const rows=Array.from({length:count},()=>new Float64Array(count+1));
   for(const b of this.branches){
    let g=0,emf=0;
    if(b.type==='dc-motor'){g=1/b.resistance;emf=MOTOR.constant*this.speed.get(b.id)!;}
    else if(b.type==='resistor'||b.type==='buzzer'||b.type==='source-resistance'){g=1/b.resistance;}
    else if(b.type==='led'){
     if(conductanceLeds.has(b.id)){g=1/b.resistance;emf=b.forwardV!;}
     else{g=1e-9;emf=0;}
    }
    for(const [a,other,sign]of [[b.a,b.b,1],[b.b,b.a,-1]]as const){
     const i=index.get(a);if(i===undefined)continue;
     rows[i][i]+=g;
     const j=index.get(other);if(j!==undefined)rows[i][j]-=g;else rows[i][count]+=g*this.fixed.get(other)!;
     rows[i][count]+=sign*g*emf;
    }
   }
   for(let col=0;col<count;col++){
    let pivot=col;for(let i=col+1;i<count;i++)if(Math.abs(rows[i][col])>Math.abs(rows[pivot][col]))pivot=i;
    if(Math.abs(rows[pivot][col])<1e-12)throw new Error('DC_SINGULAR');[rows[col],rows[pivot]]=[rows[pivot],rows[col]];
    for(let i=col+1;i<count;i++){const factor=rows[i][col]/rows[col][col];for(let j=col;j<=count;j++)rows[i][j]-=factor*rows[col][j];}
   }
   const voltages=new Map(this.fixed),solution=new Float64Array(count);
   for(let i=count-1;i>=0;i--){let v=rows[i][count];for(let j=i+1;j<count;j++)v-=rows[i][j]*solution[j];solution[i]=v/rows[i][i];if(!Number.isFinite(solution[i]))throw new Error('DC_SINGULAR');voltages.set(this.nodes[i],solution[i]);}
   return voltages;
  };
  let voltages=solve(activeLeds);
  // Active-set solve for the piecewise-linear diode model. Never publish an
  // unconverged network: it can violate Kirchhoff's current law at junctions.
  const iterationLimit=16+2*this.branches.filter(b=>b.type==='led').length;
  let converged=false;
  for(let iter=0;iter<iterationLimit;iter++){
   let changed=false;
   for(const b of this.branches){
    if(b.type==='led'){
     const vDrop=voltages.get(b.a)!-voltages.get(b.b)!;
     const on=vDrop>b.forwardV!+1e-10;
     if(on!==activeLeds.has(b.id)){if(on)activeLeds.add(b.id);else activeLeds.delete(b.id);changed=true;}
    }
   }
   if(!changed){converged=true;break;}
   voltages=solve(activeLeds);
  }
  if(!converged)throw new Error('DC_CONVERGENCE');
  const currents=new Map(this.branches.map(b=>{const v=voltages.get(b.a)!-voltages.get(b.b)!;return[b.id,b.type==='dc-motor'?(v-MOTOR.constant*this.speed.get(b.id)!)/b.resistance:b.type==='led'?Math.max(0,(v-b.forwardV!)/b.resistance):v/b.resistance];}));
  const supplyCurrent=this.supply.resistance>0?currents.get(this.supply.id)!:this.branches.reduce((sum,b)=>sum+(b.a===this.supply.plus?currents.get(b.id)!:0)-(b.b===this.supply.plus?currents.get(b.id)!:0),0);
  if(this.supply.tripMa>0&&Math.abs(supplyCurrent)*1000>this.supply.tripMa+1e-6)throw new Error('DC_SUPPLY_OVERCURRENT:'+this.supply.id+':'+(Math.abs(supplyCurrent)*1000).toFixed(2)+':'+this.supply.tripMa);
  const nextSpeed=new Map(this.speed),nextAngle=new Map(this.angle);
  const readings:Reading[]=this.branches.filter(b=>b.type!=='source-resistance').map(b=>{
   const voltageV=voltages.get(b.a)!-voltages.get(b.b)!;
   if(b.type==='resistor'){
    const current=voltageV/b.resistance,powerW=current*current*b.resistance;
    if(powerW>b.rating+1e-9)throw new Error('RESISTOR_POWER:'+b.id);
    return{id:b.id,voltageV,currentMa:current*1000,powerW};
   }
   if(b.type==='dc-motor'){
    const omega=this.speed.get(b.id)??0,current=(voltageV-MOTOR.constant*omega)/b.resistance;
    const torque=MOTOR.constant*current-MOTOR.damping*omega,load=b.loadTorque??0;
    // Opposing constant load with static holding at zero, never energy injection.
    const net=Math.abs(omega)<1e-12?Math.sign(torque)*Math.max(0,Math.abs(torque)-load):torque-Math.sign(omega)*load;
    let speed=omega+dt*net/MOTOR.inertia;
    if(omega!==0&&Math.sign(speed)!==Math.sign(omega)&&Math.abs(torque)<=load)speed=0;
    const angle=((this.angle.get(b.id)!+speed*dt*180/Math.PI)%360+360)%360;
    nextSpeed.set(b.id,speed);nextAngle.set(b.id,angle);
    return{id:b.id,voltageV,currentMa:current*1000,rpm:speed*60/(2*Math.PI),angle,powerW:voltageV*current,lossW:current*current*b.resistance,torqueMNm:MOTOR.constant*current*1000,stalled:Math.abs(speed)<1e-9&&Math.abs(current)>1e-6&&load>=Math.abs(MOTOR.constant*current)?1:0};
   }
   if(b.type==='led'){
    const current=activeLeds.has(b.id)?Math.max(0,(voltageV-b.forwardV!)/b.resistance):0;
    // Below 1 microamp, suppress visual light from the solver's off-state
    // regularization conductance (1 nS); electrical current remains available.
    const on=current>1e-6;
    const currentMa=current*1000;
    if(currentMa>20+1e-9)throw new Error('LED_OVERCURRENT:'+b.id);
    const brightness=on?Math.min(1,currentMa/20):0;
    return{id:b.id,voltageV,currentMa,powerW:voltageV*current,lit:on?1:0,brightness};
   }
   const current=voltageV/b.resistance;
   return{id:b.id,voltageV,currentMa:current*1000,powerW:voltageV*current,active:voltageV>3?1:0};
  });
  const terminalVoltage=voltages.get(this.supply.plus)!-voltages.get(this.supply.minus)!;
  readings.push({id:this.supply.id,voltageV:terminalVoltage,currentMa:supplyCurrent*1000,powerW:terminalVoltage*supplyCurrent,lossW:supplyCurrent*supplyCurrent*this.supply.resistance});
  // Commit dynamics only after every electrical/rating check succeeds.
  this.speed=nextSpeed;this.angle=nextAngle;
  this.latest={voltages,branches:readings};
  return readings;
 }
}

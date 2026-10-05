import {parseProject,type Project} from '../../project-schema/src/storage.ts';
import {isCodeFree} from '../../project-schema/src/boards.ts';
import {ledForwardVoltage} from '../../project-schema/src/electrical-models.ts';

export const DC_MODEL_REVISION='dc-circuit-v2';
// Generic demonstration motor, not vendor ratings. SI units; inductance omitted.
export const MOTOR={resistance:18,constant:0.02,inertia:0.00002,damping:0.00001};
type Branch={id:string;type:'dc-motor'|'resistor'|'led'|'buzzer';a:string;b:string;resistance:number;rating:number;forwardV?:number};
export type Reading={id:string;voltageV:number;currentMa:number;powerW?:number;rpm?:number;angle?:number;lit?:number;active?:number;brightness?:number};

export class DcCircuit {
 readonly project:Project;
 readonly contacts=new Map<string,boolean>();
 private speed=new Map<string,number>();private angle=new Map<string,number>();
 private branches:Branch[]=[];private fixed=new Map<string,number>();private nodes:string[]=[];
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
  const parent=new Map<string,string>(),components=new Map(this.project.components.map(c=>[c.id,c]));
  const root=(k:string):string=>{let r=k;while(parent.has(r))r=parent.get(r)!;while(parent.has(k)){const next=parent.get(k)!;parent.set(k,r);k=next;}return r;};
  const join=(a:string,b:string)=>{a=root(a);b=root(b);if(a!==b)parent.set(a,b);};
  const terminal=(id:string,pin:string)=>components.get(id)?.type==='breadboard'?id+':'+('abcde'.includes(pin[0])?'top':'bottom')+pin.slice(1):id+':'+pin;
  for(const w of this.project.wires)join(terminal(w.from.componentId,w.from.pinId),terminal(w.to.componentId,w.to.pinId));
  for(const [id,closed]of this.contacts)if(closed)join(id+':1',id+':2');
  const battery=this.project.components.find(c=>c.type==='battery9v')!,plus=root(battery.id+':+'),minus=root(battery.id+':-');
  if(plus===minus)throw new Error('DC_BATTERY_SHORT:'+battery.id);
  this.fixed=new Map([[minus,0],[plus,9]]);this.branches=[];
  for(const c of this.project.components){
   if(c.type==='dc-motor'){
    this.branches.push({id:c.id,type:'dc-motor',a:root(c.id+':+'),b:root(c.id+':-'),resistance:MOTOR.resistance,rating:0});
   }else if(c.type==='resistor'){
    this.branches.push({id:c.id,type:'resistor',a:root(c.id+':1'),b:root(c.id+':2'),resistance:Number(c.properties.resistanceOhms),rating:Number(c.properties.powerWatts??0.25)});
   }else if(c.type==='led'){
    const vf=ledForwardVoltage(String(c.properties.color??'red'));
    this.branches.push({id:c.id,type:'led',a:root(c.id+':A'),b:root(c.id+':K'),resistance:15,rating:0.02,forwardV:vf});
   }else if(c.type==='buzzer'){
    this.branches.push({id:c.id,type:'buzzer',a:root(c.id+':POS'),b:root(c.id+':NEG'),resistance:100,rating:0.25});
   }
  }
  const adjacency=new Map<string,Set<string>>();
  for(const {a,b}of this.branches){if(!adjacency.has(a))adjacency.set(a,new Set());if(!adjacency.has(b))adjacency.set(b,new Set());adjacency.get(a)!.add(b);adjacency.get(b)!.add(a);}
  const seen=new Set<string>();
  // Give each floating island an arbitrary reference; no source is invented.
  for(const start of adjacency.keys())if(!seen.has(start)){const pending=[start],island:string[]=[];while(pending.length){const n=pending.pop()!;if(seen.has(n))continue;seen.add(n);island.push(n);for(const next of adjacency.get(n)??[])pending.push(next);}if(!island.some(n=>this.fixed.has(n)))this.fixed.set(start,0);}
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
    else if(b.type==='resistor'||b.type==='buzzer'){g=1/b.resistance;}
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
  for(let iter=0;iter<3;iter++){
   let changed=false;
   for(const b of this.branches){
    if(b.type==='led'){
     const vDrop=voltages.get(b.a)!-voltages.get(b.b)!;
     const on=vDrop>b.forwardV!;
     if(on!==activeLeds.has(b.id)){if(on)activeLeds.add(b.id);else activeLeds.delete(b.id);changed=true;}
    }
   }
   if(!changed)break;
   voltages=solve(activeLeds);
  }
  return this.branches.map(b=>{
   const voltageV=voltages.get(b.a)!-voltages.get(b.b)!;
   if(b.type==='resistor'){
    const current=voltageV/b.resistance,powerW=current*current*b.resistance;
    if(powerW>b.rating+1e-9)throw new Error('RESISTOR_POWER:'+b.id);
    return{id:b.id,voltageV,currentMa:current*1000,powerW};
   }
   if(b.type==='dc-motor'){
    const omega=this.speed.get(b.id)??0,current=(voltageV-MOTOR.constant*omega)/b.resistance;
    const speed=omega+dt*(MOTOR.constant*current-MOTOR.damping*omega)/MOTOR.inertia;
    const angle=((this.angle.get(b.id)!+speed*dt*180/Math.PI)%360+360)%360;
    this.speed.set(b.id,speed);this.angle.set(b.id,angle);
    return{id:b.id,voltageV,currentMa:current*1000,rpm:speed*60/(2*Math.PI),angle};
   }
   if(b.type==='led'){
    const on=voltageV>b.forwardV!,current=on?(voltageV-b.forwardV!)/b.resistance:0;
    const currentMa=current*1000;
    if(currentMa>20+1e-9)throw new Error('LED_OVERCURRENT:'+b.id);
    const brightness=on?Math.min(1,Math.max(0.1,currentMa/20)):0;
    return{id:b.id,voltageV,currentMa,lit:on?1:0,brightness};
   }
   const current=Math.max(0,voltageV/b.resistance);
   return{id:b.id,voltageV,currentMa:current*1000,active:voltageV>3?1:0};
  });
 }
}

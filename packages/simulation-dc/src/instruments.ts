import type {Project} from '../../project-schema/src/storage.ts';
import profile from '../../project-schema/uno-profile.json' with {type:'json'};
import {MOTOR,type ElectricalSnapshot} from './circuit.ts';

export type MeterReading={value?:number;label:string;detail:string;connected?:boolean};
export function terminalOptions(project:Project){
 return project.components.flatMap(c=>((profile.pins as Record<string,string[]>)[c.type]??[]).map(pin=>({value:c.id+':'+pin,label:c.id+' · '+pin})));
}
export function voltageReading(snapshot:ElectricalSnapshot|undefined,red:string,black:string):MeterReading{
 if(!red||!black)return{label:'Connect probes',detail:'Choose a red test point and a black reference point.'};
 const a=snapshot?.terminals[red],b=snapshot?.terminals[black];
 if(!a||!b)return{label:'No sample',detail:'Run a supported code-free DC circuit to measure voltage.'};
 if(a.reference!==b.reference)return{label:'Floating',detail:'These points have no common electrical reference. Their voltage difference is undefined.'};
 return{value:a.voltageV-b.voltageV,label:'DC voltage',detail:'Red minus black · ideal high-impedance probes.'};
}

/** Offline passive-network test: sources and semiconductor internals are excluded. */
export function continuityReading(project:Project,red:string,black:string):MeterReading{
 const pins=new Set(terminalOptions(project).map(p=>p.value));
 if(!pins.has(red)||!pins.has(black))return{label:'Connect probes',detail:'Choose two valid circuit terminals.'};
 const components=new Map(project.components.map(c=>[c.id,c])),parents=new Map<string,string>();
 const key=(id:string,pin:string)=>components.get(id)?.type==='breadboard'?id+':'+('abcde'.includes(pin[0])?'top':'bottom')+pin.slice(1):id+':'+pin;
 const root=(v:string):string=>{let r=v;while(parents.has(r))r=parents.get(r)!;while(parents.has(v)){const next=parents.get(v)!;parents.set(v,r);v=next;}return r;};
 const join=(a:string,b:string)=>{a=root(a);b=root(b);if(a!==b)parents.set(a,b);};
 for(const w of project.wires)join(key(w.from.componentId,w.from.pinId),key(w.to.componentId,w.to.pinId));
 for(const c of project.components)if(c.type==='switch'&&c.properties.closed===true)join(c.id+':1',c.id+':2');
 const endpoint=(v:string)=>{const [id,pin]=v.split(':');return root(key(id,pin));};
 const a=endpoint(red),b=endpoint(black);
 const detail='Offline test: sources isolated; wires, breadboard strips, saved switch positions, resistors, motor and inductor winding resistances. Semiconductors and module internals excluded. Continuity threshold: 30 Ω.';
 if(a===b)return{value:0,label:'Continuity',connected:true,detail};
 const branches=project.components.filter(c=>['resistor','dc-motor','inductor'].includes(c.type)).map(c=>({a:root(c.id+':'+(c.type==='dc-motor'?'+':'1')),b:root(c.id+':'+(c.type==='dc-motor'?'-':'2')),r:c.type==='resistor'?Number(c.properties.resistanceOhms):c.type==='inductor'?Number(c.properties.seriesResistanceOhms??.1):Number(c.properties.windingResistanceOhms??MOTOR.resistance)})).filter(e=>e.a!==e.b);
 const adjacency=new Map<string,Set<string>>();
 for(const e of branches){if(!adjacency.has(e.a))adjacency.set(e.a,new Set());if(!adjacency.has(e.b))adjacency.set(e.b,new Set());adjacency.get(e.a)!.add(e.b);adjacency.get(e.b)!.add(e.a);}
 const seen=new Set<string>(),pending=[a];while(pending.length){const n=pending.pop()!;if(seen.has(n))continue;seen.add(n);for(const next of adjacency.get(n)??[])pending.push(next);}
 if(!seen.has(b))return{label:'OL',connected:false,detail:'No modeled passive path. '+detail};
 const nodes=[...seen].filter(n=>n!==a&&n!==b);
 if(nodes.length>128)return{label:'Network limit',detail:'Continuity supports up to 128 internal passive nodes.'};
 const index=new Map(nodes.map((n,i)=>[n,i])),rows=nodes.map(()=>new Float64Array(nodes.length+1));
 for(const e of branches){if(!seen.has(e.a))continue;const g=1/e.r;for(const [n,other]of [[e.a,e.b],[e.b,e.a]]){const i=index.get(n);if(i===undefined)continue;rows[i][i]+=g;const j=index.get(other);if(j!==undefined)rows[i][j]-=g;else if(other===a)rows[i][nodes.length]+=g;}}
 for(let col=0;col<nodes.length;col++){let pivot=col;for(let i=col+1;i<nodes.length;i++)if(Math.abs(rows[i][col])>Math.abs(rows[pivot][col]))pivot=i;if(Math.abs(rows[pivot][col])<1e-15)return{label:'Unresolved',detail:'Passive network is numerically ill-conditioned.'};[rows[col],rows[pivot]]=[rows[pivot],rows[col]];for(let i=col+1;i<nodes.length;i++){const f=rows[i][col]/rows[col][col];for(let j=col;j<=nodes.length;j++)rows[i][j]-=f*rows[col][j];}}
 const v=new Map([[a,1],[b,0]]);for(let i=nodes.length-1;i>=0;i--){let s=rows[i][nodes.length];for(let j=i+1;j<nodes.length;j++)s-=rows[i][j]*v.get(nodes[j])!;v.set(nodes[i],s/rows[i][i]);}
 let current=0;for(const e of branches){if(e.a===a)current+=(1-v.get(e.b)!)/e.r;if(e.b===a)current+=(1-v.get(e.a)!)/e.r;}
 const resistance=1/current;
 if(!Number.isFinite(resistance)||resistance<0)return{label:'Unresolved',detail:'This passive network could not be measured.'};
 return{value:resistance,label:resistance<=30+1e-9?'Continuity':'High resistance',connected:resistance<=30+1e-9,detail};
}

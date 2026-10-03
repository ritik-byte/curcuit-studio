import type {Project} from './storage.ts';
import {parts} from './catalog.ts';
export const PCB_KEY='circuit-studio:pcb';
export type Point={x:number;y:number};
export type PadRef={componentId:string;pinId:string};
export type Placement=Point&{rotation:number;footprint:'concept'|'header-2.54'|'axial-10.16'|'led-2.54'};
export type Track={id:string;from:PadRef;to:PadRef;layer:'top'|'bottom';width:number;points:Point[]};
export type Pcb={version:1;width:number;height:number;clearance:number;placements:Record<string,Placement>;tracks:Track[]};
export const padKey=(p:PadRef)=>p.componentId+':'+p.pinId;
export function validPcb(v:unknown):v is Pcb{
  if(!v||typeof v!=='object')return false;const p=v as Pcb;
  const n=(v:unknown,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
  const point=(v:Point)=>v&&n(v.x,-1000,1000)&&n(v.y,-1000,1000);
  const ref=(v:PadRef)=>v&&typeof v.componentId==='string'&&/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(v.componentId)&&typeof v.pinId==='string'&&v.pinId.length<=30;
  if(p.version!==1||!n(p.width,20,500)||!n(p.height,20,500)||!n(p.clearance,.1,5)||!p.placements||Array.isArray(p.placements)||typeof p.placements!=='object'||Object.keys(p.placements).length>500||!Array.isArray(p.tracks)||p.tracks.length>2000)return false;
  if(!Object.entries(p.placements).every(([id,v])=>/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(id)&&point(v)&&[0,90,180,270].includes(v.rotation)&&['concept','header-2.54','axial-10.16','led-2.54'].includes(v.footprint)))return false;
  const ids=new Set<string>();return p.tracks.every(t=>{if(!t||typeof t.id!=='string'||!/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(t.id)||ids.has(t.id))return false;ids.add(t.id);return ref(t.from)&&ref(t.to)&&['top','bottom'].includes(t.layer)&&n(t.width,.15,3)&&Array.isArray(t.points)&&t.points.length<=128&&t.points.every(point);});
}
export function pcbFor(project:Project):Pcb{
  const raw=(project.extensions as Record<string,unknown>|undefined)?.[PCB_KEY];
  const p:Pcb=validPcb(raw)?structuredClone(raw):{version:1,width:160,height:100,clearance:.25,placements:{},tracks:[]};
  const active=new Set(project.components.filter(c=>c.type!=='text'&&c.type!=='breadboard').map(c=>c.id));for(const id of Object.keys(p.placements))if(!active.has(id))delete p.placements[id];
  let index=0;for(const c of project.components){if(c.type==='text'||c.type==='breadboard')continue;if(!p.placements[c.id])p.placements[c.id]={x:15+(index%5)*30,y:15+Math.floor(index/5)*40,rotation:0,footprint:'concept'};index++;}
  return p;
}
export function writePcb(project:Project,pcb:Pcb){if(!validPcb(pcb))throw new Error('INVALID_PCB');project.extensions={...project.extensions,[PCB_KEY]:pcb};}
export function netsFor(project:Project){
  const parent=new Map<string,string>();const find=(v:string):string=>{if(!parent.has(v))parent.set(v,v);const p=parent.get(v)!;if(p===v)return p;const r=find(p);parent.set(v,r);return r;};
  for(const c of project.components)for(const pin of parts[c.type]?.pins??[])find(padKey({componentId:c.id,pinId:pin}));
  for(const c of project.components)if(c.type==='breadboard')for(let column=1;column<=10;column++)for(const rows of ['abcde','fghij']){const first=find(c.id+':'+rows[0]+column);for(const row of rows.slice(1))parent.set(find(c.id+':'+row+column),first);}
  for(const w of project.wires){const a=find(padKey(w.from)),b=find(padKey(w.to));if(a!==b)parent.set(b,a);}
  const groups=new Map<string,string[]>();for(const key of parent.keys()){const r=find(key);if(!groups.has(r))groups.set(r,[]);groups.get(r)!.push(key);}
  const result=new Map<string,string>();for(const keys of groups.values()){keys.sort();for(const key of keys)result.set(key,keys[0]);}return result;
}
export function padsFor(project:Project,pcb:Pcb){
  const nets=netsFor(project);const pads:(Point&PadRef&{net:string;radius:number})[]=[];
  for(const c of project.components){const place=pcb.placements[c.id];if(!place||c.type==='text'||c.type==='breadboard')continue;const pins=parts[c.type]?.pins??[],a=place.rotation*Math.PI/180;
    pins.forEach((pin,i)=>{let x=0,y=0;if(place.footprint==='axial-10.16')x=i*10.16;else if(place.footprint==='led-2.54'||place.footprint==='header-2.54')x=i*2.54;else {const half=Math.ceil(pins.length/2);x=i<half?0:7.62;y=(i<half?i:pins.length-i-1)*2.54;}
      const ref={componentId:c.id,pinId:pin};pads.push({...ref,x:place.x+x*Math.cos(a)-y*Math.sin(a),y:place.y+x*Math.sin(a)+y*Math.cos(a),net:nets.get(padKey(ref))!,radius:.85});});
  }return pads;
}
export function routePoints(project:Project,pcb:Pcb,track:Track){const pads=padsFor(project,pcb),a=pads.find(p=>padKey(p)===padKey(track.from)),b=pads.find(p=>padKey(p)===padKey(track.to));return a&&b?[{x:a.x,y:a.y},...track.points,{x:b.x,y:b.y}]:[];}
export function addRoute(project:Project,pcb:Pcb,from:PadRef,to:PadRef,layer:'top'|'bottom',width:number,points:Point[]=[]){
  const nets=netsFor(project),a=padKey(from),b=padKey(to);if(a===b||!nets.has(a)||nets.get(a)!==nets.get(b))throw new Error('Choose two different pads on the same circuit net.');
  if(pcb.tracks.length>=2000)throw new Error('PCB track limit reached.');
  const track={id:'track-'+crypto.randomUUID(),from:{...from},to:{...to},layer,width,points:structuredClone(points)};
  if(!validPcb({...pcb,tracks:[...pcb.tracks,track]}))throw new Error('Invalid route geometry.');pcb.tracks.push(track);
}
export function airwiresFor(project:Project,pcb:Pcb){
 const pads=padsFor(project,pcb),byKey=new Map(pads.map(p=>[padKey(p),p])),parent=new Map<string,string>();
 const root=(v:string):string=>{if(!parent.has(v))parent.set(v,v);const p=parent.get(v)!;if(p===v)return v;const r=root(p);parent.set(v,r);return r;};
 for(const t of pcb.tracks){const a=byKey.get(padKey(t.from)),b=byKey.get(padKey(t.to));if(a&&b&&a.net===b.net)parent.set(root(padKey(a)),root(padKey(b)));}
 const nets=new Map<string,Map<string,typeof pads[number]>>();for(const p of pads){if(!nets.has(p.net))nets.set(p.net,new Map());nets.get(p.net)!.set(root(padKey(p)),p);}
 return [...nets.values()].flatMap(group=>{const p=[...group.values()];return p.slice(1).map(b=>({from:p[0],to:b}));});
}
function distancePointSegment(p:Point,a:Point,b:Point){const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);}
function distanceSegments(a:Point,b:Point,c:Point,d:Point){const cross=(p:Point,q:Point,r:Point)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)return 0;return Math.min(distancePointSegment(a,c,d),distancePointSegment(b,c,d),distancePointSegment(c,a,b),distancePointSegment(d,a,b));}
export type PcbIssue={code:string;message:string;severity:'error'|'warning'};
export function checkPcb(project:Project,pcb:Pcb):PcbIssue[]{
  const issues:PcbIssue[]=[],pads=padsFor(project,pcb),byKey=new Map(pads.map(p=>[padKey(p),p]));
  const push=(code:string,message:string,severity:'error'|'warning'='error')=>{if(issues.length<300)issues.push({code,message,severity});};
  const limit=()=>[...issues,{code:'CHECK_LIMIT',message:'Basic checks exceeded their complexity limit; this board has not been fully checked.',severity:'error' as const}];
  if(pads.length>5000||pcb.tracks.reduce((n,t)=>n+t.points.length+1,0)>8000)return limit();
  let comparisons=0;
  const inside=(p:Point,r:number)=>p.x-r>=0&&p.y-r>=0&&p.x+r<=pcb.width&&p.y+r<=pcb.height;
  for(const c of project.components){if(c.type==='text'||c.type==='breadboard')continue;const place=pcb.placements[c.id],pins=parts[c.type]?.pins??[];if(place?.footprint==='concept')push('UNVERIFIED_FOOTPRINT',c.id+': assign and verify a physical footprint.','warning');else if(place&&['axial-10.16','led-2.54'].includes(place.footprint)&&pins.length!==2)push('FOOTPRINT_PIN_COUNT',c.id+': this footprint requires two pins.');}
  for(const p of pads)if(!inside(p,p.radius+pcb.clearance))push('BOARD_EDGE',padKey(p)+' violates board edge clearance.');
  // Broad phase by x coordinate avoids quadratic work for sparse boards.
  const sorted=[...pads].sort((a,b)=>a.x-b.x);for(let i=0;i<sorted.length;i++)for(let j=i+1;j<sorted.length&&sorted[j].x-sorted[i].x<1.7+pcb.clearance;j++){if(++comparisons>1000000)return limit();const a=sorted[i],b=sorted[j];if(a.net!==b.net&&Math.hypot(a.x-b.x,a.y-b.y)<a.radius+b.radius+pcb.clearance)push('PAD_CLEARANCE',padKey(a)+' is too close to '+padKey(b)+'.');}
  const segments:{a:Point;b:Point;net:string;layer:string;width:number;id:string}[]=[];
  const connected=new Map<string,string>();const root=(v:string):string=>{if(!connected.has(v))connected.set(v,v);const p=connected.get(v)!;if(p===v)return v;const r=root(p);connected.set(v,r);return r;};
  for(const t of pcb.tracks){const a=byKey.get(padKey(t.from)),b=byKey.get(padKey(t.to));if(!a||!b){push('MISSING_PAD',t.id+': endpoint no longer exists.');continue;}if(a.net!==b.net){push('NET_MISMATCH',t.id+': circuit nets changed; remove or reroute this track.');continue;}connected.set(root(padKey(a)),root(padKey(b)));
    const points=[a,...t.points,b];for(let i=1;i<points.length;i++){const segment={a:points[i-1],b:points[i],net:a.net,layer:t.layer,width:t.width,id:t.id};segments.push(segment);if(!inside(segment.a,t.width/2+pcb.clearance)||!inside(segment.b,t.width/2+pcb.clearance))push('TRACK_EDGE',t.id+' violates board edge clearance.');}
  }
  for(const s of segments)for(const p of pads){if(++comparisons>1000000)return limit();if(p.net===s.net||p.x<Math.min(s.a.x,s.b.x)-p.radius-s.width/2-pcb.clearance||p.x>Math.max(s.a.x,s.b.x)+p.radius+s.width/2+pcb.clearance||p.y<Math.min(s.a.y,s.b.y)-p.radius-s.width/2-pcb.clearance||p.y>Math.max(s.a.y,s.b.y)+p.radius+s.width/2+pcb.clearance)continue;if(distancePointSegment(p,s.a,s.b)<p.radius+s.width/2+pcb.clearance)push('TRACK_PAD_CLEARANCE',s.id+' is too close to '+padKey(p)+'.');}
  const ordered=segments.sort((a,b)=>Math.min(a.a.x,a.b.x)-Math.min(b.a.x,b.b.x));for(let i=0;i<ordered.length;i++)for(let j=i+1;j<ordered.length&&Math.min(ordered[j].a.x,ordered[j].b.x)<=Math.max(ordered[i].a.x,ordered[i].b.x)+pcb.clearance+3;j++){if(++comparisons>1000000)return limit();const a=ordered[i],b=ordered[j];if(a.net!==b.net&&a.layer===b.layer&&distanceSegments(a.a,a.b,b.a,b.b)<(a.width+b.width)/2+pcb.clearance)push('TRACK_CLEARANCE',a.id+' crosses or approaches '+b.id+' on '+a.layer+'.');}
  const groups=new Map<string,string[]>();for(const p of pads){if(!groups.has(p.net))groups.set(p.net,[]);groups.get(p.net)!.push(padKey(p));}for(const [net,keys]of groups){const n=new Set(keys.map(root)).size;if(n>1)push('UNROUTED_NET',net+': '+(n-1)+' connection(s) still need routing.','warning');}
  return issues;
}
export function bomCsv(project:Project){const cell=(s:unknown)=>'"'+String(s).replaceAll('"','""')+'"';const groups=new Map<string,{name:string;refs:string[];value:string}>();for(const c of project.components){if(c.type==='text')continue;const value=JSON.stringify(c.properties),key=c.type+value,item=groups.get(key)??{name:parts[c.type]?.name??c.type,refs:[],value};item.refs.push(c.id);groups.set(key,item);}return [['References','Part','Quantity','Properties'],...[...groups.values()].map(g=>[g.refs.join(' '),g.name,g.refs.length,g.value])].map(row=>row.map(cell).join(',')).join('\r\n');}

import type {WirePoint} from './wire-geometry.ts';
export type RoutingBox={id:string;left:number;top:number;right:number;bottom:number};
export type RoutingEnd=WirePoint&{componentId:string};
const inside=(p:WirePoint,r:RoutingBox)=>p.x>r.left+.001&&p.x<r.right-.001&&p.y>r.top+.001&&p.y<r.bottom-.001;
/** Route outside component bodies. Pin stubs are the only segments allowed inside their own part. */
export function routeWire(a:RoutingEnd,b:RoutingEnd,boxes:RoutingBox[],lane=0):WirePoint[]{
 const clearance=16+(lane%24)*7;
 const obstacles=boxes.map(r=>({...r,left:r.left-clearance,top:r.top-clearance,right:r.right+clearance,bottom:r.bottom+clearance}));
 const exit=(p:RoutingEnd)=>{const r=boxes.find(r=>r.id===p.componentId),outer=obstacles.find(r=>r.id===p.componentId);if(!r||!outer)return{x:p.x,y:p.y};const sides=[Math.abs(p.x-r.left),Math.abs(p.y-r.top),Math.abs(p.x-r.right),Math.abs(p.y-r.bottom)],side=sides.indexOf(Math.min(...sides));return side===0?{x:outer.left,y:p.y}:side===1?{x:p.x,y:outer.top}:side===2?{x:outer.right,y:p.y}:{x:p.x,y:outer.bottom};};
 const start=exit(a),end=exit(b);
 const simplify=(path:WirePoint[])=>path.filter((p,i)=>!i||i===path.length-1||!((Math.abs(path[i-1].x-p.x)<.001&&Math.abs(path[i+1].x-p.x)<.001)||(Math.abs(path[i-1].y-p.y)<.001&&Math.abs(path[i+1].y-p.y)<.001)));
 const fallback=()=>simplify([a,start,{x:start.x,y:end.y},end,b]);
 if(boxes.length>40)return fallback();
 const xs=[...new Set([start.x,end.x,...obstacles.flatMap(r=>[r.left,r.right])])].sort((a,b)=>a-b),ys=[...new Set([start.y,end.y,...obstacles.flatMap(r=>[r.top,r.bottom])])].sort((a,b)=>a-b),cols=xs.length;
 const node=(p:WirePoint)=>ys.indexOf(p.y)*cols+xs.indexOf(p.x),point=(n:number)=>({x:xs[n%cols],y:ys[Math.floor(n/cols)]}),first=node(start),last=node(end);
 const blocked=new Set<number>();for(let n=0;n<xs.length*ys.length;n++)if(obstacles.some(r=>inside(point(n),r)))blocked.add(n);
 const clear=(a:WirePoint,b:WirePoint)=>!obstacles.some(r=>a.x===b.x?a.x>r.left+.001&&a.x<r.right-.001&&Math.max(a.y,b.y)>r.top+.001&&Math.min(a.y,b.y)<r.bottom-.001:a.y>r.top+.001&&a.y<r.bottom-.001&&Math.max(a.x,b.x)>r.left+.001&&Math.min(a.x,b.x)<r.right-.001);
 const distance=new Map<number,number>(),previous=new Map<number,number>(),heap:{key:number;cost:number}[]=[];
 const push=(value:{key:number;cost:number})=>{heap.push(value);let i=heap.length-1;while(i){const parent=(i-1)>>1;if(heap[parent].cost<=value.cost)break;heap[i]=heap[parent];i=parent;}heap[i]=value;};
 const pop=()=>{const result=heap[0],tail=heap.pop()!;if(heap.length){let i=0;while(i*2+1<heap.length){let child=i*2+1;if(child+1<heap.length&&heap[child+1].cost<heap[child].cost)child++;if(heap[child].cost>=tail.cost)break;heap[i]=heap[child];i=child;}heap[i]=tail;}return result;};
 distance.set(first*3,0);push({key:first*3,cost:0});let finish:number|undefined;
 while(heap.length){const {key,cost}=pop();if(cost!==distance.get(key))continue;const n=Math.floor(key/3),direction=key%3;if(n===last){finish=key;break;}const x=n%cols,y=Math.floor(n/cols),p=point(n);
  for(const [next,dir]of [[x>0?n-1:-1,1],[x+1<cols?n+1:-1,1],[y>0?n-cols:-1,2],[y+1<ys.length?n+cols:-1,2]]){if(next<0||blocked.has(next))continue;const q=point(next);if(!clear(p,q))continue;const nextKey=next*3+dir,nextCost=cost+Math.abs(p.x-q.x)+Math.abs(p.y-q.y)+(direction&&direction!==dir?28:0);if(nextCost<(distance.get(nextKey)??Infinity)){distance.set(nextKey,nextCost);previous.set(nextKey,key);push({key:nextKey,cost:nextCost});}}
 }
 if(finish===undefined)return fallback();const path:WirePoint[]=[];for(let key:number|undefined=finish;key!==undefined;key=previous.get(key))path.push(point(Math.floor(key/3)));return simplify([a,...path.reverse(),b]);
}

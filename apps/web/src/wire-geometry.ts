export type WirePoint={x:number;y:number};
/** Shared rendering/picking geometry, including the exact final endpoint. */
export function wirePath(a:WirePoint,b:WirePoint,bends:readonly WirePoint[]=[]):WirePoint[]{
 if(bends.length){const path=[a];for(const next of [...bends,b]){const last=path.at(-1)!;if(last.x!==next.x&&last.y!==next.y)path.push({x:next.x,y:last.y});path.push(next);}return path;}
 const dx=b.x-a.x,dy=b.y-a.y,sag=Math.min(75,Math.max(20,Math.hypot(dx,dy)*.2)),c={x:a.x+dx*.25,y:a.y+dy*.25+sag},d={x:a.x+dx*.75,y:a.y+dy*.75+sag};
 return Array.from({length:33},(_,i)=>{const t=i/32,u=1-t;return{x:u*u*u*a.x+3*u*u*t*c.x+3*u*t*t*d.x+t*t*t*b.x,y:u*u*u*a.y+3*u*u*t*c.y+3*u*t*t*d.y+t*t*t*b.y};});
}
export function wireDistance(p:WirePoint,path:readonly WirePoint[]):number{
 let best=Infinity;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));best=Math.min(best,Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy));}return best;
}
export function nearestPin<T extends WirePoint>(pins:readonly T[],point:WirePoint,radius:number):T|undefined{
 let best:T|undefined,distance=radius;for(const pin of pins){const d=Math.hypot(pin.x-point.x,pin.y-point.y);if(d<distance){distance=d;best=pin;}}return best;
}

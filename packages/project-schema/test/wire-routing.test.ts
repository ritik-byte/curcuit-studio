import test from 'node:test';
import assert from 'node:assert/strict';
import {routeWire,type RoutingBox} from '../../../apps/web/src/wire-routing.ts';
const boxes:RoutingBox[]=[{id:'a',left:0,top:0,right:100,bottom:100},{id:'blocker',left:180,top:0,right:280,bottom:160},{id:'b',left:360,top:0,right:460,bottom:100}];
test('Automatic wires turn at right angles and avoid an intervening component',()=>{
 const path=routeWire({x:100,y:50,componentId:'a'},{x:360,y:50,componentId:'b'},boxes);
 assert.deepEqual(path[0],{x:100,y:50,componentId:'a'});assert.equal(path.at(-1)!.x,360);
 for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i];assert.ok(a.x===b.x||a.y===b.y);for(let t=0;t<=1;t+=.05){const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;assert.ok(!(x>180&&x<280&&y>0&&y<160));}}
});
test('Neighbouring wires have separate routing lanes and reroute around moved parts',()=>{
 const a={x:100,y:50,componentId:'a'},b={x:360,y:50,componentId:'b'},first=routeWire(a,b,boxes,0),second=routeWire(a,b,boxes,1);
 assert.notDeepEqual(first,second);assert.notDeepEqual(first,routeWire(a,b,boxes.filter(r=>r.id!=='blocker'),0));
});

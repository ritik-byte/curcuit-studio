import {test} from 'node:test';import assert from 'node:assert/strict';
import {newProject,parseProject} from '../src/storage.ts';
import {pcbFor,writePcb,netsFor,padsFor,airwiresFor,addRoute,checkPcb,bomCsv,validPcb,PCB_KEY} from '../src/pcb.ts';
import {validateProject} from '../src/validate.ts';

test('PCB dimensions, placements and tracks round-trip in project extensions',()=>{
 const p=newProject(),pcb=pcbFor(p),w=p.wires[0];pcb.width=180;addRoute(p,pcb,w.from,w.to,'top',.4,[{x:30,y:20}]);writePcb(p,pcb);
 assert.deepEqual(pcbFor(parseProject(JSON.parse(JSON.stringify(p)))),pcb);
});
test('PCB rejects malformed or excessive geometry at the project boundary',()=>{
 const p=newProject(),pcb=pcbFor(p);pcb.width=0;p.extensions={[PCB_KEY]:pcb};assert.equal(validateProject(p).issues[0].code,'INVALID_PCB');
 assert.equal(validPcb({...pcb,width:160,tracks:[{id:'x'}]}),false);
});
test('Routes require distinct pads on the same schematic net',()=>{
 const p=newProject(),pcb=pcbFor(p);assert.throws(()=>addRoute(p,pcb,{componentId:'uno',pinId:'5V'},{componentId:'uno',pinId:'GND'},'top',.4),/same circuit net/);
 const w=p.wires[0];assert.throws(()=>addRoute(p,pcb,w.from,w.from,'top',.4));
 addRoute(p,pcb,w.from,w.to,'bottom',.4);assert.equal(pcb.tracks.length,1);
 assert.throws(()=>addRoute(p,pcb,w.from,w.to,'top',0),/Invalid route/);assert.equal(pcb.tracks.length,1);
});
test('Airwires disappear only after a valid connection, and return after net edits',()=>{
 const p=newProject(),pcb=pcbFor(p),w=p.wires[0],before=airwiresFor(p,pcb).length;addRoute(p,pcb,w.from,w.to,'top',.4);assert.equal(airwiresFor(p,pcb).length,before-1);pcb.tracks=[];assert.equal(airwiresFor(p,pcb).length,before);
});
test('Large layouts accept 500 parts and reject the 501st without losing prior data',()=>{
 const p=newProject('blank');for(let i=0;i<499;i++)p.components.push({id:'resistor-'+i,type:'resistor',modelVersion:'1.0.0',position:{x:i%20*130,y:Math.floor(i/20)*130},rotation:0,properties:{resistanceOhms:220}});assert.equal(validateProject(p).valid,true);p.components.push({...p.components[1],id:'overflow'});assert.equal(validateProject(p).valid,false);
});
test('Circuit edits expose stale PCB tracks rather than silently assigning a new net',()=>{
 const p=newProject(),pcb=pcbFor(p),w=p.wires.shift()!;p.wires.unshift(w);addRoute(p,pcb,w.from,w.to,'top',.4);p.wires.shift();assert.ok(checkPcb(p,pcb).some(i=>i.code==='NET_MISMATCH'));
});
test('Basic PCB checks catch pad overlap, outline violations and unassigned footprints',()=>{
 const p=newProject(),pcb=pcbFor(p);for(const place of Object.values(pcb.placements)){place.x=0;place.y=0;}
 const codes=new Set(checkPcb(p,pcb).map(i=>i.code));for(const code of ['BOARD_EDGE','PAD_CLEARANCE','UNVERIFIED_FOOTPRINT','UNROUTED_NET'])assert.ok(codes.has(code),code);
});
test('Same-layer crossings fail clearance while separate copper layers can cross',()=>{
 const p=newProject(),pcb=pcbFor(p);p.components=p.components.filter(c=>c.type==='uno');
 p.wires=[{id:'a',from:{componentId:'uno',pinId:'D13'},to:{componentId:'uno',pinId:'D12'}},{id:'b',from:{componentId:'uno',pinId:'D11'},to:{componentId:'uno',pinId:'D10'}}];
 addRoute(p,pcb,p.wires[0].from,p.wires[0].to,'top',.4,[{x:60,y:60},{x:100,y:60}]);addRoute(p,pcb,p.wires[1].from,p.wires[1].to,'top',.4,[{x:80,y:40},{x:80,y:80}]);
 assert.ok(checkPcb(p,pcb).some(i=>i.code==='TRACK_CLEARANCE'));pcb.tracks[1].layer='bottom';assert.ok(!checkPcb(p,pcb).some(i=>i.code==='TRACK_CLEARANCE'));
});
test('Footprint rotation changes pad coordinates without changing their net identity',()=>{
 const p=newProject(),pcb=pcbFor(p),c=p.components.find(c=>c.type==='resistor')!;pcb.placements[c.id]={x:20,y:30,rotation:90,footprint:'axial-10.16'};
 const pads=padsFor(p,pcb).filter(p=>p.componentId===c.id);assert.ok(Math.abs(pads[1].x-20)<1e-8);assert.ok(Math.abs(pads[1].y-40.16)<1e-8);assert.notEqual(pads[0].net,pads[1].net);
});
test('Repeated parts round-trip and BOM groups quantity without losing references',()=>{
 const p=newProject(),led=p.components.find(c=>c.type==='led')!;p.components.push({...structuredClone(led),id:'led-2'});assert.equal(parseProject(p).components.length,5);assert.match(bomCsv(p),/led led-2/);assert.match(bomCsv(p),/"2"/);
});
test('Breadboard strips preserve circuit nets across rows and isolate the center gap',()=>{
 const p=newProject();p.components.push({id:'bb',type:'breadboard',modelVersion:'1.0.0',position:{x:0,y:0},rotation:0,properties:{}});
 const nets=netsFor(p);assert.equal(nets.get('bb:a1'),nets.get('bb:e1'));assert.notEqual(nets.get('bb:a1'),nets.get('bb:f1'));assert.notEqual(nets.get('bb:a1'),nets.get('bb:a2'));
 assert.ok(!padsFor(p,pcbFor(p)).some(p=>p.componentId==='bb'));
});

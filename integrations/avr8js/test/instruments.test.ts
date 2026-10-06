import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DcCircuit} from '../../../packages/simulation-dc/src/circuit.ts';
import {continuityReading,voltageReading} from '../../../packages/simulation-dc/src/instruments.ts';
import {dcMotorExample} from '../../../packages/project-schema/src/dc-examples.ts';
import {newProject,type Project} from '../../../packages/project-schema/src/storage.ts';
const close=(a:number|undefined,b:number)=>assert.ok(a!==undefined&&Math.abs(a-b)<1e-6,`${a} != ${b}`);
function resistor(p:Project,id:string,r:number){p.components.push({id,type:'resistor',modelVersion:'1.0.0',position:{x:0,y:0},rotation:0,properties:{resistanceOhms:r,powerWatts:1}});}
function wire(p:Project,a:string,b:string){const [ac,ap]=a.split(':'),[bc,bp]=b.split(':');p.wires.push({id:'w'+p.wires.length,from:{componentId:ac,pinId:ap},to:{componentId:bc,pinId:bp}});}
test('voltage probes measure polarity and voltage division; current satisfies Ohm law',()=>{
 const p=newProject('blank');p.components.push({id:'battery',type:'battery9v',modelVersion:'1.0.0',position:{x:0,y:0},rotation:0,properties:{}});resistor(p,'r1',1000);resistor(p,'r2',2000);
 wire(p,'battery:+','r1:1');wire(p,'r1:2','r2:1');wire(p,'r2:2','battery:-');
 const c=new DcCircuit(p);assert.equal(c.measurements(),undefined);c.step(0);const s=c.measurements();
 close(voltageReading(s,'battery:+','battery:-').value,9);close(voltageReading(s,'battery:-','battery:+').value,-9);close(voltageReading(s,'r1:2','battery:-').value,6);close(voltageReading(s,'r1:1','r1:2').value,3);close(s?.branches.find(r=>r.id==='r2')?.currentMa,3);
 assert.equal(voltageReading(s,'missing:1','r1:1').value,undefined);assert.equal(voltageReading(s,'','').label,'Connect probes');
 assert.deepEqual(Object.keys(c.measurements(['r1:2','missing:1'])!.terminals),['r1:2']);
 assert.equal(c.measurements([])!.branches.length,3);close(c.measurements([])!.branches.find(r=>r.id==='battery')!.currentMa,3);
});
test('floating islands cannot be measured against unrelated references',()=>{
 const p=dcMotorExample();resistor(p,'floating',1000);const c=new DcCircuit(p);c.step(0);
 assert.equal(voltageReading(c.measurements(),'floating:1','battery:-').label,'Floating');close(voltageReading(c.measurements(),'floating:1','floating:2').value,0);
 c.contact('switch',true);assert.equal(c.measurements(),undefined);c.step(0);close(voltageReading(c.measurements(),'motor:+','motor:-').value,9);close(c.measurements()?.branches[0].currentMa,500);
 c.reset();assert.equal(c.measurements(),undefined);
});
test('continuity finds wire paths, closed contacts, motor windings and rejects missing probes',()=>{
 const p=dcMotorExample();close(continuityReading(p,'battery:+','switch:1').value,0);assert.equal(continuityReading(p,'switch:1','switch:2').label,'OL');close(continuityReading(p,'motor:+','motor:-').value,18);
 p.components.find(c=>c.id==='switch')!.properties.closed=true;close(continuityReading(p,'switch:1','switch:2').value,0);close(continuityReading(p,'battery:+','battery:-').value,18);
 assert.equal(continuityReading(p,'deleted:1','motor:-').label,'Connect probes');
});
test('continuity solves series and parallel equivalent resistance with threshold',()=>{
 const p=newProject('blank');resistor(p,'r1',20);resistor(p,'r2',20);resistor(p,'r3',40);wire(p,'r1:2','r2:1');wire(p,'r1:1','r3:1');wire(p,'r2:2','r3:2');
 close(continuityReading(p,'r1:1','r2:2').value,20);assert.equal(continuityReading(p,'r1:1','r2:2').connected,true);
 p.wires=p.wires.slice(0,1);close(continuityReading(p,'r1:1','r2:2').value,40);assert.equal(continuityReading(p,'r1:1','r2:2').connected,false);
});
test('breadboard strip connectivity respects row groups and columns',()=>{
 const p=newProject('blank');p.components.push({id:'bb',type:'breadboard',modelVersion:'1.0.0',position:{x:0,y:0},rotation:0,properties:{}});
 close(continuityReading(p,'bb:a1','bb:e1').value,0);assert.equal(continuityReading(p,'bb:a1','bb:f1').label,'OL');assert.equal(continuityReading(p,'bb:a1','bb:a2').label,'OL');
});
test('source and semiconductor internals are excluded from continuity',()=>{
 const p=newProject('blank');p.components.push({id:'battery',type:'battery9v',modelVersion:'1.0.0',position:{x:0,y:0},rotation:0,properties:{}},{id:'led',type:'led',modelVersion:'1.0.0',position:{x:0,y:0},rotation:0,properties:{color:'red'}});
 assert.equal(continuityReading(p,'battery:+','battery:-').label,'OL');assert.match(continuityReading(p,'led:A','led:K').detail,/Semiconductors/);
});

import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {DcCircuit,MOTOR} from '../../../packages/simulation-dc/src/circuit.ts';
import {createDcRuntime} from '../../../packages/simulation-dc/src/runtime.ts';
import {dcMotorExample,dcLedExample} from '../../../packages/project-schema/src/dc-examples.ts';
import {newProject,parseProject,ProjectStore} from '../../../packages/project-schema/src/storage.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
test('Blank has no board, components, wires or source; Uno is an explicit separate template',()=>{
 const p=newProject('blank');assert.equal(p.components.length,0);assert.equal(p.wires.length,0);assert.equal(p.firmware.files[0].content,'');assert.equal(p.firmware.target,'none');parseProject(p);
 const u=newProject('uno');assert.equal(u.components.length,1);assert.equal(u.components[0].type,'uno');parseProject(u);
 let raw:string|null=null;const store=new ProjectStore({getItem:()=>raw,setItem:(_k,v)=>{raw=v;}});store.save(p);store.save(dcMotorExample());assert.equal(store.list()[0].components.length,0);assert.equal(store.list()[1].components.length,3);
 const bad=structuredClone(p);bad.components.push(u.components[0]);assert.throws(()=>parseProject(bad),/PROFILE_COMPONENT_COUNT/);
});
test('motor only runs on a closed circuit; back-EMF reduces current and opening the switch allows coasting',()=>{
 const c=new DcCircuit(dcMotorExample());assert.equal(c.step(0.001)[0].rpm,0);c.contact('switch',true);
 const startup=c.step(0);assert.equal(startup[0].voltageV,9);assert.equal(startup[0].currentMa,500);
 let running=startup;for(let i=0;i<10000;i++)running=c.step(0.001);
 const expectedOmega=(MOTOR.constant*9/MOTOR.resistance)/(MOTOR.damping+MOTOR.constant**2/MOTOR.resistance);
 assert.ok(Math.abs(running[0].rpm!-expectedOmega*60/(2*Math.PI))<0.01);assert.ok(running[0].currentMa!<500);
 c.contact('switch',false);const open=c.step(0);assert.ok(Math.abs(open[0].currentMa)<1e-8);assert.ok(open[0].rpm!>2000);
 for(let i=0;i<20000;i++)running=c.step(0.001);assert.ok(Math.abs(running[0].rpm!)<1);c.reset();assert.equal(c.step(0)[0].rpm,0);
});
test('motor polarity, disconnected return, series resistance and independent parallel motors are solved from nets',()=>{
 const p=dcMotorExample();p.components.find(c=>c.type==='switch')!.properties.closed=true;
 const reverse=structuredClone(p);for(const w of reverse.wires)for(const e of [w.from,w.to])if(e.componentId==='motor')e.pinId=e.pinId==='+'?'-':'+';
 assert.ok(new DcCircuit(reverse).step(0.001)[0].rpm!<0);
 const open=structuredClone(p);open.wires=open.wires.filter(w=>w.id!=='return');assert.ok(Math.abs(new DcCircuit(open).step(0.001)[0].currentMa)<1e-8);
 const parallel=structuredClone(p);parallel.components.push({...parallel.components.find(c=>c.id==='motor')!,id:'motor2'});for(const pin of ['+','-'])parallel.wires.push({id:'m2'+(pin==='+'?'p':'n'),from:{componentId:'motor',pinId:pin},to:{componentId:'motor2',pinId:pin}});const motors=new DcCircuit(parallel).step(0);assert.equal(motors.filter(r=>r.rpm!==undefined).length,2);assert.equal(motors[0].currentMa,motors[1].currentMa);
 const series=structuredClone(p);series.components.push({id:'r',type:'resistor',modelVersion:'1.0.0',rotation:0,position:{x:0,y:0},properties:{resistanceOhms:1000}});series.wires.find(w=>w.id==='switched')!.to={componentId:'r',pinId:'1'};series.wires.push({id:'rout',from:{componentId:'r',pinId:'2'},to:{componentId:'motor',pinId:'+'}});assert.ok(Math.abs(new DcCircuit(series).step(0).find(r=>r.id==='motor')!.currentMa-9000/1018)<1e-8);
});
test('shorts, unsupported parts, extra batteries and resistor overheating are explicit errors',()=>{
 const p=dcMotorExample();p.wires.push({id:'short',from:{componentId:'battery',pinId:'+'},to:{componentId:'battery',pinId:'-'}});assert.throws(()=>new DcCircuit(p),/DC_BATTERY_SHORT/);
 const duplicate=dcMotorExample();duplicate.components.push({...duplicate.components[0],id:'battery2'});assert.throws(()=>new DcCircuit(duplicate),/DC_BATTERY_REQUIRED/);
 const unsupp=dcMotorExample();unsupp.components.push({id:'us',type:'ultrasonic',modelVersion:'1.0.0',rotation:0,position:{x:0,y:0},properties:{}});assert.throws(()=>new DcCircuit(unsupp),/DC_MODEL_UNAVAILABLE/);
 const hot=dcMotorExample();hot.components.find(c=>c.id==='motor')!.type='resistor';hot.components.find(c=>c.id==='motor')!.properties={resistanceOhms:100};for(const w of hot.wires)for(const e of [w.from,w.to])if(e.componentId==='motor')e.pinId=e.pinId==='+'?'1':'2';hot.components.find(c=>c.id==='switch')!.properties.closed=true;assert.throws(()=>new DcCircuit(hot).step(0),/RESISTOR_POWER/);
});
test('LED simulates in DC mode without a program; switch illuminates LED',()=>{
 const p=dcMotorExample();
 // Replace motor with a 330 ohm resistor and yellow LED
 p.components=p.components.filter(c=>c.id!=='motor');
 p.components.push(
  {id:'resistor',type:'resistor',modelVersion:'1.0.0',rotation:0,position:{x:500,y:100},properties:{resistanceOhms:330}},
  {id:'led',type:'led',modelVersion:'1.0.0',rotation:0,position:{x:650,y:100},properties:{color:'yellow'}}
 );
 p.wires=[
  {id:'w1',from:{componentId:'battery',pinId:'+'},to:{componentId:'switch',pinId:'1'}},
  {id:'w2',from:{componentId:'switch',pinId:'2'},to:{componentId:'resistor',pinId:'1'}},
  {id:'w3',from:{componentId:'resistor',pinId:'2'},to:{componentId:'led',pinId:'A'}},
  {id:'w4',from:{componentId:'led',pinId:'K'},to:{componentId:'battery',pinId:'-'}}
 ];
 const c=new DcCircuit(p);
 const off=c.step(0).find(r=>r.id==='led')!;
 assert.equal(off.lit,0);
 assert.equal(off.currentMa,0);
 c.contact('switch',true);
 const on=c.step(0).find(r=>r.id==='led')!;
 assert.equal(on.lit,1);
 // 9V supply, ~2.1V Vf, 330 + 15 = 345 ohms -> ~20 mA
 assert.ok(on.currentMa>15 && on.currentMa<25);
 assert.ok(on.brightness!>0.5);
});
test('home LED lab has safe current, momentary release, and the stated 20 mA ceiling',()=>{
 const p=dcLedExample(),c=new DcCircuit(p);
 assert.equal(c.step(0).find(v=>v.id==='led')!.lit,0);
 c.contact('button',true);const on=c.step(0).find(v=>v.id==='led')!;
 assert.equal(on.lit,1);assert.ok(Math.abs(on.currentMa-7000/485)<1e-6);
 c.contact('button',false);assert.equal(c.step(0).find(v=>v.id==='led')!.lit,0);
 const hot=dcLedExample();hot.components.find(v=>v.id==='resistor')!.properties.resistanceOhms=330;
 const unsafe=new DcCircuit(hot);unsafe.contact('button',true);assert.throws(()=>unsafe.step(0),/LED_OVERCURRENT:led/);
});
test('code-free runtime schedules switches, pauses, resets and replays without a program',async()=>{
 const run=async(batch:bigint)=>{const r=await createDcRuntime(wasm,160000000n,dcMotorExample());r.command(1n,1);r.input(1n,160000n,true,'switch');r.input(2n,8000000n,false,'switch');const e=[];
 while(r.cycle()<16000000n)e.push(...r.advance(r.cycle()+batch));assert.ok(e.some(v=>v.actuator?.property==='rpm'&&Number(v.actuator.value)>100));assert.equal(r.acceptedInputs().length,2);
 r.command(2n,2);const cycle=r.cycle();assert.deepEqual(r.advance(32000000n),[]);assert.equal(r.cycle(),cycle);r.command(3n,5);assert.equal(r.cycle(),0n);assert.deepEqual(r.acceptedInputs(),[]);r.command(4n,1);const reset=r.advance(320000n);assert.ok(reset.some(v=>v.actuator?.property==='rpm'&&v.actuator.value===0));return e;};
 assert.deepEqual(await run(16000n),await run(320000n));
});

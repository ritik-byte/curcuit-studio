import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {DcCircuit} from '../../../packages/simulation-dc/src/circuit.ts';
import {createDcRuntime} from '../../../packages/simulation-dc/src/runtime.ts';
import {dcLedExample,dcMotorExample} from '../../../packages/project-schema/src/dc-examples.ts';
import {newProject} from '../../../packages/project-schema/src/storage.ts';
import {temperatureVoltage,ledBranch} from '../../../packages/project-schema/src/electrical-models.ts';

const close=(actual:number,expected:number,tolerance=1e-8)=>assert.ok(Math.abs(actual-expected)<=tolerance,`${actual} != ${expected}`);

test('loaded voltage divider obeys Ohm, Kirchhoff and power conservation',()=>{
 const p=newProject('blank');
 p.components.push({id:'battery',type:'battery9v',modelVersion:'1.0.0',position:{x:0,y:0},rotation:0,properties:{}});
 for(const [id,resistanceOhms]of [['top',1000],['bottom',2000],['load',2000]]as const)
  p.components.push({id,type:'resistor',modelVersion:'1.0.0',position:{x:0,y:0},rotation:0,properties:{resistanceOhms}});
 for(const [i,a,ap,b,bp]of [[1,'battery','+','top','1'],[2,'top','2','bottom','1'],[3,'bottom','2','battery','-'],[4,'bottom','1','load','1'],[5,'load','2','battery','-']]as const)
  p.wires.push({id:'w'+i,from:{componentId:a,pinId:ap},to:{componentId:b,pinId:bp}});
 const c=new DcCircuit(p),r=c.step(0),byId=Object.fromEntries(r.map(v=>[v.id,v]));
 close(c.measurements()!.terminals['bottom:1'].voltageV,4.5);
 close(byId.top.currentMa,4.5);close(byId.bottom.currentMa,2.25);
 close(byId.top.currentMa,byId.bottom.currentMa+byId.load.currentMa);
 close(byId.battery.powerW!,byId.top.powerW!+byId.bottom.powerW!+byId.load.powerW!);
});

test('LED current and brightness scale with resistance; reported power balances',()=>{
 for(const resistance of [470,1000,1000000]){
  const p=dcLedExample();p.components.find(c=>c.id==='resistor')!.properties.resistanceOhms=resistance;
  const c=new DcCircuit(p);c.contact('button',true);
  const r=Object.fromEntries(c.step(0).map(v=>[v.id,v]));
  const current=7/(resistance+15);
  close(r.led.currentMa,current*1000);close(r.led.brightness!,current/.02);
  close(r.battery.powerW!,r.resistor.powerW!+r.led.powerW!);
 }
});

test('series LEDs solve shared current and reverse polarity blocks conduction',()=>{
 const p=dcLedExample();p.components.push({...p.components.find(c=>c.id==='led')!,id:'led2'});
 p.wires.find(w=>w.id==='return')!.from={componentId:'led2',pinId:'K'};
 p.wires.push({id:'series',from:{componentId:'led',pinId:'K'},to:{componentId:'led2',pinId:'A'}});
 const c=new DcCircuit(p);c.contact('button',true);
 const r=c.step(0);for(const id of ['led','led2','resistor'])close(r.find(v=>v.id===id)!.currentMa,5000/500);
 for(const w of p.wires)for(const e of [w.from,w.to])if(e.componentId==='led2')e.pinId=e.pinId==='A'?'K':'A';
 const reverse=new DcCircuit(p);reverse.contact('button',true);
 for(const v of reverse.step(0).filter(v=>v.lit!==undefined))assert.equal(v.lit,0);
});

test('DC runtime advances fractional grid requests and refreshes readings at input boundaries',async()=>{
 const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
 const r=await createDcRuntime(wasm,100000n,dcMotorExample());r.command(1n,1);
 r.input(1n,8000n,true,'switch');r.advance(4000n);assert.equal(r.cycle(),4000n);
 close(r.measurements!()!.branches.find(v=>v.id==='motor')!.currentMa,0);
 r.advance(8000n);assert.equal(r.cycle(),8000n);
 close(r.measurements!()!.branches.find(v=>v.id==='motor')!.currentMa,500);
 assert.equal(r.acceptedInputs()[0].cycle,'8000');
 r.advance(9000n);assert.equal(r.cycle(),9000n);
 assert.ok(r.measurements!()!.branches.find(v=>v.id==='motor')!.rpm!>0);
});

test('nominal temperature transfer functions have known reference points and reject invalid input',()=>{
 close(temperatureVoltage('lm35',25,5000),250);
 close(temperatureVoltage('tmp36',-40,3300),100);
 close(temperatureVoltage('tmp36',25,5000),750);
 close(temperatureVoltage('ntc',25,5000),2500);
 assert.ok(temperatureVoltage('ntc',50,5000)<2500);
 assert.ok(temperatureVoltage('ntc',0,5000)>2500);
 assert.throws(()=>temperatureVoltage('ntc',NaN,5000),/INVALID_ANALOG_INPUT/);
 assert.throws(()=>temperatureVoltage('lm35',25,3300),/SENSOR_SUPPLY_RANGE/);
 for(const v of [NaN,Infinity,-Infinity]){
  assert.throws(()=>ledBranch(470,v),/INVALID_VOLTAGE/);
  assert.throws(()=>ledBranch(470,2,v),/INVALID_VOLTAGE/);
 }
 close(ledBranch(1000,2,-5).currentMa,0);
});

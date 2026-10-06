import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {DcCircuit,MOTOR} from '../../../packages/simulation-dc/src/circuit.ts';
import {createDcRuntime} from '../../../packages/simulation-dc/src/runtime.ts';
import {dcMotorExample,dcPowerExample} from '../../../packages/project-schema/src/dc-examples.ts';
import {displayExample} from '../../../packages/project-schema/src/display-examples.ts';
import {parseProject,ProjectStore} from '../../../packages/project-schema/src/storage.ts';
import {configureHardware} from '../src/hardware.ts';
const close=(a:number|undefined,b:number,tolerance=1e-7)=>assert.ok(a!==undefined&&Math.abs(a-b)<tolerance,`${a} != ${b}`);
test('source resistance produces analytically known startup sag and conserved power',()=>{
 const c=new DcCircuit(dcPowerExample()),r=c.step(0),battery=r.find(r=>r.id==='battery')!,motor=r.find(r=>r.id==='motor')!;
 close(battery.currentMa,450);close(battery.voltageV,8.1);close(battery.lossW,.405);close(motor.currentMa,450);close(motor.lossW,3.645);close(motor.torqueMNm,9);assert.equal(motor.stalled,0);
 close(9*battery.currentMa/1000,battery.powerW!+battery.lossW!);close(battery.powerW,motor.powerW!);
 close(c.measurements()?.terminals['battery:+'].voltageV,8.1);
 c.contact('switch',false);const open=c.step(0).find(r=>r.id==='battery')!;close(open.voltageV,9);close(open.currentMa,0);
});
test('steady speed, increased load current, reverse polarity and stall follow motor equations',()=>{
 const p=dcPowerExample(),c=new DcCircuit(p);let r=c.step(0);
 for(let i=0;i<20000;i++)r=c.step(.001);
 const expected=(MOTOR.constant*9-.004*20)/(MOTOR.constant**2+MOTOR.damping*20),motor=r.find(r=>r.id==='motor')!;
 close(motor.rpm,expected*60/(2*Math.PI),.001);close(motor.currentMa,(9-MOTOR.constant*expected)/20*1000,.001);
 const reverse=dcPowerExample();for(const w of reverse.wires)for(const e of [w.from,w.to])if(e.componentId==='motor')e.pinId=e.pinId==='+'?'-':'+';
 const rev=new DcCircuit(reverse);for(let i=0;i<20000;i++)r=rev.step(.001);close(r.find(r=>r.id==='motor')!.rpm,-expected*60/(2*Math.PI),.001);close(r.find(r=>r.id==='battery')!.currentMa,motor.currentMa,.001);
 p.components.find(c=>c.id==='motor')!.properties.loadTorqueMNm=10;const stall=new DcCircuit(p);for(let i=0;i<100;i++)r=stall.step(.001);assert.equal(r[0].stalled,1);close(r[0].rpm,0);close(r[0].currentMa,450);close(r[0].lossW,3.645);
 c.contact('switch',false);for(let i=0;i<5000;i++)r=c.step(.001);close(r[0].rpm,0);close(r[0].currentMa,0);assert.equal(r[0].stalled,0);
});
test('parallel loads share source droop; ideal projects retain original behavior',()=>{
 const p=dcPowerExample();p.components.find(c=>c.id==='battery')!.properties.tripCurrentMa=0;p.components.push({...p.components.find(c=>c.id==='motor')!,id:'motor2'});for(const pin of ['+','-'])p.wires.push({id:'parallel'+(pin==='+'?'p':'n'),from:{componentId:'motor',pinId:pin},to:{componentId:'motor2',pinId:pin}});
 const r=new DcCircuit(p).step(0),source=r.find(r=>r.id==='battery')!;close(source.currentMa,9000/11);close(source.voltageV,81/11);close(r[0].currentMa+r[1].currentMa,source.currentMa);
 const ideal=dcMotorExample();ideal.components.find(c=>c.id==='switch')!.properties.closed=true;const legacy=new DcCircuit(ideal).step(0);close(legacy[0].voltageV,9);close(legacy[0].currentMa,500);close(legacy.find(r=>r.id==='battery')!.lossW,0);
});
test('source trip is explicit, optional, and shorts stay rejected',()=>{
 const p=dcPowerExample();p.components.find(c=>c.id==='battery')!.properties.tripCurrentMa=400;assert.throws(()=>new DcCircuit(p).step(0),/DC_SUPPLY_OVERCURRENT:battery:450.00:400/);
 p.components.find(c=>c.id==='battery')!.properties.tripCurrentMa=0;assert.doesNotThrow(()=>new DcCircuit(p).step(0));p.wires.push({id:'short',from:{componentId:'battery',pinId:'+'},to:{componentId:'battery',pinId:'-'}});assert.throws(()=>new DcCircuit(p),/DC_BATTERY_SHORT/);
});
test('bounded settings survive storage; invalid imports and ignored AVR power settings are rejected',()=>{
 const p=dcPowerExample();let saved='';const store=new ProjectStore({getItem:()=>saved||null,setItem:(_,v)=>{saved=v;}});store.save(p);assert.deepEqual(store.list()[0].components,p.components);
 for(const [id,key,value]of [['battery','internalResistanceOhms',-1],['battery','internalResistanceOhms',101],['battery','internalResistanceOhms',1e-8],['battery','tripCurrentMa',10001],['motor','loadTorqueMNm',-1],['motor','loadTorqueMNm',101],['motor','loadTorqueMNm','4']]as const){const bad=structuredClone(p);bad.components.find(c=>c.id===id)!.properties[key]=value;assert.throws(()=>parseProject(bad),/SCHEMA_INVALID/);}
 const avr=displayExample(),battery=avr.components.find(c=>c.type==='battery9v')!;battery.properties.internalResistanceOhms=2;assert.throws(()=>configureHardware(avr),/DC_POWER_PROFILE_ONLY/);
});
test('loaded power circuit replays deterministic inputs and clears samples on reset',async()=>{
 const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
 const run=async(batch:bigint)=>{const r=await createDcRuntime(wasm,16000000n,dcPowerExample());r.command(1n,1);r.input(1n,8000000n,false,'switch');const events=[];while(r.cycle()<12000000n)events.push(...r.advance(r.cycle()+batch));assert.ok(events.some(e=>e.actuator?.componentId==='battery'&&e.actuator.property==='voltageV'&&Number(e.actuator.value)<9));r.command(2n,5);assert.equal(r.measurements?.(),undefined);r.command(3n,1);const startup=r.advance(16000n);close(Number(startup.find(e=>e.actuator?.componentId==='battery'&&e.actuator.property==='currentMa')?.actuator?.value),450);return events;};
 assert.deepEqual(await run(16000n),await run(320000n));
});

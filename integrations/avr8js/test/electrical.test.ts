import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {temperatureVoltage,ledBranch} from '../../../packages/project-schema/src/electrical-models.ts';
import {temperatureExample} from '../../../packages/project-schema/src/temperature-examples.ts';
import {newProject,newBoardProject,parseProject} from '../../../packages/project-schema/src/storage.ts';
import {checkSupplyConnections} from '../../../packages/project-schema/src/electrical-checks.ts';
import {configureHardware} from '../src/hardware.ts';
import {createRuntime,type RuntimeEvent} from '../src/runtime.ts';
import {blink} from '../../../tests/fixtures/avr-programs.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
const fw=await readFile(new URL('../../../tests/fixtures/compiled/temperature-lab/firmware.bin',import.meta.url));
function take(r:Awaited<ReturnType<typeof createRuntime>>,until:bigint,quantum=4096){const events:RuntimeEvent[]=[];while(r.cycle()<until)events.push(...r.advance(until,quantum));return events;}
const serial=(events:RuntimeEvent[])=>events.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte!)).join('');
test('datasheet nominal points and NTC beta-divider direction, boundaries and units',()=>{
 assert.equal(temperatureVoltage('lm35',25,5000),250);
 assert.equal(temperatureVoltage('tmp36',25,3300),750);
 assert.equal(temperatureVoltage('tmp36',-40,3300),100);
 assert.equal(temperatureVoltage('tmp36',125,5000),1750);
 assert.equal(temperatureVoltage('ntc',25,3300),1650);
 // R(50°C) = 10k / exp(3380*(1/298.15 - 1/323.15)) ≈ 4160.8Ω.
 assert.ok(Math.abs(temperatureVoltage('ntc',50,3300)-970)<2);
 assert.ok(temperatureVoltage('ntc',0,3300)>1650);
 for(const [type,temp,supply]of [['lm35',0,5000],['lm35',25,3300],['tmp36',126,5000],['ntc',NaN,5000]]as const)assert.throws(()=>temperatureVoltage(type,temp,supply));
});
test('three real compiled ADC reads follow independent physical temperature inputs and replay after reset',async()=>{
 const run=async(quantum:number)=>{const r=await createRuntime(wasm,fw,16000000n,temperatureExample());r.command(1n,1);
 r.analog(1n,2000000n,'lm35',100);r.analog(2n,2000000n,'tmp36',-40);r.analog(3n,2000000n,'ntc',50);
 const events=take(r,6000000n,quantum),text=serial(events);assert.match(text,/ADC 51,153,337/);assert.match(text,/ADC 204,20,198/);
 assert.equal(r.acceptedInputs().length,3);assert.throws(()=>r.analog(4n,6000000n,'tmp36',126),/INVALID_ANALOG_INPUT/);
 r.command(2n,5);r.command(3n,1);assert.match(serial(take(r,1500000n,quantum)),/ADC 51,153,337/);return events;};
 assert.deepEqual(await run(4096),await run(32));
});
test('temperature topology rejects wrong supply, missing return and tied sensor outputs',()=>{
 const p=temperatureExample();p.wires.find(w=>w.id==='lm35-VCC')!.to.pinId='3.3V';assert.throws(()=>configureHardware(p),/SENSOR_SUPPLY_RANGE:lm35/);
 const missing=temperatureExample();missing.wires=missing.wires.filter(w=>w.id!=='ntc-GND');assert.throws(()=>configureHardware(missing),/SENSOR_POWER/);
 const conflict=temperatureExample();conflict.wires.find(w=>w.id==='tmp36-OUT')!.to.pinId='A0';assert.throws(()=>configureHardware(conflict),/ANALOG_DRIVER_CONFLICT/);
 const invalid=temperatureExample();invalid.components.find(c=>c.type==='tmp36')!.properties.temperatureC=126;assert.throws(()=>parseProject(invalid),/SCHEMA_INVALID/);
});
test('variable series resistance changes current, I²R power and current-scaled brightness',async()=>{
 for(const resistance of [220,1000]){const p=newProject('blink');p.components.find(c=>c.type==='resistor')!.properties.resistanceOhms=resistance;
 const r=await createRuntime(wasm,blink,100n,p);r.command(1n,1);const e=take(r,20n),expected=ledBranch(resistance);
 assert.ok(e.some(e=>e.actuator?.property==='currentMa'&&Math.abs(Number(e.actuator.value)-expected.currentMa)<1e-9));
 assert.ok(e.some(e=>e.actuator?.property==='powerW'&&Math.abs(Number(e.actuator.value)-expected.resistorPowerW)<1e-9));
 assert.ok(e.some(e=>e.actuator?.property==='currentMa'&&e.actuator.value===0));
 }
 const p=newProject('blink');p.components.find(c=>c.type==='resistor')!.properties.resistanceOhms=100;assert.throws(()=>configureHardware(p),/LED_OVERCURRENT/);
 const hot=newProject('blink');hot.components.find(c=>c.type==='resistor')!.properties.powerWatts=0.03125;assert.throws(()=>configureHardware(hot),/RESISTOR_POWER/);
});
test('shared GPIO overload stops execution, preserving the partial trace',async()=>{
 const p=newProject('blink'),led=p.components.find(c=>c.type==='led')!,resistor=p.components.find(c=>c.type==='resistor')!;
 p.components.push({...structuredClone(led),id:'second'}, {...structuredClone(resistor),id:'r2'});
 for(const w of [...p.wires])p.wires.push({...structuredClone(w),id:w.id+'-copy',from:{...w.from,componentId:w.from.componentId===led.id?'second':w.from.componentId===resistor.id?'r2':w.from.componentId},to:{...w.to,componentId:w.to.componentId===led.id?'second':w.to.componentId===resistor.id?'r2':w.to.componentId}});
 const r=await createRuntime(wasm,blink,100n,p);r.command(1n,1);assert.throws(()=>take(r,20n),/GPIO_CURRENT:D13/);assert.equal(r.state(),5);assert.ok(r.drainFaultEvents().some(e=>e.pin==='D13'));assert.equal(r.drainFaultEvents().length,0);
});
test('layout-board electrical checks follow breadboard strips without conflating their center gap',()=>{
 for(const type of ['pico','stm32-l031','esp32']as const){const p=type==='esp32'?newProject('esp32'):newBoardProject(type);const b=p.components[0];
 p.components.push({id:'bb',type:'breadboard',modelVersion:'1.0.0',rotation:0,position:{x:400,y:0},properties:{}});
 const pin=type==='pico'?'GP2':'D2',source=type==='pico'?'VBUS':type==='esp32'?'VIN':'5V';
 p.wires=[{id:'a',from:{componentId:b.id,pinId:source},to:{componentId:'bb',pinId:'a1'}},{id:'b',from:{componentId:'bb',pinId:'e1'},to:{componentId:b.id,pinId:pin}}];
 parseProject(p);assert.ok(checkSupplyConnections(p).some(i=>i.code==='GPIO_OVERVOLTAGE'),type);p.wires[1].from.pinId='f1';assert.equal(checkSupplyConnections(p).length,0);
 }
 const p=temperatureExample();p.wires.find(w=>w.id==='lm35-VCC')!.to.pinId='3.3V';assert.ok(checkSupplyConnections(p).some(i=>i.componentId==='lm35'&&i.code==='SUPPLY_RANGE'));
});

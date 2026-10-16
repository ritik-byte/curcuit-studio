import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Dht22Sensor,dht22Bytes} from '../src/dht22.ts';
import {configureHardware} from '../src/hardware.ts';
import {createRuntime,type RuntimeEvent} from '../src/runtime.ts';
import {environmentExample} from '../../../packages/project-schema/src/environment-examples.ts';
import {parseProject} from '../../../packages/project-schema/src/storage.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
const firmware=Object.fromEntries(await Promise.all(['dht22','mq2'].map(async kind=>[kind,await readFile(new URL('../../../tests/fixtures/compiled/'+kind+'/firmware.bin',import.meta.url))])));
function take(r:Awaited<ReturnType<typeof createRuntime>>,until:bigint,quantum=4096){const events:RuntimeEvent[]=[];while(r.cycle()<until&&r.state()===2)events.push(...r.advance(until,quantum));return events;}
const serial=(events:RuntimeEvent[])=>events.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte!)).join('');

test('DHT22 signed 40-bit payload, checksum, exact handshake and short-start rejection',()=>{
 assert.deepEqual(dht22Bytes(24,50),[1,244,0,240,229]);
 assert.deepEqual(dht22Bytes(-12.3,100),[3,232,128,123,230]);
 const s=new Dht22Sensor();s.tick(0n,'LOW',24,50);s.tick(15999n,'PULLUP',24,50);s.tick(20000n,undefined,24,50);assert.equal(s.resolve(3),1);
 s.tick(21000n,'LOW',24,50);s.tick(37000n,'PULLUP',24,50);
 s.tick(37479n,undefined,24,50);assert.equal(s.resolve(3),1);
 s.tick(37480n,undefined,24,50);assert.equal(s.resolve(3),0);assert.equal(s.resolve(1),3);
 s.tick(38760n,undefined,24,50);assert.equal(s.resolve(3),1);
 s.tick(40040n,undefined,24,50);assert.equal(s.resolve(3),0);
 // First humidity bit is zero: its high phase lasts exactly 26 us.
 s.tick(40840n,undefined,24,50);assert.equal(s.resolve(3),1);
 s.tick(41255n,undefined,24,50);assert.equal(s.resolve(3),1);
 s.tick(41256n,undefined,24,50);assert.equal(s.resolve(3),0);
 s.reset();assert.equal(s.resolve(3),1);
});

test('real DHT.h firmware decodes nominal and signed temperature/humidity endpoints',async()=>{
 for(const [temperatureC,humidityPercent]of [[24,50],[-40,0],[80,100],[-12.3,65.7]]){
  const p=environmentExample('dht22');Object.assign(p.components[1].properties,{temperatureC,humidityPercent});
  const r=await createRuntime(wasm,firmware.dht22,16000000n,p);r.command(1n,1);
  const text=serial(take(r,1000000n));
  assert.ok(text.includes(`Temperature: ${temperatureC.toFixed(1)} C, Humidity: ${humidityPercent.toFixed(1)} %`),text);
 }
});

test('DHT22 changes both properties independently, records them and restores saved readings on reset',async()=>{
 const r=await createRuntime(wasm,firmware.dht22,80000000n,environmentExample('dht22'));r.command(1n,1);
 assert.match(serial(take(r,1000000n)),/Temperature: 24.0 C, Humidity: 50.0 %/);
 r.command(2n,2);const cycle=r.cycle();r.analog(1n,cycle,'dht22',-12.3,'temperatureC');r.analog(2n,cycle,'dht22',65.7,'humidityPercent');
 assert.deepEqual(r.advance(40000000n),[]);r.command(3n,3);
 assert.match(serial(take(r,37000000n)),/Temperature: -12.3 C, Humidity: 65.7 %/);
 assert.deepEqual(r.acceptedInputs().map(i=>i.property),['temperatureC','humidityPercent']);
 for(const [value,property]of [[81,'temperatureC'],[-1,'humidityPercent'],[NaN,'temperatureC'],[50,'unknown']]as const)assert.throws(()=>r.analog(3n,r.cycle(),'dht22',value,property),/INVALID_ANALOG_INPUT/);
 assert.throws(()=>r.analog(2n,cycle,'dht22',65.7,'temperatureC'),/CORE_3/);
 r.command(4n,5);r.command(5n,1);assert.match(serial(take(r,1000000n)),/Temperature: 24.0 C, Humidity: 50.0 %/);
});

test('MQ-2 real ADC and active-LOW comparator respond to level and threshold with deterministic replay',async()=>{
 const run=async(quantum:number)=>{
  const r=await createRuntime(wasm,firmware.mq2,16000000n,environmentExample('mq2'));r.command(1n,1);
  r.analog(1n,2000000n,'mq2',800);r.analog(2n,4000000n,'mq2',900,'threshold');
  const events=take(r,6000000n,quantum),text=serial(events);
  assert.match(text,/Level: 200, Alarm: OFF/);assert.match(text,/Level: 800, Alarm: ON/);assert.match(text,/Level: 800, Alarm: OFF/);
  assert.equal(r.acceptedInputs()[1].property,'threshold');
  for(const value of [-1,1024,0.5,NaN])assert.throws(()=>r.analog(3n,r.cycle(),'mq2',value),/INVALID_ANALOG_INPUT/);
  r.command(2n,5);r.command(3n,1);assert.match(serial(take(r,1000000n,quantum)),/Level: 200, Alarm: OFF/);
  return events;
 };
 assert.deepEqual(await run(4096),await run(32));
});

test('environment sensors reject wrong supply, missing ground, signal conflicts and invalid properties',()=>{
 for(const kind of ['dht22','mq2']as const){
  const missing=environmentExample(kind);missing.wires=missing.wires.filter(w=>w.id!==kind+'-GND');assert.throws(()=>configureHardware(missing),/SENSOR_POWER/);
  const supply=environmentExample(kind);supply.wires.find(w=>w.id===kind+'-VCC')!.to.pinId='3.3V';assert.throws(()=>configureHardware(supply),/SENSOR_POWER/);
  const invalid=environmentExample(kind);invalid.components[1].properties[kind==='dht22'?'temperatureC':'value']=kind==='dht22'?81:1024;assert.throws(()=>parseProject(invalid),/SCHEMA_INVALID/);
 }
 const p=environmentExample('mq2');p.wires=p.wires.filter(w=>w.id!=='mq2-DO');assert.equal(configureHardware(p).gas.length,0);
 const digital=environmentExample('mq2');digital.wires=digital.wires.filter(w=>w.id!=='mq2-AO');assert.equal(configureHardware(digital).analog.length,0);
 const conflict=environmentExample('dht22');conflict.components.push({...structuredClone(conflict.components[1]),id:'other'});for(const w of [...conflict.wires])conflict.wires.push({...structuredClone(w),id:w.id+'-other',from:{...w.from,componentId:'other'}});assert.throws(()=>configureHardware(conflict),/INPUT_MODEL_CONFLICT/);
});

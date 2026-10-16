import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {UltrasonicSensor} from '../src/ultrasonic.ts';
import {configureHardware} from '../src/hardware.ts';
import {createRuntime,type RuntimeEvent} from '../src/runtime.ts';
import {ultrasonicExample} from '../../../packages/project-schema/src/examples.ts';
import {parseProject} from '../../../packages/project-schema/src/storage.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
const firmware=await readFile(new URL('../../../tests/fixtures/compiled/ultrasonic/firmware.bin',import.meta.url));
function take(r:Awaited<ReturnType<typeof createRuntime>>,until:bigint,quantum=4096){const events:RuntimeEvent[]=[];while(r.cycle()<until&&r.state()===2)events.push(...r.advance(until,quantum));return events;}
const serial=(events:RuntimeEvent[])=>events.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte!)).join('');

test('ultrasonic requires 10 us trigger, produces known pulse widths, ignores busy triggers and resets',()=>{
 const s=new UltrasonicSensor(),other=new UltrasonicSensor();
 s.tick(0n,'HIGH',10);s.tick(159n,'LOW',10);s.tick(4000n,undefined,10);assert.equal(s.resolve(2),0);
 s.tick(5000n,'HIGH',10);s.tick(5160n,'LOW',10);
 s.tick(8359n,undefined,100);assert.equal(s.resolve(2),0);
 s.tick(8360n,undefined,100);assert.equal(s.resolve(2),1);assert.equal(other.resolve(2),0);
 assert.equal(s.resolve(0),3);
 s.tick(8400n,'HIGH',100);s.tick(8560n,'LOW',100);
 s.tick(17639n,undefined,100);assert.equal(s.resolve(2),1);
 s.tick(17640n,undefined,100);assert.equal(s.resolve(2),0);
 s.reset();assert.equal(s.resolve(2),0);
 s.tick(0n,'HIGH',0);s.tick(160n,'LOW',0);s.tick(3360n,undefined,0);assert.equal(s.resolve(2),0);
});

test('compiled Arduino pulseIn measures 2, 10, 50, 100 and 400 cm and times out without echo',async()=>{
 for(const distance of [2,10,50,100,400,0]){
  const p=ultrasonicExample();p.components[1].properties.distanceCm=distance;
  const r=await createRuntime(wasm,firmware,16000000n,p);r.command(1n,1);
  const text=serial(take(r,1000000n));
  assert.match(text,distance===0?/No echo/:new RegExp('Distance: '+distance+' cm'),`distance ${distance}: ${text}`);
 }
});

test('live distance scheduling replays across quanta, pause and reset restore device state',async()=>{
 const run=async(quantum:number)=>{
  const r=await createRuntime(wasm,firmware,16000000n,ultrasonicExample());r.command(1n,1);
  r.analog(1n,1500000n,'ultrasonic',100);r.analog(2n,3000000n,'ultrasonic',0);
  const events=take(r,5000000n,quantum),text=serial(events);
  assert.match(text,/Distance: 50 cm/);assert.match(text,/Distance: 100 cm/);assert.match(text,/No echo/);
  assert.equal(r.acceptedInputs().length,2);
  r.command(2n,2);const cycle=r.cycle();assert.deepEqual(r.advance(6000000n),[]);assert.equal(r.cycle(),cycle);
  for(const value of [1,401,NaN,-1])assert.throws(()=>r.analog(3n,cycle,'ultrasonic',value),/INVALID_ANALOG_INPUT/);
  r.command(3n,5);r.command(4n,1);assert.match(serial(take(r,1000000n,quantum)),/Distance: 50 cm/);
  return events;
 };
 assert.deepEqual(await run(4096),await run(32));
});

test('ultrasonic rejects missing ground, wrong supply, missing echo and tied trigger/echo',()=>{
 for(const pin of ['GND','ECHO']){const p=ultrasonicExample();p.wires=p.wires.filter(w=>w.id!=='ultrasonic-'+pin);assert.throws(()=>configureHardware(p),pin==='GND'?/SENSOR_POWER/:/ULTRASONIC_WIRING/);}
 const p=ultrasonicExample();p.wires.find(w=>w.id==='ultrasonic-VCC')!.to.pinId='3.3V';assert.throws(()=>configureHardware(p),/SENSOR_POWER/);
 const tied=ultrasonicExample();tied.wires.find(w=>w.id==='ultrasonic-ECHO')!.to.pinId='D9';assert.throws(()=>configureHardware(tied),/ULTRASONIC_WIRING/);
 const invalid=ultrasonicExample();invalid.components[1].properties.distanceCm=1;assert.throws(()=>parseProject(invalid),/SCHEMA_INVALID/);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {interactiveSensorExample,type InteractiveSensorKind} from '../../../packages/project-schema/src/interactive-sensor-examples.ts';
import {rangeSceneFor} from '../../../packages/project-schema/src/range-scene.ts';
import {sceneSensorCenter,sceneSensorInputs} from '../../../packages/project-schema/src/sensor-scene.ts';
import {configureHardware} from '../src/hardware.ts';
import {createRuntime,type RuntimeEvent,type Runtime} from '../src/runtime.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
function take(r:Runtime,until:bigint,quantum=4096){const out:RuntimeEvent[]=[];while(r.cycle()<until&&r.state()===2)out.push(...r.advance(until,quantum));return out;}
const text=(events:RuntimeEvent[])=>events.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte!)).join('');
const frames=(events:RuntimeEvent[])=>events.flatMap(e=>e.display?[e.display.text]:[]);
for(const kind of ['light','temperature','climate','gas']as InteractiveSensorKind[])test(kind+': compiled scene sketch measures independent live inputs and writes LCD, then resets',async()=>{
 const p=interactiveSensorExample(kind),fw=await readFile(new URL('../../../tests/fixtures/compiled/scene-'+kind+'/firmware.bin',import.meta.url));
 const initial=configureHardware(p),r=await createRuntime(wasm,fw,80000000n,p);r.command(1n,1);
 const before=take(r,2000000n);assert.ok(text(before).length>0);assert.ok(frames(before).length>0);
 const scene=rangeSceneFor(p)!,sensors=p.components.filter(c=>['photoresistor','lm35','tmp36','ntc','dht22','mq2'].includes(c.type)),center=sceneSensorCenter(sensors[0]);
 scene.objects[0].x=center.x-20;scene.objects[0].y=center.y-50;
 if(kind==='climate'){scene.objects[1].x=center.x-20;scene.objects[1].y=center.y-50;}
 let id=0n;for(const s of sensors)for(const [key,value]of Object.entries(sceneSensorInputs(s,scene)))r.analog(++id,r.cycle(),s.id,value,s.type==='dht22'?key:undefined);
 const after=take(r,kind==='climate'?38000000n:6000000n),serial=text(after),lcd=frames(after);
 assert.notEqual(serial.trim().split(/\r?\n/).at(-1),text(before).trim().split(/\r?\n/).at(-1));
 if(kind==='climate'){const values=sceneSensorInputs(sensors[0],scene);assert.ok(serial.includes('Temperature: '+values.temperatureC.toFixed(1)+' C, Humidity: '+values.humidityPercent.toFixed(1)+' %'));assert.ok(lcd.some(t=>t.includes('T: '+values.temperatureC.toFixed(1))&&t.includes('RH: '+values.humidityPercent.toFixed(1))));}
 if(kind==='gas'){assert.match(text(before),/Alarm: OFF/);assert.match(serial,/Alarm: ON/);assert.ok(lcd.some(t=>t.includes('Alarm: ON')));}
 if(kind==='temperature'){assert.equal(initial.analog.length,3);assert.ok(lcd.some(t=>t.includes('LM35:')&&t.includes('TMP36:')&&t.includes('NTC:')));}
 if(kind==='light'){const last=lcd.at(-1)!;assert.ok(last.startsWith('Light ADC:'));}
 r.command(2n,5);r.command(3n,1);const reset=take(r,2000000n);assert.equal(text(reset),text(before));
});
test('scene PIR holds two simulated seconds, retriggers on movement, clears automatically and replays across quanta',async()=>{
 const p=interactiveSensorExample('motion'),fw=await readFile(new URL('../../../tests/fixtures/compiled/scene-motion/firmware.bin',import.meta.url));
 const run=async(quantum:number)=>{
  const r=await createRuntime(wasm,fw,80000000n,p);r.command(1n,1);r.input(1n,2000000n,true,'pir');r.input(2n,18000000n,true,'pir');
  const events=take(r,54000000n,quantum),motion=events.filter(e=>e.actuator?.componentId==='pir');
  assert.match(text(events),/Clear/);assert.match(text(events),/Motion/);assert.ok(frames(events).some(t=>t.includes('Motion')));
  assert.deepEqual(motion.map(e=>e.actuator!.value),[true,true,false]);
  const second=r.acceptedInputs()[1],expired=motion.at(-1)!;assert.ok(BigInt(expired.cycle)-BigInt(second.cycle)>=32000000n);assert.ok(BigInt(expired.cycle)-BigInt(second.cycle)<=32000004n);
  assert.equal(text(events).trim().split(/\r?\n/).at(-1),'Clear');
  r.command(2n,5);r.command(3n,1);assert.ok(frames(take(r,2000000n,quantum)).some(t=>t.includes('Clear')));return events;
 };
 assert.deepEqual(await run(4096),await run(32));
});

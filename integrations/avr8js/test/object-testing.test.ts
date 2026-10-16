import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {objectTestingExample} from '../../../packages/project-schema/src/object-testing-example.ts';
import {rangeSceneFor,measureScene} from '../../../packages/project-schema/src/range-scene.ts';
import {configureHardware} from '../src/hardware.ts';
import {createRuntime,type RuntimeEvent} from '../src/runtime.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
const firmware=await readFile(new URL('../../../tests/fixtures/compiled/object-testing/firmware.bin',import.meta.url));
test('scene placement initializes Echo timing; moved target drives compiled Serial and LCD with repeatable reset',async()=>{
 const run=async(quantum:number)=>{
  const project=objectTestingExample(),sensor=project.components.find(c=>c.type==='ultrasonic')!,world=rangeSceneFor(project)!;
  assert.equal(configureHardware(project).ultrasonic[0].distanceCm,50);
  const r=await createRuntime(wasm,firmware,16000000n,project);r.command(1n,1);
  world.objects[0].y+=30;r.analog(1n,2000000n,sensor.id,measureScene(sensor,world).distanceCm);
  world.objects[0].x+=150;r.analog(2n,4000000n,sensor.id,measureScene(sensor,world).distanceCm);
  const events:RuntimeEvent[]=[];while(r.cycle()<6500000n)events.push(...r.advance(6500000n,quantum));
  const text=events.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte!)).join('');
  for(const value of ['Distance: 50 cm','Distance: 20 cm','No echo'])assert.ok(text.includes(value),text);
  const frames=events.flatMap(e=>e.display?[e.display.text]:[]);for(const value of ['50 cm','20 cm','No echo'])assert.ok(frames.some(text=>text.includes(value)),value);
  r.command(2n,5);r.command(3n,1);const reset:RuntimeEvent[]=[];while(r.cycle()<2000000n)reset.push(...r.advance(2000000n,quantum));assert.ok(reset.some(e=>e.display?.text.includes('50 cm')));
  return events;
 };
 assert.deepEqual(await run(4096),await run(32));
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {sketchLibraryExample} from '../../../packages/project-schema/src/sketch-libraries.ts';
import {createRuntime,type Runtime,type RuntimeEvent} from '../src/runtime.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
const serial=(events:RuntimeEvent[])=>events.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte!)).join('');
function take(r:Runtime,until:bigint){const out:RuntimeEvent[]=[];while(r.cycle()<until)out.push(...r.advance(until));return out;}
test('compiled ArduinoJson serializes a real document and resets deterministically',async()=>{
 const firmware=await readFile(new URL('../../../tests/fixtures/compiled/library-arduinojson/firmware.bin',import.meta.url));
 const r=await createRuntime(wasm,firmware,16000000n,sketchLibraryExample('ArduinoJson'));r.command(1n,1);
 const first=serial(take(r,1500000n));assert.match(first,/\{"lab":"ByteLab","ready":true,"value":42\}/);
 r.command(2n,5);r.command(3n,1);assert.equal(serial(take(r,1500000n)),first);
});
test('compiled Bounce2 accepts button edges once and toggles its wired LED',async()=>{
 const firmware=await readFile(new URL('../../../tests/fixtures/compiled/library-bounce2/firmware.bin',import.meta.url));
 const r=await createRuntime(wasm,firmware,16000000n,sketchLibraryExample('Bounce2'));r.command(1n,1);r.input(1n,2000000n,true,'button');r.input(2n,4000000n,false,'button');r.input(3n,6000000n,true,'button');
 const events=take(r,8000000n),text=serial(events);assert.match(text,/Bounce2 ready/);assert.equal((text.match(/LED ON/g)??[]).length,1);assert.equal((text.match(/LED OFF/g)??[]).length,1);
 assert.ok(events.some(e=>e.actuator?.componentId==='led'&&e.actuator.property==='lit'&&e.actuator.value===true));assert.ok(events.some(e=>e.actuator?.componentId==='led'&&e.actuator.property==='lit'&&e.actuator.value===false));
});

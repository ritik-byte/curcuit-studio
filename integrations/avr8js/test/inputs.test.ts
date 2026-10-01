import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createRuntime} from "../src/runtime.ts";
import {blink} from "../../../tests/fixtures/avr-programs.ts";
import fixture from "../../../tests/fixtures/uno-led-button.project.json" with {type:"json"};
const wasm=await readFile(new URL("../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm",import.meta.url));
const program=await readFile(new URL("../../../tests/fixtures/compiled/button/firmware.bin",import.meta.url));
test("profile runtime: circuit validation blocks invalid run, preserves editing graph",async()=>{
 const broken=structuredClone(fixture); broken.wires=[];
 await assert.rejects(()=>createRuntime(wasm,program,10000n,broken),/FLOATING_BUTTON/);
 assert.equal(broken.wires.length,0);
});
test("trace quota returns every accepted event including the last partial batch",async()=>{
 const r=await createRuntime(wasm,blink,9000000n,fixture);r.command(1n,1);
 const events=[];
 assert.throws(()=>{while(true)events.push(...r.advance(9000000n));},/TRACE_LIMIT/);
 events.push(...r.drainFaultEvents());
 assert.equal(events.length,100000);
 assert.equal(events.at(-1)?.sequence,"100000");
 assert.deepEqual(r.drainFaultEvents(),[]);
});
test("recorded button inputs replay identically across instruction quanta and reset",async()=>{
 const traces=[];
 for(const quantum of [1,7,4096]) {
  const r=await createRuntime(wasm,program,10000n,fixture); r.command(1n,1);
  r.input(1n,2000n,true); r.input(2n,4000n,false); r.input(3n,4000n,true); r.input(4n,6000n,false);
  const trace=[]; while(r.cycle()<8000n) trace.push(...r.advance(8000n,quantum));
  traces.push(trace);
  assert.equal(r.acceptedInputs().length,4);
  assert.equal(trace.filter(e=>e.pin==="D13").map(e=>e.drive).join(","),"LOW,HIGH,LOW");
  r.command(2n,5); assert.deepEqual(r.acceptedInputs(),[]); assert.equal(r.generation(),2n);
 }
 assert.deepEqual(traces[0],traces[1]); assert.deepEqual(traces[1],traces[2]);
});

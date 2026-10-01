import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRuntime } from "../src/runtime.ts";
import { blink, words } from "../../../tests/fixtures/avr-programs.ts";

const wasm = await readFile(new URL("../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm", import.meta.url));

test("FR-006/007: actual Rust WASM core accepts MCU progress and sequences GPIO", async () => {
  const run = await createRuntime(wasm, blink, 100n);
  run.command(1n, 1);
  const events = Array.from({ length: 4 }, () => run.step()).flat();
  assert.deepEqual(events, [
    { schemaVersion: 1, generation: "1", cycle: "2", sequence: "1", pin: "D13", drive: "LOW" },
    { schemaVersion: 1, generation: "1", cycle: "4", sequence: "2", pin: "D13", drive: "HIGH" },
    { schemaVersion: 1, generation: "1", cycle: "6", sequence: "3", pin: "D13", drive: "LOW" },
  ]);
});

test("exact virtual-time limit reports a limit error instead of a stalled run",async()=>{
  const run=await createRuntime(wasm,blink,2n);run.command(1n,1);run.step();run.step();
  assert.equal(run.cycle(),2n);assert.throws(()=>run.advance(10n),{message:"CORE_5"});assert.equal(run.state(),5);
});
test("FR-009: Rust pause prevents emulator advancement; reset creates clean generation", async () => {
  const run = await createRuntime(wasm, blink, 100n);
  run.command(1n, 1); run.step(); run.step();
  run.command(2n, 2);
  for (let i = 0; i < 10; i++) assert.deepEqual(run.step(), []);
  assert.equal(run.cycle(), 2n);
  run.command(3n, 3); assert.equal(run.step()[0].drive, "HIGH");
  run.command(4n, 5); run.command(4n, 5);
  assert.equal(run.generation(), 2n); assert.equal(run.cycle(), 0n);
  run.command(5n, 1); run.step();
  assert.deepEqual(run.step(), [
    { schemaVersion: 1, generation: "2", cycle: "2", sequence: "1", pin: "D13", drive: "LOW" },
  ]);
});
test("NFR-003/009: invalid controls/limits fail with stable errors", async () => {
  await assert.rejects(() => createRuntime(wasm, blink, 0n), { message: "CORE_2" });
  const run = await createRuntime(wasm, blink, 3n);
  assert.throws(() => run.command(1n, 3), { message: "CORE_1" });
  run.command(2n, 1); run.step(); run.step();
  assert.throws(() => run.step(), { message: "CORE_5" });
  assert.deepEqual(run.step(), []);
});
test("NFR-002: fresh WASM instances and different consumption batch sizes preserve exact trace", async () => {
  let expected: unknown;
  for (const batchSize of [1, 2, 5, 7, 10]) {
    const run = await createRuntime(wasm, blink, 100n); run.command(1n, 1);
    const trace = [];
    for (let offset = 0; offset < 10; offset += batchSize) {
      for (let i = offset; i < Math.min(offset + batchSize, 10); i++) trace.push(...run.step());
    }
    assert.equal(run.cycle(), 18n);
    if (expected) assert.deepEqual(trace, expected); else expected = trace;
  }
});

test("NFR-005: engine failure puts the Rust core in a terminal state", async () => {
  const run = await createRuntime(wasm, words(0x9588), 100n);
  run.command(1n, 1);
  assert.throws(() => run.step(), { message: "UNSUPPORTED_INSTRUCTION" });
  assert.deepEqual(run.step(), []);
  assert.throws(() => run.command(2n, 3), { message: "CORE_1" });
});

test("NFR-004: JS-to-WASM arguments cannot wrap modulo u64", async () => {
  await assert.rejects(() => createRuntime(wasm, blink, 18446744073709551716n), { message: "INVALID_CYCLE" });
  const run = await createRuntime(wasm, blink, 100n);
  assert.throws(() => run.command(18446744073709551617n, 1), { message: "INVALID_CYCLE" });
});

test("P0: bounded batches preserve every canonical event and pause/reset semantics", async () => {
  const single=await createRuntime(wasm,blink,100n);single.command(1n,1);
  const expected=[];while(single.cycle()<60n)expected.push(...single.step());
  for(const quantum of [1,2,7,64]){
    const run=await createRuntime(wasm,blink,100n);run.command(1n,1);
    const actual=[];while(run.cycle()<60n)actual.push(...run.advance(60n,quantum));
    assert.deepEqual(actual,expected);
    run.command(2n,2);assert.deepEqual(run.advance(90n,quantum),[]);assert.equal(run.cycle(),60n);
    run.command(3n,5);assert.equal(run.cycle(),0n);
  }
});

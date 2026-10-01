import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

interface Core {
  configure(max: bigint): number;
  command(id: bigint, kind: number): number;
  state(): number;
  cycle(): bigint;
  generation(): bigint;
  commit_step(cycle: bigint): number;
  next_sequence(): bigint;
}
async function fresh(): Promise<Core> {
  const bytes = await readFile(new URL("../target/wasm32-unknown-unknown/release/circuit_sim_core.wasm", import.meta.url));
  const module = await WebAssembly.instantiate(bytes);
  return module.instance.exports as unknown as Core;
}
// States: CREATED=0 READY=1 RUNNING=2 PAUSED=3 STOPPED=4 FAILED=5.
// Commands: START=1 PAUSE=2 RESUME=3 STOP=4 RESET=5.
// Results: OK=0 INVALID_STATE=1 INVALID_ARGUMENT=2 STALE_COMMAND=3 TIME_ERROR=4 LIMIT=5.

test("FR-009: configure, start, pause, resume, stop; terminal run cannot resume", async () => {
  const core = await fresh();
  assert.equal(core.configure(100n), 0); assert.equal(core.state(), 1);
  assert.equal(core.command(1n, 1), 0); assert.equal(core.state(), 2);
  assert.equal(core.commit_step(7n), 0); assert.equal(core.cycle(), 7n);
  assert.equal(core.command(2n, 2), 0); assert.equal(core.state(), 3);
  assert.equal(core.commit_step(8n), 1); assert.equal(core.cycle(), 7n);
  assert.equal(core.command(3n, 3), 0);
  assert.equal(core.command(4n, 4), 0); assert.equal(core.state(), 4);
  assert.equal(core.command(5n, 3), 1); assert.equal(core.state(), 4);
});
test("FR-009: repeated control command id is idempotent and reused/stale id fails", async () => {
  const core = await fresh(); core.configure(100n);
  assert.equal(core.command(1n, 1), 0);
  assert.equal(core.command(1n, 1), 0);
  assert.equal(core.command(1n, 2), 3);
  assert.equal(core.command(0n, 4), 3);
  assert.equal(core.state(), 2);
});
test("NFR-001: reject backwards/equal time and advancement outside RUNNING", async () => {
  const core = await fresh(); core.configure(100n);
  assert.equal(core.commit_step(1n), 1);
  core.command(1n, 1); assert.equal(core.commit_step(10n), 0);
  assert.equal(core.commit_step(9n), 4);
  assert.equal(core.commit_step(10n), 4);
  assert.equal(core.cycle(), 10n);
});
test("NFR-003: virtual cycle limit prevents silent continued execution", async () => {
  const core = await fresh(); core.configure(10n); core.command(1n, 1);
  assert.equal(core.commit_step(9n), 0);
  assert.equal(core.commit_step(11n), 5);
  assert.equal(core.state(), 5);
  assert.equal(core.cycle(), 9n);
  assert.equal(core.commit_step(12n), 1);
});
test("T-SIM-RESET: new generation resets time and event sequence; repeated reset is inert", async () => {
  const core = await fresh(); core.configure(100n); core.command(1n, 1);
  core.commit_step(7n);
  assert.equal(core.next_sequence(), 1n); assert.equal(core.next_sequence(), 2n);
  assert.equal(core.command(2n, 5), 0);
  assert.equal(core.generation(), 2n); assert.equal(core.cycle(), 0n);
  assert.equal(core.state(), 1); assert.equal(core.next_sequence(), 1n);
  assert.equal(core.command(2n, 5), 0); assert.equal(core.generation(), 2n);
});
test("NFR-003: invalid limits and unknown commands fail without changing state", async () => {
  const core = await fresh();
  for (const max of [0n, 960000001n]) assert.equal(core.configure(max), 2);
  assert.equal(core.state(), 0);
  assert.equal(core.command(1n, 99), 2);
  assert.equal(core.configure(100n), 0);
  assert.equal(core.configure(100n), 1);
});


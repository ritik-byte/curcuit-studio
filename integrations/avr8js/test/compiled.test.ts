import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { UnoAdapter } from "../src/adapter.ts";
import { createRuntime } from "../src/runtime.ts";
import { words } from "../../../tests/fixtures/avr-programs.ts";
const program = (name: string) => readFile(new URL(`../../../tests/fixtures/compiled/${name}/firmware.bin`, import.meta.url));
const wasm = await readFile(new URL("../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm", import.meta.url));

test("P0: offline-compiled Arduino blink runs with timer0 interrupts and deterministic traces", async () => {
  const bytes = await program("blink");
  let golden: unknown;
  for (let repeat = 0; repeat < 10; repeat++) {
    const run = await createRuntime(wasm, bytes, 4_000_000n); run.command(1n, 1);
    const trace = [];
    while (run.cycle() < 3_300_000n) trace.push(...(repeat === 0 ? run.step() : run.advance(3_300_000n, 4096)));
    assert.deepEqual(trace.filter(e => e.pin === "D13").map(e => e.drive), ["LOW", "HIGH", "LOW", "HIGH"]);
    const transitions = trace.filter(e => e.pin === "D13");
    for (let i = 2; i < transitions.length; i++) {
      const delta = BigInt(transitions[i].cycle) - BigInt(transitions[i - 1].cycle);
      // Arduino delay(100), 16 MHz: allow less than one timer overflow of phase error.
      assert.ok(delta >= 1_583_616n && delta <= 1_616_384n, String(delta));
    }
    if (golden) assert.deepEqual(trace, golden); else golden = trace;
  }
});

test("P0: accepting Arduino startup does not admit ADC conversion, UART, or PWM", () => {
  for (const [address, value] of [[0x7a, 0xc7], [0xc1, 8], [0x44, 0x83], [0x80, 0x81]]) {
    const ldi = 0xe000 | ((value & 0xf0) << 4) | (value & 15);
    const engine = new UnoAdapter(words(ldi, 0x9300, address));
    engine.step();
    assert.throws(() => engine.step(), /UNSUPPORTED_IO_WRITE/);
  }
});

test("P0: compiled button reads pull-up and driven levels; reset clears peripherals", async () => {
  const engine = new UnoAdapter(await program("button"));
  let cycle = 0n; let drive: string | undefined;
  function advance(to: bigint) { while (cycle < to) { const step = engine.step(); cycle = step.cycle; for (const e of step.gpio) if (e.pin === "D13") drive = e.drive; } }
  engine.injectD2(true); advance(20_000n); assert.equal(drive, "LOW");
  engine.injectD2(false); advance(40_000n); assert.equal(drive, "HIGH");
  engine.injectD2(true); advance(60_000n); assert.equal(drive, "LOW");
  engine.reset(); assert.equal(engine.snapshot().cycle, 0n);
  cycle=0n;drive=undefined;engine.injectD2(true);advance(20_000n);assert.equal(drive,"LOW");
});

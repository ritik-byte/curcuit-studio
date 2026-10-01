import { test } from "node:test";
import assert from "node:assert/strict";
import { UnoAdapter } from "../src/adapter.ts";
import { blink, input, dirty } from "../../../tests/fixtures/avr-programs.ts";

test("FR-006: exact Uno memory configuration and copied firmware", () => {
  const program = blink.slice(); const engine = new UnoAdapter(program);
  const snapshot = engine.snapshot();
  assert.equal(snapshot.flashBytes, 32768);
  assert.equal(snapshot.sramBytes, 2048);
  assert.equal(snapshot.data.length, 2048 + 256);
  program.fill(0);
  engine.step();
  assert.equal(engine.snapshot().data[16], 32);
});

test("FR-007: GPIO direction and edges at documented instruction-end observations", () => {
  const engine = new UnoAdapter(blink);
  const trace = Array.from({ length: 5 }, () => engine.step()).flatMap(step => step.gpio);
  assert.deepEqual(trace, [
    { cycle: 2n, pin: "D13", drive: "LOW" },
    { cycle: 4n, pin: "D13", drive: "HIGH" },
    { cycle: 6n, pin: "D13", drive: "LOW" },
  ]);
  assert.equal(engine.snapshot().cycle, 8n);
});

test("T-SIM-BUTTON: injected high/low reaches firmware IN instruction", () => {
  const engine = new UnoAdapter(input);
  engine.step(); engine.step(); engine.injectD2(true); engine.step();
  assert.equal(engine.snapshot().data[17] & 4, 4);
  engine.step(); engine.injectD2(false); engine.step();
  assert.equal(engine.snapshot().data[17] & 4, 0);
});

test("T-SIM-RESET: reset clears RAM, cycles, ports, inputs and queued observations", () => {
  const engine = new UnoAdapter(dirty);
  for (let i = 0; i < 5; i++) engine.step();
  assert.equal(engine.snapshot().data[0x100], 32);
  assert.ok(engine.snapshot().cycle > 0n);
  engine.injectD2(true); engine.reset();
  assert.deepEqual(engine.snapshot(), new UnoAdapter(dirty).snapshot());
  assert.deepEqual(engine.step(), new UnoAdapter(dirty).step());
});

test("NFR-002: ten fresh engine runs yield independently specified GPIO trace", () => {
  const expected = [
    { cycle: 2n, pin: "D13", drive: "LOW" },
    { cycle: 4n, pin: "D13", drive: "HIGH" },
    { cycle: 6n, pin: "D13", drive: "LOW" },
    { cycle: 10n, pin: "D13", drive: "HIGH" },
    { cycle: 12n, pin: "D13", drive: "LOW" },
  ];
  for (let run = 0; run < 10; run++) {
    const engine = new UnoAdapter(blink);
    assert.deepEqual(Array.from({ length: 7 }, () => engine.step()).flatMap(step => step.gpio), expected);
  }
});

test("NFR-003: snapshots do not expose mutable engine memory", () => {
  const engine = new UnoAdapter(blink);
  const snapshot = engine.snapshot(); snapshot.data[16] = 99;
  assert.equal(engine.snapshot().data[16], 0);
});

test("T-SIM-LOAD: reject empty, truncated and oversized program images", () => {
  for (const program of [new Uint8Array(), new Uint8Array(1), new Uint8Array(32258)]) {
    assert.throws(() => new UnoAdapter(program), { message: "INVALID_PROGRAM_SIZE" });
  }
});


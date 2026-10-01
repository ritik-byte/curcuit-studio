import { test } from "node:test";
import assert from "node:assert/strict";
import { UnoAdapter } from "../src/adapter.ts";
import { words } from "../../../tests/fixtures/avr-programs.ts";

test("P0: unknown and non-ATmega328P opcode families fail closed", () => {
  for (const opcode of [0x0001,0x9598,0x9519,0x9419,0x95d8,0x9006,0x9007,0x9205,0x9206,0x9207]) {
    assert.throws(() => new UnoAdapter(words(opcode)).step(), /UNSUPPORTED_INSTRUCTION/, opcode.toString(16));
  }
});
test("P0: truncated two-word instructions cannot read padding as operands", () => {
  for (const opcode of [0x940c,0x940e,0x9000,0x9200]) {
    assert.throws(() => new UnoAdapter(words(opcode)).step(), /TRUNCATED_INSTRUCTION/);
  }
});
test("P0: stack return and stack writes cannot silently wrap SRAM", () => {
  for (const opcode of [0x9508,0x9518,0x900f]) assert.throws(() => new UnoAdapter(words(opcode)).step(), /STACK_RANGE/);
  // LDI r16,0; OUT SPL,r16; OUT SPH,r16; PUSH r0.
  const engine=new UnoAdapter(words(0xe000,0xbf0d,0xbf0e,0x920f));
  engine.step();engine.step();engine.step();assert.throws(()=>engine.step(),/STACK_RANGE/);
});

test("P0: Timer1/2 counting and interrupt configuration are outside the profile", () => {
  for (const address of [0x84,0x85,0xb2,0x6f,0x70]) {
    assert.throws(()=>new UnoAdapter(words(0x9100,address)).step(),/UNSUPPORTED_IO_READ/);
    assert.throws(()=>new UnoAdapter(words(0x9300,address)).step(),/UNSUPPORTED_IO_WRITE/);
  }
});

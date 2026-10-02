import { test } from "node:test";
import assert from "node:assert/strict";
import { UnoAdapter } from "../src/adapter.ts";
import { words } from "../../../tests/fixtures/avr-programs.ts";

test("FR-010: explicit unsupported instructions fail before executing", () => {
  for (const opcode of [0x9588, 0x95a8, 0x95e8, 0x95f8, 0x9304, 0xffff]) {
    const engine = new UnoAdapter(words(opcode));
    assert.throws(() => engine.step(), { message: "UNSUPPORTED_INSTRUCTION" });
    assert.equal(engine.snapshot().cycle, 0n);
    assert.throws(() => engine.step(), { message: "ENGINE_FAILED" });
  }
});
test("FR-010: ADC conversion write and SPI read fail instead of silently reading zero", () => {
  const adc = new UnoAdapter(words(0xe400, 0x9300, 0x007a)); // r16=64; STS ADCSRA,r16
  adc.step();
  assert.throws(() => adc.step(), { message: "UNSUPPORTED_IO_WRITE:122" });
  const spi = new UnoAdapter(words(0x9100, 0x004e)); // LDS r16,SPDR
  assert.throws(() => spi.step(), { message: "UNSUPPORTED_IO_READ:78" });
});
test("NFR-003: an indirect write also goes through the I/O capability guard", () => {
  const engine = new UnoAdapter(words(0xe7aa, 0xe0b0, 0xe400, 0x930c)); // X=0x7a; r16=64; ST X,r16
  engine.step(); engine.step(); engine.step();
  assert.equal(engine.snapshot().data[26], 0x7a);
  assert.throws(() => engine.step(), { message: "UNSUPPORTED_IO_WRITE:122" });
});
test("T-SIM-LOAD: instruction fetch cannot continue outside supplied program image", () => {
  const engine = new UnoAdapter(words(0x0000)); engine.step();
  assert.throws(() => engine.step(), { message: "PROGRAM_COUNTER_RANGE" });
});
test('unimplemented GPIO writes cannot silently disappear',()=>{
 const engine=new UnoAdapter(words(0xe100,0xb904)); // r16=16; OUT DDRB,r16 selects D12
 engine.step();assert.throws(()=>engine.step(),/UNSUPPORTED_GPIO_WRITE/);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCycle, formatCycle } from "../src/time.ts";

test("NFR-001/004: decimal wire cycles preserve all u64 bits beyond JS safe integer", () => {
  for (const value of ["0", "1", "9007199254740993", "18446744073709551615"]) {
    assert.equal(parseCycle(value), BigInt(value));
    assert.equal(formatCycle(parseCycle(value)), value);
  }
});
test("NFR-001: 16 MHz cycle remains 62.5 ns without rounded canonical time", () => {
  assert.equal(parseCycle("1") * 125n, 125n); // doubled nanoseconds
});
test("NFR-004: reject noncanonical, negative, numeric, fractional and overflowing cycles", () => {
  for (const value of ["", "01", "-1", "+1", "1.0", "1e3", " 1", "1\n", "18446744073709551616", 1, null, {}, "9".repeat(1000)]) {
    assert.throws(() => parseCycle(value), { message: "INVALID_CYCLE" });
  }
  for (const value of [-1n, 18446744073709551616n]) {
    assert.throws(() => formatCycle(value), { message: "INVALID_CYCLE" });
  }
});

test("NFR-004: no trailing line terminators are accepted as canonical cycles", () => {
  for (const value of ["1\r", "1\u2028", "1\u2029"]) {
    assert.throws(() => parseCycle(value), { message: "INVALID_CYCLE" });
  }
});

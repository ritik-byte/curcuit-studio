// Hand-encoded AVR instructions, not generated golden output.
// OUT/LDI/IN = 1 cycle, SBI/CBI/RJMP = 2 cycles; STS = 2 cycles.
// See Microchip AVR Instruction Set Manual and the fixture notes.
export function words(...values: number[]): Uint8Array {
  return new Uint8Array(values.flatMap(word => [word & 255, word >>> 8]));
}
export const blink = words(
  0xe200, // LDI r16, 0x20
  0xb904, // OUT DDRB, r16
  0x9a2d, // SBI PORTB, 5
  0x982d, // CBI PORTB, 5
  0xcffd, // RJMP -3 -> SBI
);
export const input = words(
  0xe004, // LDI r16, 4
  0xb90b, // OUT PORTD, r16 (D2 pull-up)
  0xb119, // IN r17, PIND
  0xcffe, // RJMP -2 -> IN
);
export const dirty = words(
  0xe200, // LDI r16, 0x20
  0x9300, 0x0100, // STS 0x100, r16
  0xb904, // OUT DDRB, r16
  0x9a2d, // SBI PORTB, 5
  0xcfff, // RJMP -1
);


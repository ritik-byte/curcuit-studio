const U64_MAX = 18446744073709551615n;

export function parseCycle(value: unknown): bigint {
  if (typeof value !== "string" || value.length > 20 || !/^(0|[1-9][0-9]*)$/.test(value)
      || value.endsWith("\n")) throw new Error("INVALID_CYCLE");
  const cycle = BigInt(value);
  if (cycle > U64_MAX) throw new Error("INVALID_CYCLE");
  return cycle;
}
export function formatCycle(value: bigint): string {
  if (typeof value !== "bigint" || value < 0n || value > U64_MAX) throw new Error("INVALID_CYCLE");
  return value.toString();
}


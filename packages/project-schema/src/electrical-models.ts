export const ELECTRICAL_MODEL_REVISION='nominal-electrical-v1';
// Nominal, steady-state models. Units are explicit; no random tolerances or heat solver.
export const temperatureTypes = ['ntc', 'lm35', 'tmp36'] as const;
export type TemperatureType = typeof temperatureTypes[number];
export function temperatureRange(type: string): [number, number] {
  return type === 'lm35' ? [2, 150] : type === 'tmp36' ? [-40, 125] : [-40, 125];
}
export function temperatureVoltage(type: string, temperatureC: number, supplyMv: number): number {
  const [min, max] = temperatureRange(type);
  if (!temperatureTypes.includes(type as TemperatureType) || !Number.isFinite(temperatureC) || temperatureC < min || temperatureC > max)
    throw new Error('INVALID_ANALOG_INPUT');
  if (![3300, 5000].includes(supplyMv) || type === 'lm35' && supplyMv < 4000)
    throw new Error('SENSOR_SUPPLY_RANGE');
  if (type === 'lm35') return Math.round(10 * temperatureC);
  if (type === 'tmp36') return Math.round(500 + 10 * temperatureC);
  // Murata NCP18XH103F03RB nominal R25=10k, B25/50=3380K.
  // Modeled module: 10k fixed resistor to VCC, NTC to GND. Beta is an approximation.
  const r = 10000 * Math.exp(3380 * (1 / (temperatureC + 273.15) - 1 / 298.15));
  return Math.round(supplyMv * r / (10000 + r));
}
export function ledBranch(resistanceOhms: number, forwardV = 2, supplyV = 5) {
  if (!Number.isFinite(resistanceOhms) || resistanceOhms <= 0) throw new Error('INVALID_RESISTANCE');
  if (!Number.isFinite(forwardV) || forwardV < 0 || !Number.isFinite(supplyV)) throw new Error('INVALID_VOLTAGE');
  const currentA = Math.max(0, supplyV - forwardV) / resistanceOhms;
  return { currentMa: currentA * 1000, resistorPowerW: currentA ** 2 * resistanceOhms, forwardV };
}
// Generic LEDs have no vendor part number: these are disclosed model assumptions.
export function ledForwardVoltage(color: string) { return ({red:2, yellow:2.1, green:2.2, blue:3.2} as Record<string, number>)[color] ?? 2; }

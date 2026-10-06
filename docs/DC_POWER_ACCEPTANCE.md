# Realistic DC power and mechanical load

Completed 2026-10-06. DC model revision: `dc-circuit-v3`.
Installed in the existing local WSL2 app; no cloud deployment.

## Review and delivered behavior

The preceding DC engine used an ideal 9V battery and a motor with only viscous
friction. It could not demonstrate supply sag or an externally loaded shaft.
This phase adds optional equivalent-source resistance and opposing motor load,
retaining zero-resistance/no-load defaults for existing projects.

- Battery Properties: internal resistance of 0 (ideal), or 0.001–100 ohms, and an
  optional simulation current-trip threshold of 0–10,000mA (0 disables the trip).
- Battery readings: terminal voltage, total supplied current, terminal output
  power and internal resistive loss. Current mode in Instruments accepts the battery.
- Motor Properties: opposing load of 0–100mN·m. The load opposes either rotation
  direction and can hold a stationary shaft. A stalled motor still draws current.
- Motor readings: speed, electromagnetic torque, electrical input power, winding
  resistive loss and stall indication. The canvas shows battery readings and STALLED.
- Circuit → Electrical checks now solves the saved startup state, reporting supply
  voltage/current/loss and startup overload or stall diagnostics.
- Current-trip failures identify the battery, measured current and configured
  threshold. Correcting the setting/load permits a new run. No physical current
  clamp, fuse or battery protection circuit is implied.
- New **See what happens under load** landing example, also available through
  **Examples → Battery sag and motor load lab**.
- Invalid parameters are rejected at import and in the new property controls.
  Editing a circuit clears old actuator readings. Settings round-trip through
  local save and project export/import. Reset clears readings and dynamic state.
- AVR execution rejects nonzero DC-only battery settings instead of ignoring them.

## Equations and checks

Battery: `Vterminal = 9 - I * Rinternal`; internal loss `I² * Rinternal`.
Motor: `I = (V - kω) / Rw`; torque `kI`; winding loss `I² * Rw`;
`J dω/dt = kI - bω - opposing load`. Static load holds at zero if drive torque
does not exceed it. Existing generic motor parameters remain unchanged.

The example uses 2 ohms source resistance, a 600mA trip, and 4mN·m motor load.
With the existing 18-ohm winding, startup current is 450mA and terminal voltage
is 8.1V. Battery loss is 0.405W and winding loss is 3.645W at startup. The model's
steady speed is approximately 1592rpm. A 10mN·m load holds the shaft stalled.
These values are controlled experiment parameters, not vendor component ratings.

The equivalent-source approach follows the relationship between load current and
voltage drop described in [Energizer's internal-resistance bulletin](https://www.data.energizer.com/pdfs/batteryir.pdf).
It deliberately omits the bulletin's dynamic, discharge and temperature effects.
Motor torque/current and speed/back-EMF relationships were reviewed against
[maxon's motor simulation notes](https://support.maxongroup.com/hc/en-us/articles/360013761160-Motor-data-and-simulation).
Generic constants are not attributed to a particular maxon product.

## Validation

- 156 Node tests passed, including six new power-model cases. After tightening
  the nonzero resistance boundary, all 19 targeted power/DC/instrument tests passed.
- New checks cover known startup sag, source/load power balance, analytical steady
  speed, reverse polarity, holding stall, stopping without artificial reversal,
  parallel loads, ideal-default compatibility, trips, shorts, invalid parameters,
  storage, AVR profile rejection, deterministic input replay and reset.
- TypeScript and production build passed.
- Chrome and Edge power acceptance passed for the landing example, preflight,
  real worker readings, Instruments battery current, stall/loss, invalid edits,
  save/reload, trip diagnostics/recovery, reset and widths 320/390/768.
- Existing Chrome/Edge home acceptance passed: code-free motor and LED circuits,
  actual Arduino compile/run, navigation, saved-project recovery and save failures.

Evidence: [power browser results](evidence/dc-power-e2e.json),
[running meter and stalled motor](evidence/dc-power-chrome.png),
[trip diagnostic](evidence/dc-power-trip-chrome.png), and
[home regression results](evidence/bytelab-e2e.json).

## Boundaries

One 9V source and up to 64 supported load branches remain the code-free profile.
Source resistance is fixed; there is no capacity, chemistry, discharge curve,
temperature, thermal failure or regulator model. Motor inductance, flyback,
gear trains and changing mechanical load during Run are not modeled. Resistive
loss is reported in watts, not temperature. Direct battery shorts remain rejected
even when nonzero internal resistance would make their current finite.

AVR supply rails retain their ideal model. Capacitors, general transient analog
circuits, and execution for ESP32/Pico/STM32 remain outside this phase.

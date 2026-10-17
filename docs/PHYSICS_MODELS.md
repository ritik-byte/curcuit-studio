# Physics models and verification

DC model revision: `dc-circuit-v4`.

The code-free circuit solver uses nodal analysis (Kirchhoff's current law),
Ohm's law `I = V/R`, and power `P = VI = I²R` for resistive branches.
It solves series, parallel and shared-node networks rather than assigning
readings from component appearance or position.

Supported DC parts are a single 9 V source, resistors, generic LEDs, generic
buzzers, DC motors, switches/buttons, and breadboard connections. A battery's
configured internal resistance produces `Vterminal = 9 - I Rinternal` and
loss `I² Rinternal`.

The generic motor uses `I = (V - kω)/R`, torque `kI`, and
`J dω/dt = kI - bω - opposing load`, with static holding at zero speed.
Mechanics use explicit Euler integration with steps at most 1 ms. Motor
electrical readings describe the start of the step; speed/angle describe its
end. This finite-step approximation is not an exact continuous-time solution.

LEDs use a color-dependent forward voltage and 15 Ω conducting resistance,
with a 20 mA model limit. An active-set iteration must converge before
readings are published. An off LED has a numerical 1 nS conductance to keep
disconnected networks solvable; leakage at nanamp scale is not a calibrated
semiconductor leakage model. LED displayed current excludes this off-state
regularization. Light is suppressed below 1 µA, and brightness above that
threshold scales with current without an artificial 10% brightness floor.

LM35 uses 10 mV/°C; TMP36 uses 500 mV + 10 mV/°C. The modeled NTC module
uses a 10 kΩ divider and the beta equation with R25 = 10 kΩ and B = 3380 K.
Their output helper returns rounded millivolts. Existing sensor range, wiring,
supply and ADC checks still apply. Environmental scenes remain educational
approximations, as described in `INTERACTIVE_SENSOR_SCENES.md`.

Runtime steps stop at requested cycle boundaries and scheduled contact
changes. At a contact boundary, electrical readings are refreshed with zero
mechanical elapsed time. A failed electrical/rating check does not commit
partially advanced motor dynamics. Nonconvergent networks produce an explicit
diagnostic instead of unreliable results.

## Validation

`npm.cmd test` includes analytical checks in
`integrations/avr8js/test/physics.test.ts`, as well as the existing DC, power,
instrument and sensor suites. Checks cover a loaded voltage divider,
junction current balance, power balance, LED resistance/brightness,
series and reversed LEDs, fractional runtime boundaries, scheduled contact
readings, sensor reference points and nonfinite voltage rejection.

## SPICE analog analysis

Added October 16, 2026. Analog model revision: `ngspice-analog-v1`.
The local analysis service uses the installed ngspice 42 engine, separate
from the interactive DC and AVR runtimes described above. Its implementation,
validation and operating instructions are in [ANALOG_ANALYSIS.md](ANALOG_ANALYSIS.md).

This mode now supports capacitor/inductor transients, RLC networks, DC bias,
AC response, diode/BJT/MOSFET equations with semiconductor temperature,
a finite-gain op-amp macromodel, noise spectra, repeatable sampled sensor
noise, motor winding inductance and wired flyback diodes, and battery SOC
with an equivalent polarization circuit. These are physical device models
with explicit assumptions rather than universal models of every real part.

AVR execution still uses its separate hardware profile and ideal supply rails.
There is no analog/firmware co-simulation. Battery electrochemistry, aging,
thermal self-heating and manufacturer-specific device calibration require
additional models or measured parameters. Environmental scene propagation
remains an educational approximation. Adding a catalog entry still requires
an implemented and validated device model before it can execute.

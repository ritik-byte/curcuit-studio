# HC-SR04 simulation

The optional [object-testing environment](OBJECT_TESTING_ACCEPTANCE.md) derives
distance from movable canvas targets and feeds this same Echo model. The original
manual-distance example remains available.

The HC-SR04 catalog entry now has an execution model. A powered sensor requires
separate supported digital pins for TRIG and ECHO. Missing ground, wrong supply,
unconnected signals, tied TRIG/ECHO and conflicting driven inputs are rejected.

The Worker observes compiled firmware's GPIO edges at instruction boundaries.
A HIGH trigger lasting at least 160 cycles (10 µs at 16 MHz), ending LOW, schedules
an Echo pulse after a fixed 3,200-cycle burst delay. The pulse lasts
`round(distanceCm * 58 * 16)` cycles. Distance is sampled when the trigger falls;
changing distance during an Echo does not change that measurement. Triggers during
a pending Echo are ignored. The fixed delay is a simulator assumption.

Distance is 2–400 cm; a stored/live value of 0 selects **No echo**. This drives
ECHO LOW and lets the firmware's timeout execute. The UI exposes distance and
No echo independently of source editing. Changes use the existing ordered Rust
input queue and trace records. Pause freezes execution; reset clears pending
Echo timing and restores project values.

The example uses real Arduino `pulseInLong(10, HIGH, 30000UL)`, rounds its measured
duration to centimeters, and waits 65 ms between measurements. `pulseIn` is also
executable, but its loop counting can under-read when Timer0 interrupts run.
External-interrupt and timer-capture libraries are outside the execution profile.

Reference: [HC-SR04 datasheet hosted by SparkFun](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf).
No acoustic propagation scene, target reflectivity, beam angle, temperature,
interference, current consumption or noise is modeled.

## Validation

- `node scripts/compile-ultrasonic-fixture.mjs` builds the fixture through the
  local isolated Arduino builder and records source/firmware hashes.
- `npm.cmd test` covers trigger threshold, exact nominal pulse timing,
  independent device state, busy-trigger behavior, invalid wiring and input,
  compiled readings at 2/10/50/100/400 cm, no-echo timeout, live changes,
  deterministic replay at two instruction quanta, pause and reset.
- `npm.cmd run typecheck` validates TypeScript.
- `npm.cmd run test:ultrasonic` exercises the example in Chrome and Edge using
  a real sketch build, live readings at 2/10/50/75/100/400 cm, no echo,
  pause/resume, reset and Worker cleanup. Evidence and screenshots are saved to
  `docs/evidence/ultrasonic-e2e.json` and `ultrasonic-{chrome,edge}.png`.

Browser checks use fresh isolated profiles and do not modify projects in the
user's usual browser profile.

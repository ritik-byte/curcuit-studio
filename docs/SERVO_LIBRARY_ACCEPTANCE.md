# Servo library execution

Delivered locally on 2026-10-06. Open **Code → Libraries → Open Servo example**
or **Examples → Servo library example**, build, then Run. Select the potentiometer
in Properties and move its slider. The two servos rotate in opposite directions.
The existing manual-pulse knob example remains available.

## Execution and scope

The installed, checksum-pinned Arduino Servo 1.3.0 library executes as compiled
AVR instructions. There is no source-code parsing or UI-generated animation.
Timer counters and compare-A interrupts schedule firmware GPIO transitions;
each connected servo derives its own angle from the resulting pulse width.

- Uno / Nano: Timer1, up to 12 library channels on D2–D13.
- Mega: Timer5, Timer1, Timer3, Timer4, up to 48 library channels on D2–D53.
- A validated wired servo enables the additional timer execution profile.
- Counter and compare-A registers are available; interrupts require normal
  counting with prescale 8. Arduino startup values remain accepted. Hardware
  compare outputs, capture, other timer interrupts, Timer2 and general PWM remain
  unsupported. Conflicting timer configuration fails with an explanation.
- Servo power and return connections must still satisfy the existing 5V topology
  checks. A missing supply never borrows another component's state.

The generic servo's nominal transfer is
`angle = clamp((pulse_us - 500) * 180 / 2000, 0, 180)`.
Pulses outside 400–2600 µs do not update its position. The new example uses
`attach(pin, 500, 2500)` to match that transfer. Arduino's default 544–2400 µs
range therefore corresponds to about 4–171° in this model; default attach does
not silently change the modeled device. Interrupt and digitalWrite latency may
produce small differences between commanded and displayed angles.

`detach()` stops subsequent pulses; the last displayed position remains. This
does not imply simulated holding torque. `attach()`, `write()`,
`writeMicroseconds()`, multiple instances, pause and reset are exercised.
Torque, load, inertia, speed limits, feedback, servo current and regulator limits
are **not modeled**. Do not use the virtual 48-servo example as physical power
wiring guidance. Existing AVR pin reservations and run/trace quotas still apply.

## Sources

- [Arduino Servo 1.3.0 timer allocation](https://github.com/arduino-libraries/Servo/blob/1.3.0/src/avr/ServoTimers.h)
- [Arduino Servo 1.3.0 AVR implementation](https://github.com/arduino-libraries/Servo/blob/1.3.0/src/avr/Servo.cpp)
- [Arduino servo motor guide](https://docs.arduino.cc/learn/electronics/servo-motors/)
- Register addresses/vectors checked against the installed avr-libc
  `avr/include/avr/iomxx0_1.h`; timer mechanics use pinned avr8js 0.21.1.

## Validation

- Seven actual isolated builds: dual control on Uno/Nano/Mega; 12-channel Uno
  and 48-channel Mega; detach/reattach on Uno/Mega. Sources, projects, firmware
  and hashes are retained under `tests/fixtures/compiled/servo-library-*`.
- Eight new runtime tests cover independent angles, pulse widths, frame spacing,
  deterministic input replay at different instruction batch sizes, reset,
  detach/reattach, all four Mega timers and unsupported-register/mode rejection.
  Concurrent Mega interrupt latency stayed within the test's 20 µs pulse bound;
  this is characterization of these fixtures, not hardware timing certification.
- All **169 Node tests**, TypeScript and production web build passed.
- Chrome and Edge verified the library badge and example, save/reload, real
  builds and opposite live knob movement on Uno and Mega, pause, reset and
  readable timer conflict errors. No browser page errors.

Evidence: [compiler builds](evidence/servo-library-builds.json),
[browser checks](evidence/servo-library-e2e.json),
[workspace screenshot](evidence/servo-library-chrome.png).

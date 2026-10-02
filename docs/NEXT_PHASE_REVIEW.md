# Next-phase engineering review: verified hardware and IDE

Review: 2026-10-01, before implementation. Baseline: `be78c74` on `main`.
User request: analyze the existing Antigravity work, then continue toward a more
robust, realistic and usable electronics simulator with boards, sensors and IDE tools.
The supplied UUID has no associated local handoff file yet; no external agent messages
were sent. Existing committed work is preserved.

## What is already working

The repository now contains four commits, including Antigravity's editor history,
autosave, component artwork, full header drawings and sensor catalog. Baseline
verification passes 72 TypeScript tests, 11 actual-WASM tests and strict typechecking.
The isolated WSL2 builder, session API, original Uno GPIO path, bounded Worker,
local storage and browser stress checks provide a useful foundation.

## Findings that must precede expansion

| Priority | Verified finding | Consequence and required change |
| --- | --- | --- |
| Critical fidelity | `runtime.ts` aliases many digital pins to D13, analog pins to D2, and power/reference pins to GND | Displayed wiring can simulate a different circuit. Preserve unique electrical terminals; reject unimplemented pins/models explicitly. |
| Critical fidelity | `compile-arduino.sh` always compiles `arduino:avr:uno`; API accepts only source | Nano/ESP32 labels do not select their compiler. Add an allowlisted target through UI, API, supervisor, recipe and artifact provenance. |
| Critical fidelity | Every project instantiates `UnoAdapter`; ESP32 clock/memory are only metadata | AVR bytecode cannot establish ESP32 execution. Preserve its editor layout, mark it unavailable for Build/Run until a separate engine/toolchain passes gates. |
| High | Potentiometer/LDR/HC-SR04/DHT22 values are not consumed by the execution engine | Slider/pinout tests establish editing only. Add actual firmware-to-sensor-to-output tests before marking a sensor runnable. |
| High | PIR is fed through the active-low contact API; switch toggling exits while running | Sensor semantics differ from physical devices; implement correct strong active-high PIR and live ideal-contact input behavior. |
| High | Board metadata, component type and firmware target are validated separately | Contradictory imported projects can pass. Enforce consistency and safely normalize the known older Nano metadata. |
| Medium | IDE has syntax coloring but no serial monitor or compiler line markers | Add bounded UART output, jump-to-diagnostic markers, examples, shortcuts and documented Arduino snippets. |
| Medium | Phase numbers in the recent log differ from the original roadmap | Call this milestone “verified hardware and IDE”; it does not claim the SPICE/hybrid Phase 4 from the original plan. |

The recent Phase 4 browser test proves Nano-labelled execution through the current
Uno route and ESP32/sensor **editing**. It does not prove ESP32 emulation, ADC
readings, HC-SR04 echo timing or DHT22 protocol conformance. Historical evidence
will be retained with this qualification.

## Implementation sequence authorized by this request

1. Add regression tests for target mismatches, unsupported engine rejection and
   distinct power/signal nets. Introduce a board capability manifest; retain the
   expanded art/catalog and all saved project data.
2. Make classic Arduino Nano a real compiler target using the already pinned AVR
   core. Check Nano's actual application limit against installed `boards.txt`;
   retain the Uno target and sandbox limits. Carry target identity into results.
3. Add tested AVR ADC and UART behavior from the pinned avr8js implementation.
   Deliver a powered potentiometer and a documented ideal LDR divider model whose
   values reach `analogRead()` and the serial monitor. Keep digital Timer0 timing.
4. Correct PIR/contact semantics and sensor power wiring; preserve deterministic
   cycle-stamped input ordering, reset, backpressure and partial trace limits.
5. Improve the IDE with compiler markers, serial output, Arduino snippets/shortcuts
   and runnable examples. Show capability status where users choose hardware.
6. Re-run unit/WASM/API/sandbox and Chrome/Edge end-to-end acceptance with real
   compiled sensor sketches, including negative wiring and old project loading.

Nano-first is the working assumption while the optional board-priority question
is pending. ESP32 remains a distinct next engine integration, not an AVR alias.
HC-SR04 and DHT22 require separate timing/protocol characterization; existing
catalog entries remain available for layout with an explicit capability status
until that work is completed. No fabricated readings, fake compilation or
visual-only assertions will be described as hardware simulation acceptance.

## Fidelity and architecture

Continue Solid/Pixi/Monaco + Go + Rust WASM + avr8js. Go remains the only build
control plane. Rust owns net/model policy and deterministic accepted inputs;
avr8js owns the AVR instruction/ADC/UART mechanics. Components use stable
terminals, declared supply requirements, bounded state and versioned parameters.
The potentiometer is an ideal ratio source; the LDR is a declared divider curve,
not a universal calibration or SPICE solver. UART is character-level output,
not an oscilloscope waveform. No cloud, hardware flashing or public deployment.

The Nano shares ATmega328P mechanics, but target-specific compile flags and flash
budgets still matter. ESP32 uses a different instruction set and peripheral model.
Espressif supplies a QEMU route that merits a separate native-engine feasibility
review; a browser integration, isolation, build artifacts and GPIO bridge cannot
be assumed from its existence.

## Exit evidence

Correct-target compilation; rejected target substitution; fixed distinct-net
negative cases; measured ADC endpoints/midpoint and LDR response from compiled
sketches; exact deterministic reset/input replay; visible serial output matching
firmware; compiler diagnostics selecting the correct source line; bounded
transport/memory; existing project/history behavior; Chrome and Edge tests.
Remaining unavailable boards/protocol sensors must be clearly labelled.

Primary references: [classic Nano documentation](https://docs.arduino.cc/hardware/nano/),
[upstream ADC implementation](https://github.com/wokwi/avr8js/blob/main/src/peripherals/adc.ts),
[Espressif QEMU guide](https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-guides/tools/qemu.html).
Implementation decisions use the locally pinned avr8js 0.21.1 source and Arduino
AVR 1.8.8 package, rather than assuming the upstream main branch is identical.

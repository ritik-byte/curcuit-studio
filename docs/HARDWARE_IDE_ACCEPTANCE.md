# Verified hardware and IDE milestone

Implemented 2026-10-01, following [the pre-development review](NEXT_PHASE_REVIEW.md).
This continues the committed Antigravity editor and catalog. It is a bounded local
milestone toward the requested Tinkercad-like product, not full hardware equivalence
or completion of the original SPICE roadmap.

## Delivered

- Board/component/compiler consistency and non-destructive migration of older Nano
  metadata. Uno and Nano have explicit compiler targets and application limits.
- Real offline Nano compilation, authenticated target propagation, allowlisted
  sandbox arguments and target-specific artifact validation.
- Distinct power, ground, GPIO and sensor terminals. Run rejects shorts, missing
  sensor power, conflicting ADC drivers, unsupported wiring and unimplemented models.
- Actual AVR ADC conversions from powered potentiometer and ideal LDR-divider
  models. Uno exposes six ADC channels; Nano exposes eight. Live sensor inputs
  share the deterministic command queue and reset to their configured baseline.
- Powered active-HIGH PIR input and live ideal switch control. Strong-driver
  contention remains an explicit failure. PIR now has VCC, OUT and GND terminals;
  older two-wire layouts remain editable but need VCC wiring before Run.
- Actual UART TX bytes from compiled firmware, a bounded 16-KiB display, compiler
  line markers and navigation, Arduino snippets, build/save shortcuts and four
  wired sensor examples. Undo/redo invalidates compiled firmware.
- ESP32, HC-SR04 and DHT22 remain editable and clearly labeled layout-only.
- Completed build history no longer blocks further development after 32 builds.
  The bounded result cache retires its oldest completed record when full; active
  and queued jobs remain protected. A failing regression reproduced the issue
  before the fix, followed by a race-enabled passing test.

## Verification

`scripts/verify.ps1`: 85 TypeScript/adapter/schema tests, 17 actual Rust WASM tests,
strict typechecking, Rust format/clippy and npm audit passed; zero reported npm
vulnerabilities. New sensor fixtures are produced by `TestSensorFirmware` in the
isolated WSL2 compiler for both Uno and Nano. Tests assert actual serial values
0, 512 and 1023, LDR midpoint, deterministic replay across one-instruction and
4096-instruction batches, and reset to baseline.

`scripts/verify-build-worker.ps1`: Go vet and race-enabled tests passed, 34 test
and subtest results. The existing offline reproducibility, cancellation, cleanup,
resource-limit and API isolation checks remain included. New tests reject target
substitution and prove a Nano-only preprocessor sketch cannot compile as Uno.
See [build-worker events](evidence/build-worker-tests.jsonl).

The new Chrome/Edge hardware workflow records results in
[hardware-ide-e2e.json](evidence/hardware-ide-e2e.json) and screenshots in
[Chrome](evidence/hardware-ide-chrome.png) / [Edge](evidence/hardware-ide-edge.png).
It uses the real compiler and Worker, validates live ADC controls, pause/reset,
PIR output, live switches, rejected power shorts, legacy Nano save/reload,
undo invalidation, compiler markers, and disabled ESP32 compilation. Existing digital
workflow and failure tests retain their separate evidence files.

Regression measurements: 100 reset/stop cycles per browser left zero simulation
Workers. Control p95 was 16.1 ms in Chrome and 14.2 ms in Edge; a 118-primitive
scene rendered at approximately 60 fps. Ten simulated seconds took 8.57 seconds
in Chrome and 8.18 seconds in Edge on this host. Ten button traces per browser
matched exactly, including cross-browser hashes. These are local measurements,
not performance guarantees for other machines.

## Model boundaries

The potentiometer is an ideal ratio source. The LDR module uses a 10-kilohm
ground divider and an LDR with 10 kilohms at 10 lux, gamma 0.7. ADC uses AVCC
reference and single-ended, right-aligned conversions. Free-running/auto-triggered
ADC and ADC interrupts are unavailable. Millivolt model outputs are rounded.

Serial TX supports asynchronous 8N1 and records each data-register write at the
instruction boundary; it does not model electrical edges or stop-bit completion.
The monitor is receive-only. The canonical trace remains capped at 100,000
events including serial bytes and accepted inputs. Display truncation is labeled.

Digital support remains D13 output and one D2 input. Buzzer activity is visual;
LED/resistor behavior is topology validation without current calculation. No
general analog solver, PWM, I2C, SPI, UART RX, switch bounce, PIR warm-up, DHT22
protocol or ultrasonic echo timing is claimed. ESP32 needs a separate architecture
and toolchain integration. Projects stay local; no public deployment occurred.

## Next engineering work

Characterize HC-SR04 and DHT22 timing with compiled firmware and reference traces;
expand GPIO through explicit board pin mappings; then evaluate a separate ESP32
engine and toolchain. General breadboard/analog solving remains its own milestone.
Do not expand advertised execution support based solely on artwork or controls.

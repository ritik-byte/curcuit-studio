# Execution log — approved Phase 0

Date: 2026-09-30. Authorization: the user's “Approved” response to the
pre-development report. Branch: main, initialized locally; no commit or remote.
The original 18 planning documents remain unchanged.

## Scope and current result

Implemented the first feasibility slices, not the full P0 or P1:
project/profile contracts, exact cycle representation, emulator characterization,
Rust WASM lifecycle/time core, JS/WASM bridge and selected capability guards.

**Final local verification: 47 tests pass (41 TypeScript/adapter/integration,
6 against the actual Rust WASM artifact).** TypeScript checking, Rust formatting,
Clippy with warnings denied and npm audit pass. No tests are skipped.

**P0 is not passed. P1 is not started.** The host has no installed WSL, Docker,
Go or Linux build environment. The Linux environment question is pending.
No Arduino CLI/AVR toolchain was installed or submitted firmware compiled.
No unsafe host build fallback was used.

## Slice 1 — profile/schema/time contract

Files: package.json/package-lock.json, .npmrc, tsconfig.json,
packages/project-schema/{project.schema.json,uno-profile.json,src/validate.ts,test/project.test.ts},
packages/simulation-protocol/{src/time.ts,test/time.test.ts},
tests/fixtures/uno-led-button.project.json.

Tests were written before implementation using minimal callable stubs.
First command: npm.cmd test.
Actual Red: 22 tests, 19 failed / 3 passed. Failures were behavior assertions:
invalid projects accepted; timestamps returned zero; expected rejection absent.
Implemented fixed Uno constraints, non-mutating schema validation, reference/ID
checks, model pins, JSON/size/depth checks and u64 decimal-string conversion.
Added two boundary regression cases; those already passed existing behavior.
Final slice: 24 passed, zero failed. npm.cmd run typecheck passed after fixes.

Dependency checks:
- Initial Ajv 8.17.1 lockfile audit reported GHSA-2g4f-4pwh-qvx6, moderate
  ReDoS involving the $data option. Changed the pin to 8.20.0 before install.
- @types/node 24.0.0 conflicted with TypeScript 7.0.2's DOM URLPattern types.
  Updated the pin to 24.19.0; kept skipLibCheck=false.
- Installed with scripts disabled. Dependency version/integrity lockfile retained.
- PowerShell ConvertFrom-Json could not read the lockfile's empty root key;
  inspection used Node JSON.parse instead. An initial node -e quoting attempt
  failed; subsequent helper commands used stdin here-strings.
- No claim that local save/editor FRs are complete: these tests cover contracts.

## Slice 2 — avr8js characterization

Files: integrations/avr8js/{src/adapter.ts,test/adapter.test.ts},
tests/fixtures/{avr-programs.ts,README.md}; dependency pin avr8js 0.21.1.

First command: node --test integrations/avr8js/test/adapter.test.ts.
Actual Red: 7 failed / 0 passed. Implemented the smallest adapter; next run
passed 5 and failed 2 timing/golden tests. The CBI instruction was one cycle
short in the pinned engine. Source inspection and manufacturer timing tables
confirmed the discrepancy; added a version-specific cycle correction before
peripheral tick rather than changing the expected trace.
Final: 7 passed, including ten independent fresh runs with the expected events.

Memory is explicitly 32768 flash bytes and 2048 SRAM bytes; program application
limit is 32256 bytes. Reset recreates all engine/peripheral state.
Timestamp semantics are instruction-end observation, not silicon edge timing.

## Slice 3 — Rust core and scalar WASM ABI

Files: rust-toolchain.toml, engines/simulation-rust/{Cargo.toml,Cargo.lock,src/lib.rs,test/core.test.ts},
scripts/{setup-rust.ps1,build-core.ps1}.

Tool setup: verified rustup-init 1.29.1 SHA256
6d5b5709addc0122c916d8c810da8d8a7b086a5d64fa805ef404d506392aadc8;
installed Rust 1.98.1, wasm32-unknown-unknown, rustfmt and clippy under .tools.
No machine PATH change. Core has no Cargo dependencies.

Tests preceded behavior; compiled ABI stubs ensured actual assertion failures
rather than a missing-module failure.
Commands: .\scripts\build-core.ps1; node --test engines/simulation-rust/test/core.test.ts.
Actual Red: 6 failed / 0 passed. Final: 6 passed.
Rust owns lifecycle, cycle acceptance, limits, reset generation and sequence.
Tests exercise the actual WASM build in Node, not a JS reimplementation.
An initial rustfmt --check reported a trailing blank line; ran cargo fmt and
the subsequent check passed.

## Slice 4 — Rust/JS bridge

Files: integrations/avr8js/{src/runtime.ts,test/runtime.test.ts}.

First command: node --test integrations/avr8js/test/runtime.test.ts.
Actual Red: 4 failed / 0 passed. Final initial bridge: 4 passed.
Added engine-fault propagation and u64-wraparound tests: 2 failed / 4 passed
before fixes. Final bridge: 6 passed. All fault/state policy remains in Rust;
the adapter performs instruction mechanics and translation.
Repeated reset commands do not reset twice; paused core prevents MCU stepping.
Per-instance generation/event sequence comes from Rust.

## Slice 5 — selected unsupported-operation guards

Files: integrations/avr8js/src/adapter.ts and test/unsupported.test.ts.

First command: node --test integrations/avr8js/test/unsupported.test.ts.
Actual Red: 4 failed / 0 passed. Fixed a hand-encoded X-register setup operand
in the test fixture and added a direct register assertion before implementation.
Implemented conservative I/O admission, covered instruction rejection, program
fetch bounds and terminal fault behavior. Final: 4 passed.
Direct and indirect ADC/SPI access fixtures fail with explicit errors.

**Limit:** this is not complete ISA/peripheral enforcement. Arduino startup
registers remain deliberately rejected until compiled-core fixtures exist.
Unknown-opcode families, stack/internal interrupt paths and full timer behavior
still need coverage. No arbitrary-user-firmware interface is exposed.

## Commands and final required-check results

Executed:

- git init -b main — succeeded; existing files preserved.
- npm.cmd install --package-lock-only --ignore-scripts --no-fund — created pins;
  initial audit finding corrected as described above.
- npm.cmd ci --ignore-scripts --no-fund — succeeded.
- npm.cmd install avr8js@0.21.1 --ignore-scripts --no-fund — succeeded.
- npm.cmd run typecheck — final pass.
- npm.cmd test — final 41 passed, 0 failed, 0 skipped.
- npm.cmd run test:core — final 6 passed, 0 failed, 0 skipped.
- .\scripts\build-core.ps1 — release WASM build succeeded offline.
- cargo fmt --manifest-path engines/simulation-rust/Cargo.toml --check — final pass.
- cargo clippy --manifest-path engines/simulation-rust/Cargo.toml --target wasm32-unknown-unknown --offline -- -D warnings — pass.
- npm.cmd audit --audit-level=moderate — zero reported vulnerabilities.
- npm.cmd audit signatures — 10 verified package registry signatures;
  one verified attestation. This does not prove absence of malicious behavior.
- npm.cmd sbom --sbom-format cyclonedx — evidence generated.
- .\scripts\verify.ps1 — all included checks pass, exit 0.

The build/verification scripts use workspace-local Cargo when present; the cargo
commands above were invoked using that exact binary and workspace-local homes.
Full dependency licenses/notices and their hashes are retained in
THIRD_PARTY_NOTICES.md and docs/evidence/npm-license-inventory.json.
Rust/toolchain/Node bundled licensing still needs a distribution-level audit
before a release; the npm inventory is not a complete product SBOM.

## Measurement, not acceptance

On the inspected i5-8350U Windows host with Node 24.18.0, a tight RJMP loop
performed 8,000,000 instructions / 16,000,000 simulated cycles in **0.8366871
wall seconds** through the per-instruction Rust/JS bridge.

This is one Node-only no-GPIO characterization, not the requested browser
blink/button benchmark, not a statistical performance gate, and not a claim
of hardware equivalence. No browser/device matrix or UI performance test ran.

## Next work and remaining risks

1. Provision the user-selected local WSL2 builder and prove per-job isolation;
   installing Linux alone does not make a secure compiler sandbox.
2. Audit/pin CLI/core/compiler archives; test network/filesystem/resource and
   cancellation enforcement before compiling any submitted source.
3. Compile known Arduino fixtures twice; expand startup/peripheral guards and
   timing tests using actual artifacts. Do not silently relax the guard.
4. Complete Rust input ordering/replay, graph/net/component policy and event
   transport/backpressure, then browser conformance and representative measurement.
5. Re-evaluate P0. Only proceed to editor/API P1 work after all gates pass.

No source-distribution or public-release licensing approval, no sandbox proof,
no Arduino compilation, no browser tests and no hosted CI run are claimed.
Local required checks are reproducible via verify.ps1; hosted CI is not yet set up.

## Local WSL2 provisioning, 2026-09-30

The user selected local WSL2 and asked to continue. Host inspection showed
Virtual Machine Platform enabled and an active hypervisor. The inbox WSL
installation command returned the uninstalled stub message twice without
installing WSL. Microsoft's standalone 3.0.1 x64 MSI was downloaded instead.
Its SHA256 matched release metadata and Authenticode validated Microsoft
Corporation before the elevated installer was launched.

The host MSI completed with exit 0 and no reboot request. `wsl --version`
reported WSL 3.0.1.0 and kernel package 6.18.40.1-1. No automatic restart was
performed. The result is retained in `docs/evidence/wsl-host-install.json`.

The online Ubuntu installation produced no progress or registered distribution
and was stopped. The official Ubuntu 24.04.5 WSL image was downloaded directly,
passed hash verification, and installed as `CircuitStudioBuild`. WSL lists it
as version 2 and it successfully boots the Linux kernel. Both PowerShell
installation scripts passed parser checks and ran successfully.

`docs/LOCAL_BUILDER.md` records provenance and installation steps.
`docs/BUILDER_ISOLATION_TESTS.md` records the acceptance matrix.
`docs/evidence/linux-toolchain-candidates.json` records official Linux CLI,
AVR core and compiler metadata; their archives have not been installed or run.
No new simulation code changed during this provisioning step, so the existing
47-test result above is the previous run, not a new sandbox validation result.

### Isolation characterization

Installed bubblewrap 0.9.0-1ubuntu0.3 using Ubuntu's signed package metadata.
The initially cached 0.9.0-1ubuntu0.1 pin failed after refreshing APT metadata;
the available security-update package was inspected and pinned before retrying.
Windows automount and interop were configured off in the dedicated distribution.
No Windows restart occurred; the dedicated distro and then the otherwise-empty
WSL VM were restarted to apply and inspect configuration.

The first sandbox command failed because allowing only AF_UNIX also blocked
bubblewrap's local netlink setup. AF_NETLINK was added while INET/INET6/VSOCK
remained denied. A first host test incorrectly equated binfmt entry presence
with interop enablement; the entry persists with interop configured off. The
corrected test records this fact and additionally checks actual Windows
execution and socket denial inside the job. This does not claim removal of
WSL's underlying binfmt interpreter. systemd-binfmt remains a failed host unit.

The initial cancellation oracle expected a nonzero systemd-run exit after an
intentional stop. Actual behavior was exit 0 even though processes were removed.
The preflight now verifies cleanup and records launcher status; the future Go
supervisor must represent cancellation independently of that status.

Final `scripts/verify-wsl-builder.ps1`: **11 trusted probes passed**. Effective
limits and resource enforcement were observed, not merely configured. The
result and probe/source hashes are in `docs/evidence/wsl-isolation-preflight.json`.
No leftover circuitstudio-probe units were found. The original 18 supplied
document hashes were checked and remain unchanged.

These are environment preflight results, not a complete hostile-build gate.
Diagnostics/artifact bounds, cross-job isolation, all writable mounts and actual
toolchain builds remain pending. Firmware compilation and Phase 1 are not started.

## 2026-10-01 — Phase 0 accepted; approved Phase 1 implemented

The earlier pending statements above are historical. The user approved the
analysis and selected local WSL2; Phase 0 completed and authorized continuation
to the private POC without another approval request. No public deployment or
later roadmap phase was started.

### Phase 0 completion

Provisioned verified Go 1.27.1, Arduino CLI 1.5.1, Arduino AVR 1.8.8, AVR GCC
7.3.0-atmel3.6.1-arduino7, and five exact builtin archives. Nine archive hashes
and 31 bundled license records are retained. Implemented the Go sandbox
supervisor, safe artifact collection, bounded diagnostics, cancellation, quotas,
and recovery. Ten clean offline builds each of blink and button have identical
firmware hashes. Compiled firmware runs through the actual Rust/avr8js bridge.

Initial browser throughput failed. Batching, predecoded opcode guards and removal
of unobservable Timer1/2 callbacks preserved the canonical trace while bringing
both installed browsers below the 20-second budget for ten virtual seconds.
The CBI cycle correction and Timer0 behavior remain characterized. Unknown
opcode families, truncated instructions, SRAM/flash/fetch/stack violations and
unsupported active I/O have explicit errors. PHASE0_ACCEPTANCE.md records the
private gate and its fidelity limits.

### Phase 1 Red/Green work and integrated checks

- Added actual-WASM tests for topology, input ordering, same-time commands,
  reset, floating resolution, contention and bounded queues. The five new
  tests initially failed on absent exports, then passed after Rust implementation.
- Added integration tests for graph rejection and deterministic scheduled-button
  replay. They initially failed on absent validation/input APIs; implementation
  passed with instruction quanta 1, 7 and 4096 producing identical traces.
- Added persistence tests before implementation: missing module failed, then
  save/reload, incomplete graphs, quota preservation, corrupt storage and future
  schema handling passed.
- Added API tests before the server implementation: absent Server/New/Job failed,
  then session/origin, ownership, malformed request, queue and cancellation tests
  passed under the race detector. Added artifact, revocation and lease checks.
- The trace-limit regression failed because the final accepted batch was lost
  on an exception. The runtime now exposes buffered fault observations; the test
  verifies exactly 100,000 accepted events, including sequence 100000.
- Implemented Solid/Pixi/Monaco editing, accessible wiring controls, local project
  import/export/save/open/delete, immutable simulation inputs, verified build
  artifacts, run controls, trace export and explicit capability errors.
- Ajv's generated ESM initially contained CommonJS helper imports. The generator
  now bundles a static ESM validator, so browser validation needs no unsafe eval.
  Pixi's supplied CSP-compatible implementation likewise avoids unsafe eval.
- Monaco 0.57 uses the new package exports/language-registration paths and native
  EditContext. Browser editor tests click the actual editor, then type through
  keyboard input; its internal readonly textarea is not the active input surface.
- A WSL systemd service alone did not keep the distro alive. The hidden launcher
  now keeps a waiting WSL client until the app service stops. No Windows restart.
- A final crash-recovery rerun exposed a real lock-inheritance race. Added
  O_CLOEXEC to the supervisor lock and a regression check. The complete Go vet/
  race suite then passed with 30 test/subtest results, including all 20 builds.

The app E2E checks use real sandboxed compilation in Chrome 153.0.8010.54 and
Edge 154.0.4258.37. Button/LED behavior, exact paused cycle, reset, storage reload,
invalid wiring, edited compiler errors, floating D2, contention, future schema,
and recoverable quota failure passed. One hundred reset/stop cycles per browser
leave zero live simulation Workers. At 100 scene objects, measured median
rendering is about 60 FPS and control p95 about 12 ms. Exact current values are
in app-e2e.json. Ten scheduled-button traces match across runs and browsers.

Worker backpressure holds virtual time until an acknowledgement while still
accepting Pause. Replacing repeated fast-mode timer delays with message-driven
wakeups reduced the complete transport benchmark to about 5.8/5.6 wall seconds
for ten simulated seconds, Chrome/Edge respectively. The normal UI remains paced
at real time. See worker-acceptance.json for exact results and the trace hash.

The main verification passes 54 TypeScript tests, 11 actual Rust WASM tests,
strict typechecking, rustfmt, Clippy with warnings denied, and npm audit. npm
verified 33 installed registry signatures and seven attestations. Monaco's
DOMPurify dependency is overridden to patched 3.4.16; npm reports zero known
vulnerabilities. Colord's omitted license is retained from its registry gitHead;
all installed packages now have license records. This is private provenance,
not distribution-level legal approval.

Pinned provisioning now includes the support archives and frozen package
metadata with an empty library index. Reprovisioning and the complete offline
build suite passed; compiled bytes are unchanged and fixture build p95 is below
one second on the final run. README.md documents launch, stop, verification,
retention and scope. PHASE1_ACCEPTANCE.md records completion and known limits.

## 2026-10-01 — Phase 2: Reliable Editor (Option A) & Component Expansion (Option C)

Authorization: User approved continuing with Option A (Reliable Editor) and Option C (Component Expansion).

### Scope and Implementation

1. **Option A — Reliable Editor & Usability**:
   - `packages/project-schema/src/history.ts`: Implemented `ProjectHistory` with immutable project snapshots, 50-step bounded depth, identical-state deduplication, and undo/redo navigation.
   - `packages/project-schema/test/history.test.ts`: 6 unit tests covering initial state, push, undo, redo, stack clearing on divergent edit, duplicate skipping, max depth enforcement, and reset.
   - `apps/web/src/canvas.ts`: 20px grid snapping for component placement and drag release, matching the visual background grid dots.
   - Interactive canvas wire selection: clicking wires selects them, renders a cyan selection halo (`#06b6d4`, 8px width, 0.65 alpha) and thicker stroke. Clicking canvas deselects.
   - Keyboard deletion: pressing `Delete` or `Backspace` removes the selected wire.
   - `apps/web/src/main.ts`: Undo and Redo toolbar controls and keyboard shortcuts (`Ctrl+Z`, `Ctrl+Y`, `Ctrl+Shift+Z`).
   - Debounced autosave (1.5s) to local storage with real-time topbar status (`Autosaving changes…`, `Saved locally · Uno digital profile`, `Unsaved changes`).

2. **Option C — Component Library Expansion**:
   - `packages/project-schema/uno-profile.json`: Added pin definitions for `switch` (`pins`: `1`, `2`) and `buzzer` (`pins`: `POS`, `NEG`).
   - `packages/project-schema/project.schema.json`: Added `switch` and `buzzer` to component types enum; added property validation for `led` (`color`: `red`, `green`, `blue`, `yellow`), `switch` (`closed`: `boolean`), and `buzzer` (`{}`).
   - Standalone ESM schema validator regenerated via `scripts/generate-validator.mjs` (maintaining CSP compatibility with zero `eval`).
   - `packages/project-schema/test/components.test.ts`: 5 tests verifying LED color options, invalid color rejection, switch and buzzer validity, and invalid pin rejection.
   - `integrations/avr8js/src/runtime.ts`: Added `switch` and `buzzer` pin and bit resolution.
   - `apps/web/src/canvas.ts`: Dynamic rendering for configurable LED colors (`red`, `green`, `blue`, `yellow`) with illuminated glow and halo; interactive slide switch with metallic casing, toggle slot, and sliding knob with click-to-toggle; piezo buzzer with center sound aperture and animated radiating sound waves during active pin drive.
   - `apps/web/src/main.ts`: Added LED color selector, toggle switch controls, and add buttons for `switch` and `buzzer`.

### Verification Evidence

- `npm.cmd test`: 66 unit/integration tests pass (0 failures, 0 skipped).
- `npm.cmd run test:core`: 11 Rust WASM core tests pass.
- `npm.cmd run typecheck`: Strict TypeScript checking passes with 0 errors.
- `.\scripts\verify.ps1`: Release WASM build, typecheck, 66 TS tests, 11 Rust tests, `cargo fmt --check`, `cargo clippy -D warnings`, and npm audit pass.
- `node scripts/test-phase2.mjs`: Interactive Playwright verification of Undo, Redo, wire selection/deletion, LED color change, switch toggle, and buzzer addition passes.
- `node scripts/verify-app.mjs`: Chrome and Edge end-to-end suite passes (100 reset/stop cycles per browser, 0 live simulation workers after stop, ~60 FPS median rendering, control p95 under 17 ms).
- `node scripts/verify-app-failures.mjs`: Error handling passes in Chrome and Edge (compiler error, floating input, contention, future schema version, storage quota preservation, CORS origin rejection).
- `node scripts/verify-worker.mjs`: Backpressure and 10-repetition scheduled button traces match across Chrome and Edge with exact trace SHA-256 `fc9382555746c40cfa03b0c1eccb4e2dccea6c6a14e13b133d234aa58ec419d6`.



## 2026-10-01 — Phase 3: PIR Motion Sensor, Scratch Project Builder & Monaco Editor Integration

Authorization: User requested adding a new component and sensor (PIR motion sensor), building projects from scratch (blank canvas, custom wiring, Monaco C++ editing, compiling and testing in isolated WSL2 sandbox).

### Scope and Implementation

1. **PIR Motion Sensor (`pir`)**:
   - `packages/project-schema/uno-profile.json`: Added pin definitions for `pir` (`OUT`, `GND`).
   - `packages/project-schema/project.schema.json`: Added `pir` to approved component types and validated properties (`motion?: boolean`).
   - Regenerated ESM schema validator (`packages/project-schema/src/shape.generated.js`) with zero `eval` (strict CSP).
   - `integrations/avr8js/src/runtime.ts`: Mapped `pir` pins (`OUT` -> net 7, `GND` -> net 8) and bitmask (`pir: 8`).
   - `apps/web/src/canvas.ts`: Rendered high-fidelity PIR motion sensor featuring dark green PCB base with mounting holes, Fresnel dome lens with concentric optical facet rings, red/green motion indicator LED, and click-to-trigger motion interaction.
   - `apps/web/src/main.ts`: Added "Add pir" action, "Trigger motion" toggle control, and integrated motion trigger callbacks.

2. **Scratch Project Creation & Modular Circuit Architecture**:
   - `packages/project-schema/src/storage.ts`: Added `newProject('blank')` generating a clean project with only the Arduino Uno (`wires: []`) and a clean sketch template.
   - `engines/simulation-rust/src/circuit.rs`: Updated topology validation in Rust WASM core to validate modular sub-circuit topologies (standalone Uno `mask = 1`, Uno + LED/resistor `mask = 7`, Uno + input `mask = 9`, full `mask = 15`), preserving short-circuit, reversed LED, floating input, and bypassed resistor protections.
   - Recompiled release WASM core (`circuit_sim_core.wasm`) and formatted with `cargo fmt`.
   - `apps/web/src/main.ts`: Added "New blank project" button in library toolbar, updated circuit validation diagnostics, and exposed `window.studio.setSource` / `getSource` for editor interaction.

3. **End-to-End Testing & Verification**:
   - `packages/project-schema/test/components.test.ts`: Added unit tests verifying PIR sensor pins, schema properties, and blank project creation.
   - `scripts/test-scratch-sensor.mjs`: Created Playwright acceptance test verifying:
     1. Creating a blank project from scratch (1 component, 0 wires).
     2. Editing code in Monaco editor to a fast blink sketch.
     3. Compiling sketch in isolated WSL2 builder (`buildState === 'succeeded'`).
     4. Running standalone Uno simulation and verifying cycle advancement.
     5. Adding PIR sensor, LED, and 220 Ω resistor.
     6. Wiring custom circuit (5 wires: Uno D13 -> R1, R2 -> LED A, LED K -> GND, PIR OUT -> D2, PIR GND -> GND).
     7. Writing PIR motion-activated C++ sketch in Monaco.
     8. Compiling PIR sketch in WSL2 builder.
     9. Running simulation and verifying LED initially OFF.
     10. Triggering motion and verifying LED turns ON, then turns OFF when motion stops.

### Verification Evidence

- `npm.cmd test`: 68 unit/integration tests pass (0 failures, 0 skipped).
- `npm.cmd run test:core`: 11 Rust WASM core tests pass.
- `npm.cmd run typecheck`: Strict TypeScript checking passes with 0 errors.
- `cargo fmt --check`: Passed.
- `cargo clippy --target wasm32-unknown-unknown -D warnings`: Passed.
- `npm.cmd audit`: 0 vulnerabilities reported.
- `.\scripts\verify.ps1`: Complete verification pipeline passed.
- `node scripts/test-phase2.mjs`: All Phase 2 tests pass.
- `node scripts/test-scratch-sensor.mjs`: Complete Phase 3 acceptance test passes.

## 2026-10-01 — Phase 4: Multi-Board Ecosystem (Arduino Uno, Arduino Nano, ESP32) & Full Sensor Suite

Authorization: User requested adding other boards (Arduino Nano, ESP32) with real pinouts and interactive React/Canvas pins; expanding Arduino Uno to its full real pinout (all digital D0–D13, analog A0–A5, power/ground rails); adding all common sensors (Ultrasonic HC-SR04, Potentiometer, Photoresistor/LDR, DHT22 Temperature & Humidity sensor); enabling full scratch building, editing, compiling, and testing; and advancing to the next phase with all permissions granted.

### Scope and Implementation

1. **Multi-Board Header Pinout & Profile Expansion**:
   - `packages/project-schema/uno-profile.json`:
     - Expanded `uno` with all 28 physical pins: `D0`–`D13`, `GND`, `AREF`, `IOREF`, `RESET`, `3.3V`, `5V`, `GND2`, `VIN`, `A0`–`A5`.
     - Added `nano` (30 physical DIP pins): `TX`, `RX`, `RST`, `GND`, `D2`–`D12`, `D13`, `3V3`, `REF`, `A0`–`A7`, `5V`, `RST2`, `GND2`, `VIN`.
     - Added `esp32` (30 physical DevKit pins): `3V3`, `EN`, `VP`, `VN`, `D34`, `D35`, `D32`, `D33`, `D25`, `D26`, `D27`, `D14`, `D12`, `D13`, `GND`, `VIN`, `D23`, `D22`, `TX0`, `RX0`, `D21`, `GND2`, `D19`, `D18`, `D5`, `D17`, `D16`, `D4`, `D0`, `D2`.
   - `packages/project-schema/project.schema.json`:
     - Updated `board` schema with `oneOf` supporting `uno-digital-poc-v1`, `nano-digital-poc-v1`, and `esp32-digital-poc-v1`.
     - Added `nano`, `esp32`, `potentiometer`, `photoresistor`, `ultrasonic`, `dht22` to `components.items.properties.type` enum.
     - Added property validation rules for all new sensor types (`value` for potentiometer, `lux` for photoresistor, `distanceCm` for ultrasonic, `temperatureC` & `humidityPercent` for dht22).
     - Updated `firmware.target` to support `arduino:avr:uno`, `arduino:avr:nano`, `esp32:esp32:esp32`.
   - Regenerated standalone ESM schema validator (`packages/project-schema/src/shape.generated.js`) maintaining strict CSP compatibility with zero `eval`.
   - `packages/project-schema/src/validate.ts`: Enforced exactly one primary microcontroller board per project (`uno`, `nano`, or `esp32`).
   - `packages/project-schema/src/storage.ts`: Extended `Project` TypeScript definitions; added `newProject("nano")` and `newProject("esp32")` generators.
   - `integrations/avr8js/src/runtime.ts`: Added full pin and net mappings for `uno`, `nano`, `esp32`, `potentiometer`, `photoresistor`, `ultrasonic`, and `dht22`.

2. **High-Fidelity Canvas Rendering & Interactive Physical Header Coordinates**:
   - `apps/web/src/canvas.ts`:
     - Added `getPinLocalOffset(type, pin)` mapping exact physical socket coordinates for all pins on Uno, Nano, ESP32, and all sensors.
     - Sized components according to physical proportions: Uno `[240, 190]`, Nano `[100, 230]`, ESP32 `[120, 240]`, Ultrasonic `[140, 95]`, Potentiometer/Photoresistor/DHT22 `[110, 110]`.
     - Arduino Uno: Authentic dark teal PCB, USB-B port, DC barrel jack, ATmega328P DIP-28 socket with legs, crystal resonator, tactile reset button, top & bottom black header strips with pin labels, functional "L" (D13) and "ON" status LEDs.
     - Arduino Nano: Classic Arduino blue PCB, Mini-USB socket, ATmega328P QFP chip, dual DIP-30 side header strips with labels, reset button, resonator, "L" and "PWR" LEDs.
     - ESP32 DevKit V1: Matte black PCB, ESP-WROOM-32 brushed aluminum RF shield, serpentine copper antenna track, Micro-USB port, EN/BOOT micro tact switches, dual side header strips with labels, red PWR and blue GPIO2 LEDs.
     - HC-SR04 Ultrasonic: Sky blue PCB, dual cylindrical metal transducers ("T" and "R"), 4-pin male header, real-time distance readout.
     - Potentiometer: Blue body with rotatable center knob and angle indicator notch dynamically updated based on `value` (0–1023).
     - Photoresistor (LDR): Dark teal body with amber ceramic optical disc and serpentine copper conductive track.
     - DHT22: White slotted vented case with horizontal grill slits, real-time temperature and humidity readout.
     - Circular pin socket pads with crosshair cursor and click-to-wire interaction.
     - Manhattan orthogonal wire routing with color coding: power (crimson red), ground (slate dark gray), signal (turquoise), selected (bright cyan with halo).

3. **Frontend UI & Interactive Sensor Controls**:
   - `apps/web/src/main.ts`:
     - Added library buttons: `"New Nano project"` and `"New ESP32 project"`.
     - Added component actions for all 10 parts: `led`, `resistor`, `button`, `switch`, `buzzer`, `pir`, `ultrasonic`, `potentiometer`, `photoresistor`, `dht22`.
     - Added sensor parameter controls:
       - Potentiometer: Interactive slider and numerical readout for `value` (0–1023).
       - Photoresistor: Interactive slider and numerical readout for `lux` (0–10000 lx).
       - Ultrasonic HC-SR04: Interactive slider and numerical readout for `distanceCm` (2–400 cm).
       - DHT22: Numerical inputs for `temperatureC` (-40 to 80°C) and `humidityPercent` (0 to 100%).
     - Dynamic board badge indicators in header panels (`NANO · 16 MHz`, `ESP32 · 240 MHz`, `UNO · 16 MHz`).
     - Automatic board and pin synchronization when switching between projects.

4. **Comprehensive Test Suite & Verification**:
   - `packages/project-schema/test/components.test.ts`: Added tests verifying Nano project generation, ESP32 project generation, multiple-board rejection, and sensor schema validation.
   - `scripts/verify-phase4.mjs`: Playwright E2E suite testing:
     1. Arduino Nano project creation, wiring (D13 -> Resistor -> LED -> GND), local WSL2 compilation, and simulation execution.
     2. ESP32 project creation, verification of all 30 pins, and clock/profile badge display.
     3. Blank scratch project creation, adding Potentiometer, Photoresistor, Ultrasonic, and DHT22, and adjusting interactive controls (slider values, temperature/humidity inputs).
     4. Verified full-page screenshot recorded at `docs/evidence/phase4-boards-sensors.png`.

### Verification Evidence

- `npm.cmd test`: 72 unit/integration tests pass (100% green, 0 failures, 0 skipped).
- `npm.cmd run test:core`: 11 Rust WASM core tests pass.
- `npm.cmd run typecheck`: Strict TypeScript checking passes with 0 errors.
- `scripts/verify.ps1`: Release WASM core build, typecheck, 72 unit tests, 11 core tests, `cargo fmt --check`, `cargo clippy -D warnings`, and npm audit (0 vulnerabilities) pass.
- `scripts/verify-phase4.mjs`: Complete Phase 4 acceptance test passes on Chrome.
- `scripts/verify-app.mjs`: Chrome and Edge end-to-end suite passes (100 reset/stop cycles per browser, 0 live simulation workers after stop, ~60 FPS median rendering, control p95 under 17 ms).
- `scripts/verify-app-failures.mjs`: Error handling passes on Chrome and Edge (compiler error, floating input, contention, future schema version, storage quota preservation, CORS origin rejection).
- `scripts/verify-browsers.mjs`: 10-repetition conformance and 10-simulated-seconds throughput benchmarks pass on Chrome and Edge.
- `scripts/verify-build-worker.ps1`: Go vet, race detection, and 30 test/subtest results pass.


## 2026-10-01 - Verified hardware and IDE milestone

Analyzed Antigravity baseline be78c74 before implementation; see
[NEXT_PHASE_REVIEW.md](NEXT_PHASE_REVIEW.md). Preserved its catalog, board drawings,
autosave and history. Corrected fake pin aliases, target mismatches and PIR/contact
semantics; added actual Nano compilation, powered ADC sensor models and UART TX.
The IDE now includes live sensor controls, a serial monitor, compiler markers and
navigation, Arduino snippets/shortcuts and wired examples. ESP32, HC-SR04 and
DHT22 remain explicitly layout-only pending their own execution models.

Verified 85 TypeScript tests, 17 actual-WASM tests, 34 race-enabled Go test/subtest
results, strict typing, Rust formatting/clippy and zero npm audit vulnerabilities.
Chrome and Edge passed real compilation/sensor/serial/diagnostic workflows, legacy
Nano reload, live switches, power-short rejection and undo firmware invalidation.
Existing digital stress tests passed 100 reset/stop cycles per browser with zero
simulation Workers left alive, approximately 60 fps, and control p95 below 17 ms.
Editor history/catalog regression suites also passed.

A longer regression run exposed the historical 32-result cache blocking new builds.
Added a failing regression and fixed bounded eviction of the oldest completed
result while protecting active jobs. Go race checks passed after the fix.

[HARDWARE_IDE_ACCEPTANCE.md](HARDWARE_IDE_ACCEPTANCE.md) records model limits and
evidence. The earlier Phase 4 entry above established editor/catalog behavior;
it did not establish ESP32 execution or sensor protocol fidelity. This milestone
is not the general SPICE/hybrid phase in the original roadmap.

## 2026-10-02 - Full-window workbench, photo catalog and robotics

Continued the user's Wokwi-inspired library request, their selected motors/robotics
simulation priority, and their latest Paint-style canvas/menu/photo request.
Reviewed the existing bounded AVR model before expanding it; see
[COMPONENT_LIBRARY_REVIEW.md](COMPONENT_LIBRARY_REVIEW.md).

Added a full-window canvas with collapsible panels, six application menus,
select/wire/pan tools, zoom, fit, grid/snapping, full screen and viewport PNG export.
The library now has 92 categorized/searchable entries: 77 insertable types and
15 planned boards. Twenty common parts show locally stored real reference photos
with author/source/license credits; other cards have labeled diagrams.

Added Rust actuator models and verified topology for servo pulses, A4988-driven
bipolar stepper motion and active-high relay state. Real locally compiled sketches
and wired examples drive all three. Servo follows a live ADC knob, the stepper
moves 20 steps forward/back, and the relay follows a button. Reset and trace replay
remain deterministic. Other catalog parts retain explicit layout-only/planned
status. Mechanical loads, motor currents, relay load circuits and additional MCU
engines remain outside this milestone.

Verified 91 TypeScript tests, 20 actual-WASM tests, strict typing, Rust formatting/
clippy, zero npm audit findings and 35 race-enabled Go test/subtest pass results.
Chrome and Edge passed workbench menus, full canvas, pan/zoom, real photo loading,
PNG download, 390 px overflow checks, robotics and compiler navigation with no
page exceptions. Existing app/failure/hardware suites and editor/scratch/board
regressions also passed after adapting them to the collapsible panels.

A loaded-host regression exposed the old two-second startup watchdog expiring
while the Worker module was loading. Startup now has a ten-second allowance;
running simulation retains the two-second heartbeat deadline. The new Chrome
acceptance deliberately delays module loading by 2.5 seconds and passes.

An automatic tool policy check rejected cleanup of an unused earlier Uno photo;
the file was retained and credited. No cleanup bypass was attempted. The latest
web bundle is served by the existing local WSL2 app at http://127.0.0.1:8787.

[WORKBENCH_ACCEPTANCE.md](WORKBENCH_ACCEPTANCE.md) records usage, evidence, asset
provenance and exact supported behavior. Earlier acceptance entries remain
historical; broad catalog coverage does not establish full hardware emulation.

## 2026-10-02 — Interactive PCB design, floating resizable windows, and workbench improvements

Addressed the user's report regarding component dragging on canvas, fixed tool panels,
canvas clutter, and request for larger circuits and PCB design / routing phase.

1. **Component Dragging and Pointer Capture**: Fixed component dragging in `apps/web/src/canvas.ts` using native pointer capture (`setPointerCapture`), preventing inner artwork interception. Supports smooth drag, cancellation via Escape, and reversible undo/redo (`Ctrl+Z`).
2. **Persistent Floating Resizable Windows**: Added movable and 8-direction resizable floating windows (`apps/web/src/windows.ts`) with header drag handles, double-click default reset, keyboard navigation, focus z-index raising, and viewport clamping above transport controls (`z-index: 1000`). Geometry is persisted in `localStorage`.
3. **Info Dialogs**: Replaced verbose canvas text with compact info `ⓘ` dialogs (`.info-window`) for canvas instructions, part descriptions, pinouts, and workspace capabilities.
4. **PCB Design & Board Routing**:
   - Added `packages/project-schema/src/pcb.ts` data model: millimeter board outline, footprint assignment (`concept`, `header-2.54`, `axial-10.16`, `led-2.54`), schematic-derived net calculation (`netsFor`), manual two-layer copper routing (`addRoute`), Design Rule Checking (`checkPcb`: unverified footprints, unrouted nets, net mismatches, board edges, clearances), and Bill of Materials (`bomCsv`).
   - Added interactive HTML5 Canvas PCB design view (`apps/web/src/pcb-view.ts`) with soldermask, copper pads, tracks (Top Copper `#f06a64`, Bottom Copper `#5e9eff`), ratsnest airwires, and SVG/BOM exports.
   - Removed artificial single-instance-per-type restriction for passive/sensor parts in `validate.ts`, while maintaining strict one-MCU-board validation.
5. **Full Acceptance & Regression Testing**:
   - `scripts/verify-pcb-workbench.mjs` passed 100% on Chrome and Edge (evidence saved in `docs/evidence/pcb-workbench-e2e.json`, `pcb-workbench-chrome.png`, `pcb-workbench-edge.png`).
   - `scripts/verify-workbench.mjs` passed 100% on Chrome and Edge.
   - `scripts/verify-hardware-ide.mjs` passed 100% on Chrome and Edge.
   - `scripts/verify.ps1`: Release WASM core build, TypeScript typecheck, 92 unit tests, 20 core tests, `cargo fmt --check`, `cargo clippy -D warnings`, and npm audit (0 vulnerabilities) all passed.

## 2026-10-02 - Canvas recovery, reusable breadboards and PCB verification

Continued from the PCB/workbench checkpoint and the user's follow-up reporting
permanent messages, horizontal-only movement and missing breadboards. Preserved
the existing Wokwi-inspired catalog, photo assets and PCB work.

Removed the canvas notice overlay in favor of information buttons and an accessible
status region. Corrected floating windows to use viewport positioning, aligned
their coordinate bounds, added accessible close labels and retained geometry
across reload and smaller screens. The full-width circuit viewport now measures
1600 × 786 at a 1600 × 1000 browser size. Native pointer capture supports component
movement on both axes, with zoom, cancellation and one-step undo/redo. Repeated
parts, catalog drag-and-drop and duplication work within a 500-part/2,000-wire limit.

Repaired the breadboard artwork syntax and implemented/tested its connected
five-hole strips, center-gap isolation and isolation across board instances.
Added a wired Breadboard blink example that compiles and runs through actual AVR
GPIO. Repeated electrical models are explicitly rejected by the current simulator
before fixed terminals could alias; breadboards and annotations can repeat.

PCB data now validates at project boundaries. Circuit nets include breadboard
ties, and routed connection lines disappear correctly. Basic board checks have
bounded work and explicit incomplete-check reporting. Wrong-net routes are rejected
without mutating the board; stale circuit routes remain diagnosable. The Code
window remains accessible in PCB mode. SVG export remains a review artifact,
not fabrication output.

107 TypeScript and 20 actual-WASM tests passed. Chrome and Edge passed the new
workspace/PCB suite, including actual component movement, cancellation, window
movement/resizing/persistence, repeated breadboards, library drops, board routing,
project reload, export and mobile viewport recovery. A 250-part import and Fit
took about 1.2 seconds in each browser on this host. Robotics/workbench, application
failure and hardware/IDE regressions also passed. Repeated isolated test profiles
exhausted the builder's configured 32-session lease limit during verification;
restarted the local builder and reran the interrupted hardware tests successfully.

See [PCB_WORKSPACE_ACCEPTANCE.md](PCB_WORKSPACE_ACCEPTANCE.md) and
[workspace-pcb-e2e.json](evidence/workspace-pcb-e2e.json) for current evidence and
limits. Older counts and artwork-only breadboard notes above remain historical.

Final control stress verification passed 100 reset/stop cycles in each browser,
with zero leaked simulation Workers, approximately 60 fps and control p95 of
20 ms in Chrome / 19.5 ms in Edge. The local app responds successfully on port 8787.


## 2026-10-02 — Foreground wiring and independent component instances

User reported difficult canvas wiring, cables hidden behind parts, then a blocked
six-part/seven-wire circuit with two LEDs. Completed both requests in the existing
local WSL2 workspace without replacing browser projects or committing changes.

- Replaced first-match/body-constrained pin selection with nearest visible pin
  targeting, labels, snap rings and breadboard strip feedback. Added real
  drag-to-connect, click connections, bend points, colors, cancellation and
  foreground shaded cables. Wire geometry and picking share a full path; visual
  points/colors persist and have bounded schema validation.
- Replaced the single-instance hardware map with component-ID/pin-ID nets and
  independent device states. D2–D13 GPIO now reaches actual AVR port observations;
  repeated LEDs/resistors, contact/PIR inputs, analog modules, buzzers, servos,
  relays and stepper systems can coexist without terminal/state aliasing.
- Rust continues lifecycle/time/queue/quota policy. Worker-local TypeScript now
  validates instance topologies and tracks device state; legacy Rust topology
  exports remain characterization APIs. No Go/Rust binaries or sandbox policy changed.
- Updated canvas LED/buzzer/input rendering and controls to use per-ID state.
  Buttons support direct canvas holds and selected-button toolbar operation.
  Added the ready-to-build Red / green LEDs example with shared breadboard ground.
- Kept unsupported-model and electrical/topology diagnostics, GPIO restrictions,
  500-part/2,000-wire editor limits and runtime cycle/event bounds. No claim of
  general analog solving, hardware PWM, ESP32 execution or Wokwi feature parity.

Validation:

- 121 TypeScript tests pass; typecheck and production build pass.
- New runtime tests include six parts/seven wires, all twelve GPIO outputs,
  independent inputs/sensors/actuators, deterministic reset/replay, bad branches,
  and a 401-part circuit with 200 independent LED/resistor pairs.
- Chrome 153.0.8010.54 / Edge 154.0.4258.37: compiled alternating red/green LEDs,
  direct independent canvas buttons, independent ADC sliders and reset pass.
- Both browsers: dedicated canvas wiring suite passes mouse/touch, dense pins,
  zoom/rotation/movement, foreground picking, bends/colors, storage and cancellation.
- Both browsers: workbench, workspace/PCB and application-failure suites pass.
  The 250-part layout import/Fit check took about 1.2 seconds per browser.
- Production assets copied into the existing WSL2 app at http://127.0.0.1:8787.

Current acceptance notes: CANVAS_WIRING_ACCEPTANCE.md and
MULTIPLE_PARTS_ACCEPTANCE.md. Evidence includes canvas-wiring-e2e.json,
multiple-parts-e2e.json, updated regression JSON and browser screenshots.

## 2026-10-05 — Datasheet specifications and bounded electrical models

- Continued local WSL2 development while preserving top menus and floating panels.
- Added LM35 and TMP36, and promoted NTC from layout to working simulation.
  Manufacturer-based nominal voltage transfers drive actual compiled AVR ADC reads.
- Added on-demand specifications/usage panels, manufacturer links, and explicit
  distinctions between verified data, generic assumptions and unsupported behavior.
- Added editable resistor resistance/wattage, nominal LED current and resistor
  power telemetry, current-scaled LED visuals, branch and shared-GPIO overload checks.
- Added breadboard-aware direct supply checks for AVR and layout-only ESP32/Pico/STM32.
  Non-runnable board status now says Layout only / Execution unavailable.
- No new CPU architecture, full analog solver or general current/thermal model was
  claimed. See ELECTRICAL_MODELS_ACCEPTANCE.md for exact scope and source references.

Validation: 137 TypeScript tests; typecheck and production build; real compiled
temperature fixture; Chrome/Edge electrical workflow, display/IDE and repeated-part
regressions. New evidence lives in docs/evidence/electrical-models-e2e.json and
associated screenshots. Production app is deployed locally at 127.0.0.1:8787.

## 2026-10-05 — Code-Free DC Circuit Simulation & Truly Blank Projects

- Added code-free DC circuit simulation engine (`packages/simulation-dc/src/circuit.ts` and `runtime.ts`).
- Supported components in code-free mode: 9V battery, DC motor, slide switch, pushbuttons, resistors, breadboard, text annotations.
- Implemented back-EMF, motor inertia, winding resistance, and viscous friction dynamics (CW/CCW polarity, coasting when open-circuit).
- Nodal analysis solver handles arbitrary networks, series/parallel branches, resistor wattage dissipation checks, and direct battery short detection.
- Updated `newProject('blank')` to start with ZERO components, ZERO wires, and profile `'dc-circuit-v1'` without requiring any microcontroller or firmware compilation.
- Kept explicit separate templates for `uno`, `nano`, `mega`, `esp32`, etc.
- In code-free mode:
  - "Build sketch" button is correctly disabled (no compiler required).
  - "Run" button simulates the circuit directly without code.
  - Adding a board automatically promotes the project to programmable MCU mode.
- E2E acceptance verified in both Chrome and Edge (`scripts/verify-dc-circuits.mjs`):
  - Manual part addition from Quick Add menu + canvas wiring + save/reload.
  - Code-free Run, live switch toggling on canvas, motor RPM acceleration, pause/resume, coasting, and reset.
  - Battery short detection and failure diagnostic reporting.
  - All 142 Node.js unit/integration tests and workbench E2E tests passing.

## 2026-10-05 — ByteLab home, brand, and guided project flow

- Added original SVG ByteLab identity and the Design. Code. Test. home page, with
  responsive project starters, six working example entry points, local recent
  projects, getting-started guidance, troubleshooting, and shortcut hints.
- Preserved the editor at `/#studio`, the top menus, saved-project keys, and
  existing local build service. Home stops an active Worker and retains edits.
- Labeled ESP32, Raspberry Pi Pico, and STM32 as layout only. AVR examples
  explicitly require Build sketch before Run; motor and LED labs need no code.
- Completed the missing `dcLedExample` export with a 470-ohm current-limited
  battery/button circuit. Matched DC LED enforcement to the documented 20mA
  ceiling and added a regression test for the example and excessive current.
- Confirmed a failed save blocks project replacement and presents export
  guidance. Browser history, resume, and reload preserve the workspace.
- Verification: 144 Node tests; TypeScript and production build; Chrome 153 and
  Edge 154 home-flow, DC circuit, and display/IDE suites. Home tested at 320,
  390, 768, and 1440 pixels. No page errors in the recorded suites.
- Evidence and details: `docs/BYTELAB_HOME_ACCEPTANCE.md` and
  `docs/evidence/bytelab-e2e.json`. Deployed to the local WSL2 application.

## 2026-10-05 — Compact home hero and working motor animation

- Reduced hero top padding and removed illustration top padding.
- Added an interactive motor preview using the DC circuit model, with live RPM,
  current readings, switch control, coasting, animated current, and Pause/Play.
- Suspended animation off-screen/when hidden and cleaned up on navigation;
  reduced-motion visitors start paused. Workspace project state remains separate.
- TypeScript and web build pass. Chrome/Edge animation acceptance passed with
  no page errors, 36px desktop hero gap, and no overflow at 320–1440px widths.
- Deployed locally. Evidence: `docs/evidence/home-animation-e2e.json`.

## 2026-10-05 — Supplied green logo and unified theme

- Integrated the user's ByteLab Green Circuit Logo PNG without modifying its
  source bytes. Navigation, footer and workspace show its circuit B symbol.
- Added a simplified SVG companion favicon, emerald/teal wordmark, and shared
  emerald, teal, lime and light-surface theme for home and editor controls.
- Updated selection outlines while retaining component and wire colors.
- TypeScript and production build pass. Chrome and Edge visual checks verified
  logo loading, responsive layouts at 320/390/768px, and white Run-button text on
  dark emerald. Evidence: `docs/evidence/bytelab-brand-theme.json` and screenshots.

## 2026-10-05 — Premium Tech logo and forest/sage theme

- Replaced the active logo with the supplied Premium Tech PNG, preserved unchanged.
- Updated header/footer marks, favicon, brand wordmark, home and workspace controls,
  demo artwork, and selection highlights to deep forest, muted sage, and soft mint.
- TypeScript and web build pass. Chrome/Edge checks pass for logo loading, live demo
  interaction, workspace colors, and mobile widths 320/390/768px. White on the
  primary forest button measures 7.81:1 contrast.
- Deployed locally; evidence: `docs/evidence/bytelab-premium-theme.json`.

## 2026-10-06 — Audience workflows and cloud foundation

- Added four landing-page audience workflows with one-click examples, accessible
  keyboard tabs, and responsive layouts using the existing premium theme.
- Added strict configurable public-origin validation and a process-liveness
  endpoint while retaining the local listener and default origin.
- Documented actual cloud architecture, sizing estimates, deployment steps,
  example configuration, and remaining public-release requirements.
- TypeScript, production build, Go API race tests and Go vet passed. Chrome and
  Edge passed audience workflows and existing home/build/save regression checks.
- Deployed locally and verified built/deployed asset hashes. No cloud deployment.
  Details: `docs/AUDIENCES_CLOUD_FOUNDATION_ACCEPTANCE.md`.

## 2026-10-06 — Virtual multimeter and continuity tester

- Added a movable/resizable Instruments output panel with voltage, branch current,
  offline continuity, Hold, optional continuity sound, and keyboard-accessible
  controls matching the ByteLab theme.
- Added non-editing red/black canvas probes, worker DC node telemetry, floating
  reference detection, passive equivalent resistance, and explicit model limits.
- Telemetry is enabled only while the panel is open and restricted to selected
  terminals. Failed/stopped/reset simulations do not present old readings as live.
- 150 Node tests passed, followed by 13 targeted DC/instrument checks after the
  telemetry optimization. TypeScript and production build passed.
- Browser evidence and coverage: `docs/INSTRUMENTS_ACCEPTANCE.md`.

## 2026-10-06 — DC power and motor-load phase

- Added configurable source resistance, terminal sag, battery current/output power
  and internal loss. Added optional simulation overcurrent trip with measured values.
- Added opposing mechanical load, static stall, torque and winding loss to the
  generic DC motor. Existing ideal/no-load project defaults remain compatible.
- Added startup electrical checks, a landing/example power lab, saved settings,
  parameter validation and explicit rejection of DC-only power settings in AVR runs.
- 156 Node tests passed; 19 targeted tests passed after the final parameter-boundary
  adjustment. TypeScript, web build, Chrome/Edge power and home suites passed.
- Installed locally. Scope, sources, equations and evidence: `docs/DC_POWER_ACCEPTANCE.md`.

## 2026-10-06 — Arduino library manager expansion

- Installed nine additional checksum-pinned registry libraries and surfaced four bundled AVR libraries, for 14 entries total.
- Added searchable/filterable library management, dependencies, scope labels, non-destructive include insertion and complete Bounce2/ArduinoJson examples.
- Verified all 14 libraries on Uno, Nano and Mega (42 isolated builds), two compiled simulation examples, 161 Node tests, four Linux installer tests, TypeScript and web build.
- Chrome and Edge library workflows passed, including mobile layouts and save/reload. Installed locally.
- Scope, versions, sources and evidence: `docs/ARDUINO_LIBRARIES_ACCEPTANCE.md`.

## 2026-10-06 — Timer-driven Servo library phase

- Added guarded Timer1 execution for wired servos on Uno/Nano and Timer5/1/3/4 on Mega. Real Servo 1.3.0 firmware drives independently observed pulse-derived positions.
- Added a dual-servo knob example in Libraries and Examples, calibration guidance, updated capability labels and readable timer-conflict errors. Existing manual-pulse examples remain compatible.
- Verified seven isolated firmware builds, 12-channel Uno and 48-channel Mega, reset/replay, detach/reattach and rejected unsupported timer modes.
- All 169 Node tests, TypeScript, production build and Chrome/Edge servo browser checks passed. Frontend installed locally.
- Scope, sources, limitations and evidence: `docs/SERVO_LIBRARY_ACCEPTANCE.md`.

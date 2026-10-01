# Private Phase 1 acceptance

Date: 2026-10-01. Scope: the approved local WSL2 Uno digital POC.
Implementation includes SolidJS 1.9.15, PixiJS 8.21.0, Monaco 0.57.0, Go build
control, Rust WASM circuit/run policy and avr8js 0.21.1 inside one simulation Worker.

## Functional evidence

| Requirement | Implemented and checked |
| --- | --- |
| Circuit editing | Place/remove the supported LED, resistor and button; move/rotate parts; add/remove wires; accessible pin selectors; Uno retained |
| Firmware editing/build | Monaco C++ source; fixed Uno build recipe in WSL2; compiler diagnostics; cancellation; source and firmware SHA-256 checked before running |
| Persistence | Versioned JSON validation, local save/open/delete, import/export; incomplete wiring is saveable; quota/corruption/future versions reported without replacing current work |
| Run behavior | Compiled button firmware lights D13; pause holds exact cycle; resume continues; reset clears MCU/inputs/trace and increments generation; Stop terminates the simulation Worker |
| Circuit policy | Rust detects missing components, D13/GND short, LED reversal, floating button wiring, bypassed resistor and unsupported branches; weak pull-up/strong LOW resolution and strong-driver conflict checked |
| Input ordering | Future inputs settle at the first eligible instruction boundary; same-boundary commands remain recorded and the last command wins; order/trace independent of instruction quantum |
| Worker transport | One unacknowledged event batch; execution stops under backpressure while controls remain responsive; 100,000 canonical events retained before explicit partial-trace error; two-second responsiveness watchdog |
| Build API | Exact loopback Host/Origin, custom client header, random per-tab session capability, non-owner 404, bounded body/queue/jobs/sessions, explicit cancellation and ten-second polling lease |
| Retention | Immediate source/scratch cleanup after jobs, one-hour artifact/diagnostic expiry, 24-hour session expiry; background expiry sweep; no source/token request logging |

The browser tests use the actual app, compiled sketches, real WSL2 build service,
isolated browser profiles and installed desktop browsers. Unit tests use the
actual compiled Rust WASM artifact. No mock compilation is used in E2E acceptance.

## Recorded checks

- `scripts/verify.ps1`: 54 TypeScript/schema/adapter tests, 11 Rust WASM tests,
  strict TypeScript, rustfmt, Clippy with warnings denied, npm vulnerability audit.
- `scripts/verify-build-worker.ps1`: Go vet and race-enabled tests; 30 test/subtest
  results including the API and sandbox; ten clean builds each of blink and button.
- `scripts/verify-app.mjs`: Chrome and Edge end-to-end build/run/button/pause/reset,
  local reload, invalid wiring, and 100 reset/stop cycles in each browser.
- `scripts/verify-app-failures.mjs`: edited invalid C++, floating D2, driver
  contention, unsupported project version, storage quota with recoverable export,
  and missing-client-header denial in both browsers.
- `scripts/verify-worker.mjs`: ten identical scheduled-button traces in each browser
  and across browsers, backpressure without time advancement, compiled blink throughput.
- npm: 33 installed package signatures verified and seven attestations; zero
  reported vulnerabilities. DOMPurify 3.4.16 overrides Monaco's vulnerable pin.
  All installed packages have retained license records; the colord MIT license is
  pinned to its registry gitHead where the npm archive omitted that file.

| Browser | Control samples | Control p95 | 100-object median rendering | Reset/stop cycles | Live simulation Workers after Stop | 10 simulated seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Chrome 153.0.8010.54 | 303 | about 12 ms | about 60 FPS | 100 | 0 | 5.768 wall seconds |
| Edge 154.0.4258.37 | 303 | about 12 ms | about 60 FPS | 100 | 0 | 5.646 wall seconds |

Exact current measurements are in `docs/evidence/app-e2e.json`,
`app-failures.json`, and `worker-acceptance.json`. Test UI scenes reach 100 supported
scene objects by adding valid duplicate wires to the four-component profile;
this does **not** claim support for 100 MCUs or additional component models.
The host is the inspected i5-8350U Windows machine. Timing is empirical headless
desktop-browser performance, not a hard real-time guarantee or mobile acceptance.

Scheduled-button trace SHA-256:
`fc9382555746c40cfa03b0c1eccb4e2dccea6c6a14e13b133d234aa58ec419d6`.
The same-boundary press/release pair and requested/actual cycles are included.
Compiler fixture hashes remain unchanged from Phase 0. Frozen package metadata
also reduced clean-build times: final p95 is below one second for both fixtures.

## Boundaries and remaining product phases

This completes the private digital prototype, not the broader multi-board/analog/
3D product in the original roadmap. No cloud, database, accounts, public deployment,
general electrical solver, analog current/brightness, switch bounce, or physical
hardware equivalence is claimed. Executed instruction and I/O guards are tested
within the documented subset; port-level reads do not statically certify which
Arduino pin a high-level sketch intended to sample.

The private Go supervisor needs root inside the dedicated WSL2 distro for service
and mount setup. Job identities are unprivileged and sandboxed. WSL's binfmt entry
persists despite interop being disabled; the actual sandbox denies Windows
execution/sockets, as recorded in the preflight. systemd-binfmt remains a known
host unit issue. Kernel escape resistance and distribution license clearance are
not implied by passing these private acceptance tests.

Source/artifact data is local. Browser storage can be deleted by the user or browser;
exported files are the portable backup. Reload/navigation ends a local run rather
than restoring MCU state. A hidden tab requests Pause. Trace limits/faults produce
an explicit partial result. Browser scheduling may delay watchdogs in frozen tabs.

The generated art uses Pixi primitives; no downloaded board illustration or third-
party image asset was added. All 18 original planning documents are preserved.

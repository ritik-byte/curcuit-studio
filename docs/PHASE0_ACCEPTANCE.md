# Phase 0 private feasibility decision

Decision: proceed to the already-authorized private Phase 1 POC. Date: 2026-09-30.
This decision does not authorize public deployment or expansion of the board,
components, peripherals, accounts or browser matrix.

| Gate | Observed result | Evidence |
| --- | --- | --- |
| Linux build isolation | Dedicated WSL2 Ubuntu; unprivileged systemd/bubblewrap jobs; network, host-file, memory, process, scratch and diagnostic limits enforced | `build-worker-tests.jsonl`, `wsl-isolation-preflight.json` |
| Cancellation/crash | Cancellation cannot be mistaken for success; descendant termination, mount cleanup, startup recovery and process-wide job locking tested | Go integration tests |
| Safe artifacts | Allowlisted files only; symlink, hardlink, FIFO, traversal and aggregate oversize rejected; failed jobs publish no artifacts | Go integration tests |
| Pinned compilation | Go 1.27.1, Arduino CLI 1.5.1, Arduino AVR 1.8.8, AVR GCC 7.3.0-atmel3.6.1-arduino7; nine archive hashes verified | `linux-toolchain-audit.json` |
| Repeatable firmware | Ten clean offline builds each of blink and button produce identical program bytes; each fixture meets 30-second p95 budget | `firmware-builds.json` |
| Firmware-to-GPIO | Compiled blink drives D13 with Timer0 interrupts; button firmware observes pull-up, press and release; reset restores MCU state | `compiled.test.ts` |
| Fidelity bounds | SRAM/flash bounds, unsupported opcode families, two-word truncation, stack under/overflow and guarded peripheral accesses tested | Adapter tests |
| Determinism | Ten fresh traces match within and across installed Chrome/Edge; batching preserves canonical event cycles | `browser-preflight.json`, runtime tests |
| Throughput | Ten virtual seconds: Chrome 6.277 wall seconds, Edge 8.584; both below 20-second gate | `browser-preflight.json` |
| Required local checks | 49 TypeScript/adapter tests, 6 actual Rust WASM tests; Go vet and race-enabled suite with 21 test/subtest results; typecheck, rustfmt, Clippy and npm audit pass | Verification scripts and Go JSON event log |
| Dependency records | 13 installed npm packages: verified registry signatures; 4 attestations; bundled npm notices and 31 Linux archive license records retained | npm inventory/SBOM/notices; Linux audit |

Evidence paths in this table are relative to `docs/evidence` unless they name a
test or verification script. This is a bounded private feasibility result, not
a claim of exhaustive AVR instruction conformance, kernel escape resistance,
hardware equivalence or distribution-level legal clearance.

## Performance correction and profile limits

Initial browser measurements failed. Bounded instruction batches reduced
JS/WASM crossings while Rust retained the execution budget and committed time.
Predecoded guard metadata removed repeated decoding without admitting unknown
opcodes. Timer1/2 counters, interrupts and compare outputs are outside this
profile and their accesses remain rejected; harmless Arduino initialization
register values are retained without scheduling unobservable timer callbacks.
The original canonical GPIO trace hash remained unchanged after optimization:
`0a040237f34fa1fd4c10c46214984a240cd7b5610e8d4b06f16aa8e9fe0cb9fa`.

The Timer0 model remains active and the CBI cycle correction remains pinned to
avr8js 0.21.1. ADC conversion, UART, SPI, PWM, watchdog, sleep, SPM and extended
AVR instruction families are outside the admitted profile. Arduino init may
enable the ADC without starting a conversion; conversion access is rejected.

Measurements used headless installed Chrome 153.0.8010.54 and Edge
154.0.4258.37 on the inspected i5-8350U Windows host, Balanced power plan,
battery power. They establish Worker correctness and throughput. They do not
establish editor frame rate, interactive control latency, rendering behavior,
storage recovery or a complete browser product E2E result; those are P1 gates.
Observed slice maxima include browser scheduling pauses and are not hard
real-time guarantees.

## Phase 1 work

Implement and test Rust input ordering/net policy, bounded Worker transport,
Solid/Pixi/Monaco editing, local project persistence, and the session-protected
Go build API. Complete the browser E2E and negative-fixture matrix before
calling the POC finished. No cloud accounts, database or public endpoint.

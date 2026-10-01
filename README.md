# Circuit Studio

A working private electronics prototype for local WSL2. Edit an Arduino sketch,
connect an Uno, LED, 220 Ω resistor and button, compile in the isolated Linux
builder, and simulate in your browser. SolidJS, PixiJS and Monaco provide the
editor; a Worker contains the Rust policy core and pinned avr8js adapter; Go
owns the local build API and sandbox supervisor.

## Open the app

The toolchains and dedicated `CircuitStudioBuild` WSL2 distribution are installed
on this machine. From this directory:

```powershell
npm.cmd start
```

Open **http://127.0.0.1:8787** in Chrome or Edge. Use that exact address: the local
API rejects other Host/Origin values. The launcher keeps WSL alive in the
background while the app runs. To stop it:

```powershell
npm.cmd stop
```

1. Select **Build sketch**, then **Run**.
2. Hold the button, or focus it and hold Space, to light the LED.
3. Pause/resume, stop, or reset to cycle zero. Stop releases the simulation Worker;
   another Run creates a new run. Reset within a run increments its generation.
4. Drag or rotate parts, select two pins to wire them, or use the keyboard-accessible
   connection controls. Circuit/source editing is locked while running or paused.
5. Save projects in this browser, or export/import JSON files. Incomplete circuits
   can be saved; invalid wiring prevents Run. Export a trace to retain exact cycles,
   input boundaries, versions, hashes, and the immutable run project.

The blink example is available under **New blink project**. Source changes require
an additional build. Changing projects first saves unsaved work; if saving fails,
export the current project before switching. Browser storage failure does not erase
the open editor. **Delete saved copy** removes the stored copy while leaving the
editor available to export or save again.

## Verify

Pinned versions: Node 24.18.0, npm 11.16.0, Rust 1.98.1, Go 1.27.1, Arduino CLI
1.5.1, Arduino AVR 1.8.8, AVR GCC 7.3.0-atmel3.6.1-arduino7. Dependency installation
scripts are disabled. Frontend versions and overrides are pinned in package-lock.json.

```powershell
npm.cmd ci --ignore-scripts
.\scripts\verify.ps1
.\scripts\verify-build-worker.ps1
npm.cmd start
npm.cmd run test:app
npm.cmd run test:app-failures
npm.cmd run test:worker
```

Run browser benchmarks sequentially on an otherwise idle host. The browser suites
use isolated profiles in installed Chrome/Edge and real local compilation. They
do not modify projects stored in your normal browser profile. The Go suite requires
Linux host GCC/libc development headers for the race detector; submitted firmware
always compiles inside the separate sandbox.

Fresh machine provisioning is documented in [LOCAL_BUILDER.md](docs/LOCAL_BUILDER.md).
The Rust setup script installs under `.tools` without changing PATH. The generated
schema validator is checked in: run `node scripts/generate-validator.mjs` after a
schema change. It avoids runtime code generation under the browser CSP.

## Supported scope

One Uno ATmega328P at 16 MHz, D13 LED output, D2 `INPUT_PULLUP` button, and GND.
The LED and resistor form a single series path in either order. LED state is
binary; resistor behavior is topology validation, with no current calculation.
Arduino startup and Timer0 delay/millis behavior are characterized. ADC conversion,
PWM, UART, SPI, I2C, EEPROM, watchdog, sleep, other boards and general electrical
networks are outside this profile. The adapter checks executed opcodes, memory,
stack and peripheral accesses; it is not exhaustive hardware equivalence or a
static proof that any C++ sketch uses only supported features.

Runs stop at the 60-second virtual-time or 100,000-event limit with an explicit
partial trace. Worker transport allows one unacknowledged batch; execution pauses
under backpressure. A two-second watchdog stops an unresponsive Worker when the
browser can schedule it. Hidden tabs request Pause.

Builds use a private, session-protected loopback API, one active job plus two queued
jobs globally, a fixed Uno recipe, and no network inside jobs. Budgets: 2 CPUs,
512 MiB memory, 64 processes, 128 MiB shared scratch, 60-second wall timeout,
256 KiB diagnostics, 2 MiB collected artifacts. Scratch/source are removed after
completion; disconnected clients lose a 10-second polling lease. Firmware and
diagnostics expire after one hour; sessions expire after 24 hours. The API has no
database or source/request logging. The private supervisor runs as root inside the
dedicated distro to create mounts and services; build processes are unprivileged.

[Phase 0 evidence](docs/PHASE0_ACCEPTANCE.md),
[Phase 1 acceptance](docs/PHASE1_ACCEPTANCE.md), and
[the execution log](docs/EXECUTION_LOG.md) record actual checks and limits.
This is a private POC, not a public release or distribution license clearance.
The original analysis and 18 supplied documents remain unchanged historical inputs.

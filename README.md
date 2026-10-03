# Circuit Studio

A working private electronics prototype for local WSL2. Edit an Arduino sketch,
connect an Uno or Nano with supported digital parts, powered analog sensors and robotics parts,
compile in the isolated Linux builder, and simulate in your browser. SolidJS, PixiJS and Monaco provide the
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

The **Examples** panel contains **New blink project** and the wired sensor and
robotics projects. Source changes require
an additional build. Changing projects first saves unsaved work; if saving fails,
export the current project before switching. Browser storage failure does not erase
the open editor. **Delete saved copy** removes the stored copy while leaving the
editor available to export or save again.

The canvas fills the window below the menu and tool bars. Use **View → Full canvas**
to hide the docks, **Pan** or the middle mouse button to move around, the mouse wheel
to zoom, and **Fit** to frame the circuit. **File → Export canvas PNG** saves the
visible canvas. **Components**, **Properties**, **Code**, **Serial**, **Examples**
and **Output** open their respective panels. V/W/H select the pointer, wire and pan
tools; F fits the circuit, and R rotates the selected part.

Drag a component anywhere in the circuit view; Escape cancels an unfinished move.
Drag a library card onto the canvas or press Ctrl+D to duplicate a selected part.
Repeated parts are supported for layout editing, up to 500 components and 2,000
wires. Double-click a part to open Properties. Drag panel headers and resize their
edges; positions persist locally. **View → Reset window layout** restores them.
Guidance lives behind **ⓘ** buttons, including the status icon beside Run controls.

Breadboards are available under **Add Part → Breadboard** and in the library.
Try **Examples → Breadboard blink example → Build sketch → Run**. Its ten columns
each have separate connected a–e and f–j strips, with isolation across the center.

Use the **PCB** tab for board dimensions, footprint placement, manual same-net
routing and top/bottom copper. **Check board** reports basic geometry/connectivity
issues. **File → Export PCB SVG** produces a review drawing; **Export BOM CSV**
lists parts. Concept footprints require verification and there is no fabrication
export yet. Details: [PCB_WORKSPACE_ACCEPTANCE.md](docs/PCB_WORKSPACE_ACCEPTANCE.md).

The searchable catalog contains 92 entries: 77 insertable part types and 15 planned
boards. Twenty common parts have locally stored real hardware photos, with source
and license links under **Help → Photo credits**. Other cards display labeled
diagrams. Simulation, layout-only and planned badges describe actual support.

Try **Examples → Servo knob example**, **Stepper example**, or **Relay example**,
then **Build sketch → Run**. Open **Properties** to adjust the potentiometer or
hold the relay button. The servo horn, stepper rotor and relay state follow the
compiled sketch. The stepper example moves 20 steps forward and back.

Also try **Analog dial example**, **Nano analog example**, **Light meter example**, or
**Motion detector example**. Build and Run, select the sensor under **Selected
component** in **Properties**, and adjust its live slider or motion control. The serial monitor
shows bytes emitted by the compiled sketch. Reset restores the saved sensor values;
live changes are recorded in the trace without rewriting the project.

Compiler errors underline the relevant source line and appear as clickable links.
Use Ctrl+Enter (Command+Enter on macOS) to build, Ctrl+S to save, and the Monaco
completion menu for `serialSetup`, `serialPrint`, `analogSample`, and `digitalInput`.
Undo/redo invalidates firmware so code from another revision cannot run accidentally.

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
npm.cmd run test:hardware-ide
npm.cmd run test:workbench
npm.cmd run test:workspace-pcb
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

One Uno or classic Nano ATmega328P at 16 MHz. Nano uses its real compiler target
and 30 KiB application limit; Uno retains 32,256 application bytes. Digital GPIO
D2–D13 supports independent outputs and inputs. Repeated LEDs, 220-ohm series
resistors, buttons, switches, PIR sensors, analog modules, buzzers, servos, relays
and A4988/stepper systems retain their own terminals and state. Each LED needs
its own resistor branch; the resistor can be on either side. Contact inputs use
`INPUT_PULLUP`; powered active-HIGH PIR inputs use `INPUT`. D0/D1 remain reserved
for serial, and power/ground are distinct nets. This is a bounded digital/module
model, not a current, thermal or general analog circuit solver.

Open **Examples → Red / green LEDs example**, then **Build sketch → Run** for the
six-part, seven-wire circuit with two independently alternating LEDs and a shared
breadboard ground strip. Existing repeated-part projects also run after rebuilding.
Select a button and use **Hold button**, or hold it directly on the canvas. Each
switch, PIR and analog sensor control targets the selected component instance.

Powered potentiometer and LDR modules connect to A0–A5 on Uno or A0–A7 on Nano.
Their modeled voltages reach actual AVR ADC conversions. The potentiometer is an
ideal divider. The LDR model uses a 10-kilohm ground divider and a declared
10-kilohm-at-10-lux curve with gamma 0.7; this is not a universal sensor calibration.
Arduino startup and Timer0 delay/millis are characterized. UART TX supports
asynchronous 8N1; the monitor keeps the latest 16 KiB, while accepted bytes remain
in the bounded trace. Serial events observe data-register writes, not stop-bit
completion. No serial input or electrical waveform is simulated.

Servo and relay inputs can use D2–D13. A4988 STEP and DIR use separate digital
GPIO, verified logic/motor power and static microstep straps. The examples use
D13 for servo/relay/STEP and D12 for DIR. Servo examples use
manual pulses rather than Servo.h. Actuators model position or relay state, without
mechanical inertia, torque, current or switched-load circuit solving. See
[WORKBENCH_ACCEPTANCE.md](docs/WORKBENCH_ACCEPTANCE.md) for precise limits.

ESP32, HC-SR04 and DHT22 remain **layout-only**, clearly labeled in the UI. They
need separate execution/protocol models before Run is supported. D0/D1 GPIO,
PWM, SPI, I2C, EEPROM, watchdog, sleep, switch bounce, PIR warm-up timing, current
calculation and general electrical networks remain outside this profile. The
adapter checks executed opcodes, memory, stack and peripheral accesses; it is not
exhaustive hardware equivalence or a static proof of arbitrary C++ behavior.

Runs stop at the 60-second virtual-time or 100,000-event limit with an explicit
partial trace. Worker transport allows one unacknowledged batch; execution pauses
under backpressure. Worker startup has a ten-second loading allowance; after
startup a two-second watchdog stops an unresponsive Worker when the browser can
schedule it. Hidden tabs request Pause.

Builds use a private, session-protected loopback API, one active job plus two queued
jobs globally, allowlisted Uno/Nano recipes, and no network inside jobs. Budgets: 2 CPUs,
512 MiB memory, 64 processes, 128 MiB shared scratch, 60-second wall timeout,
256 KiB diagnostics, 2 MiB collected artifacts. Scratch/source are removed after
completion; disconnected clients lose a 10-second polling lease. Firmware and
diagnostics are cached for up to one hour; the oldest completed result is retired
when the 32-result cache fills. Active jobs are never evicted. Sessions expire after 24 hours. The API has no
database or source/request logging. The private supervisor runs as root inside the
dedicated distro to create mounts and services; build processes are unprivileged.

[Phase 0 evidence](docs/PHASE0_ACCEPTANCE.md),
[Phase 1 acceptance](docs/PHASE1_ACCEPTANCE.md), and
[the execution log](docs/EXECUTION_LOG.md) record actual checks and limits.
The current milestone is documented in [the engineering review](docs/NEXT_PHASE_REVIEW.md)
and [hardware/IDE acceptance](docs/HARDWARE_IDE_ACCEPTANCE.md).
This is a private POC, not a public release or distribution license clearance.
The original analysis and 18 supplied documents remain unchanged historical inputs.

### Canvas wiring and repeated parts

Click a socket and then another socket, or drag between them. Hover labels show
component and pin names; nearby sockets snap to the nearest target at any zoom.
While drawing, click empty canvas to add bends, Backspace to undo the last bend,
and Escape or right-click to cancel. The contextual wire toolbar sets cable colors.
Cables render above component artwork and stay attached when parts move or rotate.
Crossing cables are separate unless their endpoints share an electrical terminal.
Bends and colors are saved with the project and included in undo/redo.

See [wiring acceptance](docs/CANVAS_WIRING_ACCEPTANCE.md) and
[multiple-parts acceptance](docs/MULTIPLE_PARTS_ACCEPTANCE.md) for current evidence
and model limits. Run `npm run test:canvas-wiring` and `npm run test:multiple-parts`
against the local app to repeat the Chrome/Edge browser checks.

# ByteLab — Design. Code. Test.

**Analog circuit analysis:** **Circuit → Analog analysis** now uses ngspice for
DC bias, RC/RL/RLC transients, AC response and noise spectra. Seven **SPICE:**
examples include transistors, op-amp feedback, motor inductance/flyback, battery
discharge and sensor noise. Configure parts in Properties, solve, inspect the
waveform cursor and export results. See [models, usage and validation](docs/ANALOG_ANALYSIS.md).
Analog analysis runs separately from AVR firmware execution.

**Arduino libraries:** **Code → Libraries** now lists 14 installed/bundled
libraries with search, filters, documentation, dependencies and one-click includes.
LiquidCrystal, Bounce2, ArduinoJson, Servo and DHT (DHT22) have supported simulation profiles and
examples; the remaining entries are labeled compile only. See
[library versions and validation](docs/ARDUINO_LIBRARIES_ACCEPTANCE.md).

ByteLab is a virtual engineering lab for designing circuits, writing firmware,
and testing electronic and embedded systems in one interactive workspace.
The home page includes project starters, complete example labs, a user guide,
keyboard shortcuts, and projects saved in this browser.

**Who can use it:** students exploring electronics, educators demonstrating and
exporting lab projects, makers testing supported circuits, and engineers exploring
AVR firmware and sensor models. The home page has a keyboard-accessible workflow
selector with a working example for each audience.

**Planning a server?** See [cloud requirements and deployment steps](docs/CLOUD_DEPLOYMENT.md).
Domain validation is configurable through `BYTELAB_PUBLIC_ORIGIN`; `GET /healthz`
reports process liveness. Native Linux provisioning, public access controls and
supervisor separation still require work before a public launch.

**Measure a circuit:** open **Instruments** for DC voltage probes, supported
branch-current readings, and an offline passive continuity test. The floating
meter includes Hold, canvas probe placement, and model limits behind its info
control. See [instrument usage and coverage](docs/INSTRUMENTS_ACCEPTANCE.md).

**Explore real load effects:** open **See what happens under load** on the home
page. The DC power lab demonstrates battery voltage sag, motor load/stall, supply
current, and resistive loss. Configure parameters in Properties before Run.
See [DC power model and validation](docs/DC_POWER_ACCEPTANCE.md).

A working private electronics prototype for local WSL2. Edit an Arduino sketch,
connect an Uno, Nano or Mega with supported digital parts, powered analog sensors and robotics parts,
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

### Ultrasonic distance sensor

For an interactive test environment, open **Ultrasonic object testing** from the
landing page or workspace Examples. Build sketch, Run, then use Select (V) to
drag the yellow target box toward or away from the sensor. The sketch measures
Echo timing and sends the result to both Serial and the wired LCD. Move the box
out of the sensing cone to test No echo. In Properties, add/remove targets or
change their names and sizes; arrow keys move the selected target. Reset restores
the saved scene. Existing ultrasonic circuits can enable **Use movable objects**
in Properties before running. See [object testing](docs/OBJECT_TESTING_ACCEPTANCE.md).

Open **Examples → Ultrasonic distance example**, choose **Build sketch**, then
**Run**. In **Properties**, select `ultrasonic` and move **Distance** (2–400 cm).
The compiled Arduino sketch measures the Echo pulse and prints the distance in
**Serial**. Select **No echo** to test the sketch's 30 ms timeout. Reset restores
the distance saved in the project.

The example connects VCC → 5V, GND → GND, TRIG → D9 and ECHO → D10.
The nominal model requires a trigger HIGH for at least 10 µs, then produces an
Echo pulse of 58 µs per cm after an assumed 200 µs burst delay. Each instance has
its own timing and distance. It does not model acoustic scenes, noise or beam
angles. The example uses `pulseInLong` so Timer0 interrupts do not shorten its
measurement as they can with loop-counting `pulseIn`.

Run `npm.cmd run test:ultrasonic` for the Chrome/Edge acceptance test.
See [ultrasonic test coverage](docs/ULTRASONIC_ACCEPTANCE.md).

### Temperature, humidity and gas examples

For movable-source testing, open one of these landing-page or workspace labs:

- **Light and shadow testing**: move a lamp or shadow box; switch the lamp on/off.
- **PIR motion testing**: move a person into the marked zone; motion holds for
  two simulated seconds and retriggers on movement.
- **Temperature source testing**: move a heater near LM35, TMP36 and NTC sensors.
- **DHT22 climate testing**: move a heater and humidifier independently.
- **MQ-2 gas leak testing**: move a gas source and test the alarm threshold.

Each includes a wired LCD and Arduino sketch that also prints to Serial. Build,
Run, then drag using Select (V). Properties controls source type, power, strength,
dimensions and ambient conditions. Reset restores the saved scene. The fields
are ideal educational models, not calibrated physical propagation or chemistry.
See [interactive sensor models and validation](docs/INTERACTIVE_SENSOR_SCENES.md).

For a circuit built from scratch, add and wire a sensor through **Components**,
then click the toolbar's **Test objects** button. Search the library, click Add,
or drag a card onto the canvas: **Target box**, **Lamp**,
**Heater**, **Humidifier**, **Gas source** or **Person**. These testing objects need
no wires; placing the first one automatically enables the environment. Build and
run your own sketch to read the sensor and show results in Serial or a wired LCD.

The landing page and workspace Examples list include **DHT22 temperature and
humidity example** and **MQ-2 gas alarm example**. Build sketch, Run, then select
the sensor in Properties. DHT22 exposes live temperature and humidity; its
included DHT.h sketch reads every 2.1 simulated seconds. MQ-2 exposes a simulated
ADC level and adjustable active-LOW alarm threshold. MQ-2 levels are not calibrated
ppm and do not model gas chemistry or heater behavior.

Run `npm.cmd run test:environment-sensors` for Chrome/Edge checks. See
[models and validation](docs/ENVIRONMENT_SENSORS_ACCEPTANCE.md).

1. On the home page, choose **Create a blank circuit**, an Arduino board, or an example lab.
   A blank circuit has no board, parts, wires, or code. The Arduino starters contain just the selected board.
2. For a first experiment, open the motor lab, select **Run**, then click the switch.
   It runs without a sketch. Arduino examples include code: select **Build sketch**, then **Run**.
3. Pause/resume, stop, or reset to cycle zero. Stop releases the simulation Worker;
   another Run creates a new run. Reset within a run increments its generation.
4. Drag or rotate parts, select two pins to wire them, or use the keyboard-accessible
   connection controls. Circuit/source editing is locked while running or paused.
5. Save projects in this browser, or export/import JSON files. Incomplete circuits
   can be saved; invalid wiring prevents Run. Export a trace to retain exact cycles,
   input boundaries, versions, hashes, and the immutable run project.

Select **ByteLab / Home** to return to examples and the guide. Returning home stops
the running simulation and preserves the project. **Open workspace** resumes editing.
The direct workspace address is **http://127.0.0.1:8787/#studio**.
ESP32, Raspberry Pi Pico, and STM32 starters currently support layout only;
their firmware cannot execute yet. Component information describes each model's limits.

The supplied [ByteLab logo](apps/web/assets/bytelab-premium-logo.png), its
[brand notes](apps/web/brand/README.md), and
[home-page acceptance notes](docs/BYTELAB_HOME_ACCEPTANCE.md) are included in the repository.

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

### Code-Free DC Circuits

Circuits without a microcontroller (battery, switch, button, DC motor, resistors, breadboard)
simulate directly without any firmware or compilation step:
1. Open **File → New blank circuit** to start with a completely empty canvas (no board, no parts, no code).
2. Add a **9V battery**, **Slide Switch**, and **DC motor**.
3. Wire battery `+` → switch `1`, switch `2` → motor `+`, and motor `−` → battery `−`.
4. Press **Run** — the simulation starts immediately without requiring a sketch build.
5. Click the switch on the canvas to close the circuit: the motor spins up in real time, showing RPM and current. Click again to open the switch: the motor coasts down under back-EMF dynamics.
6. Reverse motor polarity to spin counter-clockwise. Direct battery shorts are detected with explicit diagnostics.
7. Adding an Arduino board (`Uno`, `Nano`, `Mega`) switches the project to programmable MCU mode, where **Build sketch** enables C++ compilation.

Use the **PCB** tab for board dimensions, footprint placement, manual same-net
routing and top/bottom copper. **Check board** reports basic geometry/connectivity
issues. **File → Export PCB SVG** produces a review drawing; **Export BOM CSV**
lists parts. Concept footprints require verification and there is no fabrication
export yet. Details: [PCB_WORKSPACE_ACCEPTANCE.md](docs/PCB_WORKSPACE_ACCEPTANCE.md).

The searchable catalog contains 95 entries: 83 insertable part types and 12 planned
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

One Uno / classic Nano ATmega328P or Mega ATmega2560 at 16 MHz. Mega supports D2–D53 GPIO, A0–A15 ADC, 8 KiB SRAM and 253,952 application bytes. Nano uses its real compiler target
and 30 KiB application limit; Uno retains 32,256 application bytes. Digital GPIO
D2–D13 supports independent outputs and inputs. Repeated LEDs, adjustable series
resistors, buttons, switches, PIR sensors, analog modules, buzzers, servos, relays
and A4988/stepper systems retain their own terminals and state. Each LED needs
its own resistor branch; the resistor can be on either side. Contact inputs use
`INPUT_PULLUP`; powered active-HIGH PIR inputs use `INPUT`. D0/D1 remain reserved
for serial, and power/ground are distinct nets. This is a bounded digital/module
model with nominal LED branch-current and resistor-power calculations, not a thermal or general analog circuit solver.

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
D13 for servo/relay/STEP and D12 for DIR. The original knob example uses manual pulses. Code → Libraries → Open Servo example
uses the real Servo.h library with two servos. Uno/Nano support 12 channels and
Mega supports 48 across Timer5/1/3/4. Match the generic servo model with
`attach(pin, 500, 2500)`. See [SERVO_LIBRARY_ACCEPTANCE.md](docs/SERVO_LIBRARY_ACCEPTANCE.md). Actuators model position or relay state, without
mechanical inertia, torque, current or switched-load circuit solving. See
[WORKBENCH_ACCEPTANCE.md](docs/WORKBENCH_ACCEPTANCE.md) for precise limits.

ESP32, STM32 Nucleo L031K6 and Raspberry Pi Pico remain **layout-only**, clearly labeled in the UI. They
need separate execution models before Run is supported. HC-SR04 and DHT22 have timed sensor models and interactive examples. D0/D1 GPIO,
PWM, SPI, I2C, EEPROM, watchdog, sleep, switch bounce, PIR warm-up timing, general load-current
calculation and arbitrary electrical networks remain outside this profile. The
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

## Electrical models and specifications (5 October 2026)

Open **Examples → Temperature lab example → Build sketch → Run**. Select LM35,
TMP36 or NTC in **Properties** and move **Temperature (°C)**. The compiled sketch
reads real simulated ADC conversions and prints raw counts and calculated
temperatures in **Serial**. The model uses nominal manufacturer transfer data;
noise, thermal response and device tolerances are not modeled.

Open a part’s **ⓘ** to see ratings, wiring instructions, model scope and
manufacturer references. Unverified generic parts explicitly say that ratings
are unavailable. **Circuit → Electrical checks** inspects direct supply nets and
supported AVR topologies. It also shows nominal LED ON current, resistor power
and temperature-sensor output voltage.

Resistors now accept 1 Ω–10 MΩ and a configurable wattage (default 0.25 W).
Each LED branch uses a disclosed fixed forward-drop model; GPIO load checks stop
runs exceeding a conservative 20 mA per-pin LED budget. This is a deliberate change
from the earlier digital-only model: overloaded repeated-part circuits must use
appropriate resistors or separate pins. It is not a full MCU port/board power audit.

Character LCDs (16×2 and 20×4), RGB LEDs, seven-segment digits, 9V batteries and
Mega examples are available. Code → Libraries includes pinned LiquidCrystal
1.0.7. The 9V battery remains ideal and connects to AVR VIN.

ESP32, STM32 and Pico have specifications and supply-domain checks, but remain
**layout-only**: their compiler and CPU/peripheral engines are not implemented.
No Wi-Fi, general SPICE solver or complete physical equivalence is claimed.

Details and evidence: [electrical model acceptance](docs/ELECTRICAL_MODELS_ACCEPTANCE.md).
Run `npm run test:electrical-models` for Chrome/Edge acceptance.

### Circuit wiring and guided tour

Example circuits use automatic right-angle wire routes with separate lanes around
component bodies. Routes update when a part moves; Fit includes the wire paths.
Supply, ground and signal colours identify the connections. Custom bend points
are joined with right-angle turns; electrical endpoints stay the same.

For a blank circuit or fresh board, select **Start wiring tour** in the workspace
tip. You can reopen it with **Wiring tour** beside the bottom simulation controls
or through Help. The five steps explain adding parts, selecting the first pin,
placing bends, completing a connection and checking colours and crossings.
The tour advances as you add parts, select pins and finish your wire; Previous
and Next let you review the instructions. Close it at any time to keep working.

Run `npm run test:wiring-tour` for the browser walkthrough and
`node scripts/capture-example-previews.mjs` to regenerate landing previews from
the running application after changing an example circuit.

### Download a wiring diagram and connection guide

Click **Download wiring** beside Export project, or choose **File > Download
wiring diagram + explanation**. The ZIP contains a full-circuit, high-resolution
`wiring-diagram.png` and a UTF-8 `wiring-explanation.txt` with component settings,
every actual pin connection, wire colours, movable test objects and run steps.
Export fits the whole circuit and restores your zoom, pan and selection afterward.
The text lists saved component settings; the image may include current live
readings. Export project separately when you also need the editable JSON/sketch.

Verify browser downloads with `npm run test:wiring-download`.

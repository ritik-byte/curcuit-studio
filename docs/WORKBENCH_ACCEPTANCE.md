# Canvas, component library and robotics acceptance

2026-10-02. This milestone follows the user's request for a Paint-style full-window
circuit canvas, professional menus, actual component photos and Wokwi-like catalog
breadth. Motors, robotics and control were the user's selected simulation priority.
The preceding analysis is in [COMPONENT_LIBRARY_REVIEW.md](COMPONENT_LIBRARY_REVIEW.md).

## Delivered behavior

- Full-window canvas with collapsible components, properties, code, serial,
  examples and diagnostics panels. File/Edit/View/Circuit/Simulation/Help menus
  expose working editor actions. Select, wire and pan tools, mouse-wheel zoom,
  fit, grid, snapping, full screen, PNG export and printing are available.
- Searchable, categorized catalog: 92 entries, including 77 insertable part types
  and 15 planned boards. Each card lists terminals and its simulation/layout/planned
  status. Planned boards cannot be inserted as runnable AVR boards.
- Twenty common parts have real, locally served reference photos. Remaining parts
  use clearly labeled diagrams. The canvas uses editable vector representations
  and functional terminal positions, not dimensionally exact PCB footprints.
- Real compiled Uno sketches drive servo angle, A4988/stepper position and relay
  state. Wired examples make each workflow reproducible. Existing Uno/Nano ADC,
  serial, PIR, switch, editing, persistence and compiler diagnostics are retained.
- Worker startup allows ten seconds for module loading; the running simulation
  retains its two-second heartbeat timeout. Editing and repeat Run requests are
  guarded during initialization.

## Execution limits

This is a bounded AVR functional simulator, not complete Wokwi hardware coverage
or a general electrical solver. Existing one-instance-per-part-type validation
still applies. ESP32 and most newly cataloged sensors/displays/logic devices are
layout-only; other board families remain planned. They require separate engines
or protocol models before execution support can be claimed.

Servo PWM input is fixed to D13 with verified 5 V and ground. Manual 500–2500 µs
pulses map to 0–180 degrees; 400–2600 µs is the accepted edge interval to tolerate
compiled digitalWrite overhead. Short invalid pulses are ignored. Servo.h and
arbitrary motor libraries are not characterized. Angle changes are idealized,
without inertia, torque, current, stall or travel-time models.

The A4988 profile uses D13 STEP and D12 DIR. It requires a bipolar stepper, 12 V
motor supply, 5 V logic supply, common ground, and RESET/SLEEP strapped high.
Static microstep straps support full, half, quarter, eighth and sixteenth steps.
Static ENABLE high disables motion. Invalid wiring or unsupported strap modes
reject Run. Rising STEP edges update signed position; the example demonstrates
20 full steps forward and 20 backward. Coil currents and mechanical loads are
not simulated. D12 remains rejected outside the verified stepper profile.

Relay input is active-high D13 with verified logic supply. Its visual contact
state follows GPIO and resets off. Load contacts must remain unwired: switched
loads and contact electrical behavior are outside this model.

Text annotations do not affect circuit execution. Breadboard artwork does not
establish electrically grouped holes. Hardware reference photos may show a
different manufacturer variant from the functional canvas diagram.

## Verification

- 91 TypeScript schema, adapter and integration tests; 20 actual-WASM tests.
- Strict TypeScript checking, Rust formatting/clippy, and zero npm audit findings.
- Go vet and race-enabled build-worker suite: 35 test/subtest pass results,
  including real isolated compilation of all three robotics fixtures.
- Chrome and Edge: full-width canvas, six menus, pan/zoom, PNG download, catalog
  search, real photo loading, servo/stepper/relay execution, pause/reset, compiler
  navigation, no page exceptions, and no horizontal document overflow at 390 px.
  Chrome additionally delays the simulation module by 2.5 seconds to verify the
  startup allowance. Small-screen overflow checks are not a full touch-device audit.
- Existing browser checks cover editing history, wire deletion, scratch project
  building, powered PIR, Nano compilation, layout-only ESP32 and sensor controls.
- Existing Chrome/Edge app, failure and hardware/IDE suites passed with the new
  dock layout: persistence, 100 reset/stop cycles per browser, zero leaked simulation
  Workers, ADC/serial, sensor controls, invalid wiring and compiler errors.

Evidence: [workbench-e2e.json](evidence/workbench-e2e.json),
[Chrome screenshot](evidence/workbench-chrome.png),
[Edge screenshot](evidence/workbench-edge.png),
[hardware-ide-e2e.json](evidence/hardware-ide-e2e.json),
[app-e2e.json](evidence/app-e2e.json), [app-failures.json](evidence/app-failures.json),
[phase4-e2e.json](evidence/phase4-e2e.json), and
[build-worker-tests.jsonl](evidence/build-worker-tests.jsonl).

## Asset provenance

`apps/web/photos.json` records source, author and license for every displayed photo;
`apps/web/assets/photo-credits.html` exposes those credits through Help. Images are
stored locally and retain their original licenses; the editor makes no external
image requests. Discovery/import helpers document the Commons acquisition process.
An unused earlier `photo-uno.jpg` is retained: [Arduino-Uno.jpg by Particitae,
CC0](https://commons.wikimedia.org/wiki/File:Arduino-Uno.jpg).

Reference coverage and functional descriptions were checked against
[Wokwi supported hardware](https://docs.wokwi.com/getting-started/supported-hardware),
[servo](https://docs.wokwi.com/parts/wokwi-servo),
[A4988](https://docs.wokwi.com/parts/wokwi-a4988),
[stepper](https://docs.wokwi.com/parts/wokwi-stepper-motor) and
[relay](https://docs.wokwi.com/parts/wokwi-relay-module). The local canvas artwork
and editor implementation are original; this milestone does not establish all
Wokwi simulation behavior or the original roadmap's general SPICE/hybrid phase.

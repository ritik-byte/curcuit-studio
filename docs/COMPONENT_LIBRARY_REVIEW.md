# Component library and robotics review

2026-10-01. User requested Wokwi-like component coverage and prioritized motors,
robotics and control when asked which group should receive execution support first.

Reference: [Wokwi supported hardware](https://docs.wokwi.com/getting-started/supported-hardware).
Its breadth includes multiple MCU architectures, sensors, display protocols, motor
drivers and logic devices. A searchable catalog alone does not establish emulation.
Circuit Studio currently executes a bounded Uno/Nano AVR profile.

Implementation: a central categorized component registry, searchable part picker,
pin inspection, original vector diagrams and explicit execution/layout/planned
states. Existing project files and prior work remain intact. Add servo pulse
decoding, A4988/stepper motion, relay state and a motor supply, verified using real
compiled sketches and deterministic reset/replay tests. Include wired examples.

Rust remains responsible for topology and actuator state. The AVR adapter records
instruction-boundary GPIO changes. D12 direction support is enabled only for a
verified stepper circuit, preserving rejection in other profiles. Pulse-based
examples avoid a new unpinned Arduino library dependency. Mechanical inertia,
load current, heat, motor torque and external protocol libraries remain outside
this model. Board families without an engine are visible as planned and cannot
masquerade as runnable AVR boards.

Sources for behavior: [servo](https://docs.wokwi.com/parts/wokwi-servo),
[A4988](https://docs.wokwi.com/parts/wokwi-a4988),
[stepper](https://docs.wokwi.com/parts/wokwi-stepper-motor),
[relay](https://docs.wokwi.com/parts/wokwi-relay-module).
These inform functional behavior; diagram assets and UI are implemented locally.

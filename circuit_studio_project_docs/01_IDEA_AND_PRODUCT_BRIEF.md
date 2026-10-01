# 01 — Idea & Product Brief

## Product idea
A browser-based engineering learning and prototyping environment where users can assemble circuits, write firmware, run simulations, observe signals, and iteratively debug designs without immediately requiring physical hardware.

The product combines:
- A visual circuit/breadboard editor.
- A component and board library with explicit model capabilities.
- An embedded code editor and firmware build pipeline.
- A simulation runtime for supported microcontrollers and digital components.
- Later: analog/mixed-signal simulation, 3D assembly, collaboration, and hardware-in-the-loop (HIL).

## Problem
Beginners and practitioners face friction moving between circuit diagrams, breadboard wiring, firmware tools, datasheets, and physical prototypes. A unified workflow can shorten the learn-build-observe-debug loop, provided the simulator is honest about what it models.

## Target users
1. Learners and educators: guided experiments and visual feedback.
2. Makers: quick firmware/circuit experiments.
3. Embedded engineers: reproducible tests for supported targets.
4. Instructors/content authors: shareable projects and exercises.

Initial persona focus: learners and makers. Do not optimize v1 for safety-critical or production certification use.

## Core value proposition
“Build a supported circuit, write firmware, and see deterministic simulation feedback in one browser workspace.”

## Product principles
- Truthful fidelity: clearly label modeled, approximated, unsupported, and unmodeled behavior.
- Determinism: same project + firmware + engine version + seed/config should reproduce the same result within documented tolerances.
- Testability: simulator behavior is verified independently of UI rendering.
- Open standards: versioned project format and documented component model API.
- Safe execution: user code is untrusted.
- Progressive capability: add models only when they can be validated.
- Accessibility and learning: explain errors; do not hide complexity behind misleading “real hardware” claims.

## MVP non-goals
- Universal support for every MCU, sensor, motor, or shield.
- Bit-perfect physical equivalence to real circuits.
- Full PCB CAD or manufacturing output.
- General-purpose cloud IDE.
- Arbitrary native code execution on the API server.
- AI-generated answers as a substitute for simulation.
- Multi-user live collaboration until single-user correctness is established.

## Success measures (initial hypotheses)
- A first-time user can build and run the supported LED example without assistance.
- The same test project produces repeatable event traces.
- Supported example projects pass reference tests in CI.
- Simulation failures are explainable and recoverable.
- POC performance targets are measured on a declared reference device, not assumed.

## Product boundary
The product owns the editor, project schema, model metadata, orchestration, deterministic event protocol, user experience, and validation suite. It should reuse proven compilers, emulators, and circuit solvers rather than casually reimplementing them.

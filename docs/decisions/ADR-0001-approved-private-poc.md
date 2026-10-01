# ADR-0001: Private Uno digital feasibility and POC

Status: accepted by the user's “Approved” response to PROJECT_ANALYSIS.md.
Date: 2026-09-30.

The approval covers B1–B6: private local project storage; uno-digital-poc-v1;
avr8js 0.21.1 with a Rust WASM core and Go control plane; Chrome/Edge desktop
evaluation; isolated Linux firmware builds; private evaluation licensing.
P1 begins only after P0 passes. Public deployment and later phases are excluded.

Canonical time is MCU cycles at 16 MHz, encoded as decimal strings across JSON.
Pins in the initial circuit are D13/PB5, D2/PD2 and GND. Components are one LED,
one fixed 220-ohm series resistor and one momentary button. Resistor behavior is
topology validation, not electrical current calculation.

Go owns product authorization/build jobs. Rust owns simulation policy.
A trusted TypeScript adapter owns avr8js objects, not a second simulator core.
No analog solver, custom emulator, cloud accounts or untrusted model scripts.

Initial host inspection: Windows 11 Pro 10.0.26200 x64, Intel i5-8350U,
8 logical processors, 17,010,659,328 bytes physical memory; Node 24.18.0,
npm 11.16.0, Git 2.55.0.windows.2. Rust, Go, Docker and installed WSL absent.
The user subsequently selected local WSL2 for the Linux builder. A dedicated
CircuitStudioBuild distribution will host the isolation evaluation. No untrusted
compilation may fall back to a host process; WSL installation alone does not
prove per-job isolation.

First test harness: Node's built-in test runner and TypeScript native stripping.
Ajv validates the canonical JSON Schema rather than inventing a schema engine.
Tool dependency versions and package integrity are recorded in package-lock.json.
Original planning documents remain historical, unchanged inputs.

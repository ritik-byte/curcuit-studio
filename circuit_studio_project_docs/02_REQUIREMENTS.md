# 02 — Product & Engineering Requirements

Requirement IDs are stable references for tests, design reviews, and traceability. “P0” is required for the POC; “P1” follows after the POC.

## Functional requirements
| ID | Priority | Requirement | Acceptance evidence |
|---|---|---|---|
| FR-001 | P0 | User can create, open, edit, and save a project. | Project round-trip tests preserve schema-valid content. |
| FR-002 | P0 | User can place supported components and connect pins on a 2D canvas. | Interaction tests and graph validation. |
| FR-003 | P0 | Project stores components, pin identities, wires, board, firmware reference, and version. | Versioned schema tests and migration test. |
| FR-004 | P0 | User can edit firmware in an embedded editor. | Editor integration test; source persists. |
| FR-005 | P0 | Build pipeline reports compiler output and exit status. | Fixture firmware compiles/fails with expected diagnostics. |
| FR-006 | P0 | Simulator runs one explicitly supported MCU profile. | Golden firmware tests on documented target. |
| FR-007 | P0 | GPIO changes become timestamped simulation events. | Event trace assertions. |
| FR-008 | P0 | Visual components update from simulation state, not UI guesses. | State-to-render integration test. |
| FR-009 | P0 | User can start, pause, stop, and reset a simulation. | State-machine tests. |
| FR-010 | P0 | Unsupported components/peripherals are clearly reported. | Negative tests; no silent success. |
| FR-011 | P1 | Project can be shared by an explicit export/import format. | Export/import compatibility tests. |
| FR-012 | P1 | Analog circuit simulation through an approved SPICE adapter. | Solver fixture and tolerance tests. |
| FR-013 | P1 | Serial monitor displays simulated UART output. | Protocol and UI tests. |
| FR-014 | P1 | User can inspect pin/signal traces. | Trace capture and chart tests. |
| FR-015 | P2 | 3D assembly view for selected components. | Model mapping and rendering tests. |
| FR-016 | P2 | Collaboration and project permissions. | Authorization and concurrency tests. |

## Non-functional requirements
| ID | Requirement | Verification |
|---|---|---|
| NFR-001 | Simulation time is distinct from wall-clock time. | Scheduler tests; design review. |
| NFR-002 | Determinism is defined per engine/profile and tested with golden traces. | Repeated-run hash/tolerance tests. |
| NFR-003 | Untrusted builds/simulations run with resource limits and isolation. | Sandbox integration and escape testing. |
| NFR-004 | API and project schema are versioned. | Contract tests and migration fixtures. |
| NFR-005 | No single engine failure crashes the API control plane. | Fault-injection tests. |
| NFR-006 | User-facing errors are actionable and do not leak secrets or host paths. | Error contract tests. |
| NFR-007 | Observability correlates project, build, and simulation using opaque IDs. | Trace/log inspection. |
| NFR-008 | Dependencies have recorded versions, licenses, and provenance. | SBOM and license review in CI/release. |
| NFR-009 | UI remains usable on the agreed supported browser/device matrix. | Browser test matrix. |
| NFR-010 | Data retention, deletion, backups, and privacy are documented before public beta. | Operational review. |

## POC acceptance criteria
- One browser project contains an Arduino Uno/ATmega328P-class target, LED, resistor, button, and wires.
- Firmware build is reproducible from a pinned toolchain.
- The simulator emits timestamped GPIO events and the visual LED follows those events.
- Button interaction affects firmware-visible input according to the documented model.
- Start/stop/reset and invalid wiring behavior are tested.
- At least one golden trace is stable across repeated runs in the supported environment.
- Resource limits and isolation are demonstrated.
- Unsupported behavior is surfaced explicitly.
- POC report records measured performance, known limitations, and go/no-go recommendation.

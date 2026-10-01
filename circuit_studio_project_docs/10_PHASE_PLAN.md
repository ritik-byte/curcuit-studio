# 10 — Phases, Milestones & POC Plan

## Phase 0 — Feasibility and decisions
Deliver: supported target definition, engine spike, license matrix, threat model, project schema draft, measurable performance baseline.
Exit: engineering can demonstrate a minimal firmware-to-GPIO event path and document unsupported behavior.

## Phase 1 — Vertical-slice POC
Scope: one board profile, LED + resistor + button, 2D canvas, firmware editor, pinned build toolchain, simulator, event stream, visual update, start/stop/reset.
Exit: all POC acceptance criteria in `02_REQUIREMENTS.md` and tests in `07_TDD_AND_QUALITY_STRATEGY.md` pass.

## Phase 2 — Reliable editor and project format
Add: robust wiring, undo/redo, selection, snapping, validation, autosave policy, import/export, schema migration.
Exit: round-trip, migration, accessibility and browser tests pass.

## Phase 3 — Component and firmware expansion
Add only validated targets/components; component SDK, serial monitor, debugging/trace UX.
Exit: each model has documented fidelity, tests and ownership.

## Phase 4 — Analog and hybrid simulation
Integrate SPICE through adapter; define synchronization, timestep, convergence, event coupling and tolerance model.
Exit: reference circuits pass documented numeric tolerances; failures are surfaced.

## Phase 5 — 3D, collaboration, education
Evaluate 3D assembly, lessons, sharing and collaboration after core reliability.
Exit: permission, concurrency, accessibility and performance gates pass.

## Phase 6 — HIL and professional workflows
Local bridge, hardware adapters, calibration and safety controls. Never imply simulated behavior guarantees hardware safety.
Exit: hardware compatibility matrix, security review, field tests and support model.

## POC task breakdown (suggested order)
1. Lock target and engine choice with a spike.
2. Define project schema and fixture.
3. Write schema/graph tests.
4. Implement minimal editor canvas and wire graph.
5. Add firmware editor and build contract.
6. Add simulator adapter and deterministic event protocol.
7. Add scheduler tests and golden firmware fixture.
8. Connect visual state to simulation events.
9. Add sandbox limits and cancellation.
10. Run end-to-end, browser, performance and security tests.
11. Write POC findings and go/no-go memo.

## Estimation policy
Do not provide confident calendar estimates until target, fidelity, team size, and build-vs-reuse feasibility are validated. Estimate by milestone and uncertainty range after the Phase 0 spike.

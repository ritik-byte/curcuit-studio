# 13 — Decision Log & Glossary

## Decision log
Create one file per material decision: `docs/decisions/ADR-0001-title.md`. Use the template in `04_TECH_STACK_AND_ADR.md`. Decisions include target MCU, engine, build location, event transport, persistence, isolation, project format, license, and analog coupling.

## Glossary
- **Control plane:** product APIs, identity, persistence, job lifecycle and policy.
- **Simulation plane:** execution of a particular circuit/firmware run.
- **Simulation time:** virtual time inside a run; distinct from real elapsed time.
- **Event:** timestamped state change or observation emitted by simulation.
- **Adapter:** boundary translating product-level contracts to an upstream engine.
- **Model fidelity:** documented degree to which simulated behavior represents a real component.
- **Golden trace:** approved expected event sequence/output for a fixed fixture.
- **HIL:** hardware-in-the-loop; simulation interacts with physical hardware.
- **WASM:** WebAssembly, a portable compilation target/runtime; not a UI framework.
- **POC:** proof of concept, designed to resolve key feasibility risks, not a production release.
- **SBOM:** software bill of materials.
- **ADR:** architecture decision record.

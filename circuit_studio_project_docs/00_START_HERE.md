# Project Documentation Pack — Browser-Based Electronics & Embedded Simulator
**Working name:** CircuitLab Studio (placeholder; validate naming/trademark before public use)  
**Status:** Pre-development baseline — for review, not implementation authorization  
**Document owner:** Product/Engineering  
**Decision posture:** Build a narrow, testable vertical slice first. Do not attempt full Tinkercad parity in v1.

## How to use this pack
1. Read `01_IDEA_AND_PRODUCT_BRIEF.md` and `02_REQUIREMENTS.md`.
2. Review `03_ASSUMPTIONS_AND_OPEN_QUESTIONS.md`; resolve blockers before committing scope.
3. Review architecture and system design (`05` and `06`) with engineering.
4. Approve the POC exit criteria in `10_PHASE_PLAN.md`.
5. Create the repository using `08_REPOSITORY_STRUCTURE.md`.
6. Give the complete folder to Codex/Antigravity using `14_MASTER_AGENT_PROMPT.md`.
7. The agent must first produce an analysis/plan and wait for approval. It must not start implementation merely because the documents were uploaded.

## Document index
- `01_IDEA_AND_PRODUCT_BRIEF.md` — product idea, audience, value proposition, boundaries.
- `02_REQUIREMENTS.md` — functional and non-functional requirements with IDs.
- `03_ASSUMPTIONS_AND_OPEN_QUESTIONS.md` — decisions to validate.
- `04_TECH_STACK_AND_ADR.md` — selected stack and architecture decisions.
- `05_ARCHITECTURE.md` — system context, containers, boundaries and flows.
- `06_SYSTEM_DESIGN.md` — simulation, APIs, data, security and reliability design.
- `07_TDD_AND_QUALITY_STRATEGY.md` — test-first workflow and quality gates.
- `08_REPOSITORY_STRUCTURE.md` — proposed monorepo layout and module ownership.
- `09_REUSABLE_COMPONENTS_AND_OPEN_SOURCE.md` — reuse strategy, candidates and license controls.
- `10_PHASE_PLAN.md` — milestones, POC and acceptance gates.
- `11_RISKS_AND_THREAT_MODEL.md` — technical/product/security risks.
- `12_OPERATIONS_AND_OBSERVABILITY.md` — deploy, operate, monitor, recover.
- `13_DECISION_LOG_AND_GLOSSARY.md` — ADR template and shared vocabulary.
- `14_MASTER_AGENT_PROMPT.md` — copy/paste prompt for Codex/Antigravity.
- `15_AGENT_EXECUTION_CHECKLIST.md` — required agent workflow and stop conditions.
- `16_REFERENCE_REGISTER.md` — upstream projects and research links.
- `17_DEFINITION_OF_READY_AND_DONE.md` — project and feature readiness gates.

## Baseline recommendation
SolidJS + TypeScript UI; Go application/API service; Rust simulation core and deterministic scheduler; integrate established C/C++ engines through narrow adapters where justified; use WebAssembly/Web Workers for eligible client-side workloads. First prove Arduino Uno-class digital simulation with an LED/button circuit. Add analog SPICE only after the digital loop is deterministic and tested.

## Important
This is a planning baseline. It does not establish that every listed engine supports every MCU, peripheral, license, browser, or fidelity target. Verify upstream status, supported devices, licenses, and security posture before adopting dependencies.

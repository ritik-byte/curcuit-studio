# 07 — Test-Driven Development & Quality Strategy

## Non-negotiable workflow
For each feature:
1. State behavior and acceptance criteria.
2. Add/adjust failing test first (Red).
3. Implement the smallest correct change (Green).
4. Refactor while tests remain green.
5. Run focused tests, then impacted suite.
6. Update docs, schemas, examples and traceability.
7. Review security, performance, accessibility and failure modes.
8. Do not mark complete until CI and required checks pass.

## Test pyramid
- Unit: schema validators, graph rules, scheduler ordering, state transitions, adapters.
- Property-based: graph invariants, event ordering, serialization round trips.
- Contract: Go API ↔ Rust service; client ↔ API; adapter ↔ engine.
- Integration: project save/load, build fixture, simulation event pipeline.
- Golden: known firmware/circuit produces expected trace.
- End-to-end: create project → wire → edit → build → simulate → observe → reset.
- Security: sandbox restrictions, path traversal, oversized input, resource exhaustion, tenant isolation.
- Performance: editor responsiveness, event throughput, memory, startup latency; define budgets after baseline measurement.

## Required test cases for POC
- Valid and invalid project schema.
- Duplicate component IDs and dangling wire endpoints rejected.
- Stable serialization round-trip.
- Event ordering for same and different timestamps.
- GPIO state change emits correct event.
- Button input reaches expected firmware pin.
- LED state follows GPIO output and resistor/circuit rule.
- Reset produces clean initial state.
- Repeated run yields stable digital trace.
- Compiler error surfaced without leaking host paths.
- Timeout and cancellation terminate worker.
- Worker cannot access network or host filesystem beyond allowed scratch.
- Unauthorized user cannot read or run another user's project.
- Unsupported target/component returns explicit capability error.

## Golden test fixture policy
Every fixture includes: project JSON, firmware source, pinned target/toolchain, engine versions, expected trace, tolerances, and known limitations. Changes to golden output require an explanation and reviewer approval.

## CI quality gates
- Formatting, lint, typecheck.
- Unit and contract tests.
- Integration tests for supported engines.
- Build reproducibility check where feasible.
- Dependency/license/SBOM scan.
- Secret scan and static analysis.
- Container/image scan.
- API/schema compatibility checks.
- No merge with failing required checks.

## Definition of testable
A feature is not “tested” merely because it was manually clicked. Tests must assert observable behavior and failure cases. Manual exploratory testing complements automation; it does not replace it.

# 03 — Assumptions & Open Questions

## Current assumptions (must be confirmed)
- Browser-first product; desktop browser is the initial target.
- Initial users are learners/makers, not safety-critical engineering teams.
- First MCU target is an AVR/Arduino Uno-class profile.
- Initial circuit editor is 2D; 3D is later.
- Initial simulation runs locally in a Web Worker/WASM where practical; server workers handle builds or workloads that cannot safely run client-side.
- Go is the application/control-plane backend; Rust owns simulation orchestration/core.
- Existing engines are integrated behind adapters; no custom SPICE solver or MCU emulator in the first milestone.

## Decisions required before implementation
1. Product name, domain, target geography, age/privacy expectations.
2. Whether accounts/cloud save are in POC or deferred.
3. Exact supported board, MCU, clock, memory, bootloader, and peripheral profile.
4. Which compiler/toolchain and version are pinned.
5. Whether firmware compilation is browser-local or sandboxed server-side for POC.
6. Whether analog simulation is required for POC or explicitly phase 2.
7. Required browser/device matrix and minimum performance target.
8. Project export/import and compatibility policy.
9. Data retention, telemetry consent, deletion, and backup requirements.
10. License/commercial-use review for each dependency and asset.
11. Whether users can upload custom models or binaries (recommend defer).
12. Definition of fidelity and known limitations shown to users.

## Validation method
For each assumption: owner, evidence, decision date, decision, and impact. Do not turn an assumption into a requirement without product-owner approval.

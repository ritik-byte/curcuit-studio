# 04 — Technology Stack & Architecture Decision Records

## Selected baseline
| Layer | Choice | Responsibility |
|---|---|---|
| UI | SolidJS + TypeScript | Editor, workspace, state and accessible controls |
| 2D canvas | PixiJS | High-performance 2D circuit/breadboard rendering |
| 3D (later) | Three.js | Optional 3D component/assembly view |
| Code editor | Monaco Editor | Firmware editing |
| Terminal (later) | xterm.js | Serial/console presentation |
| Charts (later) | Apache ECharts | Signal plots |
| API/control plane | Go + HTTP (OpenAPI) | Auth, projects, catalog, jobs, orchestration |
| Simulation core | Rust | Deterministic scheduler, event model, adapters |
| Native integrations | C/C++ only where required | Existing solver/engine integration |
| Browser runtime | Web Workers + WebAssembly | Isolated eligible local computation |
| Persistence | PostgreSQL | Users, projects, metadata, job records |
| Cache/queue | Redis only when justified | Ephemeral coordination/queue/cache; not source of truth |
| Protocol | Versioned JSON at public boundary; Protobuf/gRPC internally if needed | Typed service/event contracts |
| Packaging | Docker for services; hardened sandbox/microVM evaluation for untrusted workloads | Isolation and reproducibility |
| CI | GitHub Actions (or equivalent) | lint, tests, builds, SBOM/license checks |

## Important category distinction
SolidJS is a UI framework. WebAssembly is a compilation/runtime format. They are complementary, not alternatives.

## ADR-001: Separate control plane from simulation
**Decision:** Go API/control plane and Rust simulation service/core.  
**Why:** Clear ownership and independent scaling/failure boundaries.  
**Trade-off:** More than one language and deployment artifact.  
**Guardrail:** Do not create a second full backend in Rust; keep Go authoritative for product APIs.

## ADR-002: Reuse engines
**Decision:** Integrate proven engines through adapters; do not write an MCU emulator or SPICE solver for the MVP.  
**Why:** Correctness and scope.  
**Trade-off:** Engine constraints and licensing.  
**Guardrail:** Pin versions, test supported profiles, review licenses, isolate engine-specific types.

## ADR-003: Local-first simulation where feasible
**Decision:** Run suitable workloads in Worker/WASM; use isolated server workers when necessary.  
**Why:** Responsiveness, privacy and reduced server cost.  
**Trade-off:** Browser memory/performance and cross-browser variation.  
**Guardrail:** Same versioned event contract and conformance tests across runtimes.

## ADR-004: Explicit capability profiles
**Decision:** Every board/component declares supported behavior and limitations.  
**Why:** Prevent false claims of hardware equivalence.  
**Trade-off:** Catalog growth requires model governance.

## ADR-005: Versioned project schema
**Decision:** Stable schema with migrations and compatibility policy.  
**Why:** Projects are user data and must outlive releases.

## ADR template
- ID/title:
- Status: proposed / accepted / superseded
- Context:
- Decision:
- Alternatives:
- Consequences:
- Security/licensing impact:
- Validation and revisit trigger:

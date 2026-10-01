# 05 — Architecture

## System context
```mermaid
flowchart LR
  U[User] --> W[SolidJS Web App]
  W --> API[Go API / Control Plane]
  W --> LOCAL[Worker + WASM Runtime]
  API --> DB[(PostgreSQL)]
  API --> Q[Job Queue / Dispatcher]
  Q --> SANDBOX[Isolated Build / Simulation Workers]
  SANDBOX --> SIM[Rust Simulation Core]
  SIM --> ADAPTER[Engine Adapters]
  ADAPTER --> AVR[MCU Engine]
  ADAPTER --> SPICE[SPICE Engine - later]
  LOCAL --> SIMLOCAL[WASM-compatible simulation modules]
  W <--> API
```

## Main boundaries
- **Web client:** editor and presentation; never authoritative for persisted project validation.
- **Project domain:** canonical versioned circuit/project schema.
- **Go control plane:** authentication, authorization, persistence, job lifecycle, quotas, catalog APIs.
- **Rust simulation domain:** time/event semantics, simulation lifecycle, engine adapter contract, trace production.
- **Engine adapters:** translate canonical events to/from upstream engine APIs; no engine-specific types leak into UI.
- **Sandbox:** runs untrusted build/simulation inputs under strict quotas and isolation.
- **Observability:** correlation IDs across API, build, simulation, and browser.

## Core data flow
1. User edits circuit; client updates local state and validates basic shape.
2. Save sends schema-versioned project snapshot; API validates and persists.
3. Run request references immutable project revision and firmware/toolchain profile.
4. Control plane authorizes, checks quota, creates job and dispatches it.
5. Build stage produces artifact + diagnostics; artifact is bound to job/revision.
6. Simulation runtime loads validated circuit + artifact + profile.
7. Scheduler advances simulation time and emits ordered events.
8. Client consumes events and updates visual state/trace.
9. Result, logs, and trace metadata are stored according to retention policy.

## Key design rules
- Immutable run input: project revision, firmware hash, engine versions, profile, configuration, random seed if relevant.
- Simulation events carry simulation-time timestamps, sequence numbers, and schema version.
- Rendering may drop/interpolate visual frames but must not alter simulation semantics.
- Backpressure is explicit; never allow unbounded event queues.
- Cancel/timeout is cooperative first, enforced by supervisor regardless.
- API owns authorization; workers receive short-lived scoped job capabilities.
- Do not let a worker access arbitrary network or user secrets.

## Deployment topology (initial)
- Static web app via CDN.
- Go API service.
- PostgreSQL.
- Optional Redis/queue only when asynchronous workload requires it.
- Separate worker pool for compilation/simulation.
- Rust simulation binary/service packaged independently.
- Metrics/logs/traces and artifact storage.

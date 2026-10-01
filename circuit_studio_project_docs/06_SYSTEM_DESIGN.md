# 06 — System Design

## 1. Canonical domain model
Minimum entities:
- `Project`: id, owner, title, schema_version, revision, created_at, updated_at.
- `Circuit`: board profile, components, wires, simulation settings.
- `ComponentInstance`: instance_id, component_type, model_version, position, rotation, properties.
- `Pin`: stable pin_id, electrical/digital capabilities, direction where applicable.
- `Wire`: wire_id, endpoint pin references, optional visual route.
- `Firmware`: source files, target profile, toolchain profile, content hash.
- `SimulationRun`: run_id, immutable input references, engine versions, status, timestamps, result.
- `SimulationEvent`: run_id, simulation_time_ns, sequence, event type, payload.
- `ComponentModel`: versioned metadata, pin schema, capabilities, model adapter, license/provenance.

## 2. Project schema principles
- Use stable IDs; never use array position as identity.
- Separate visual coordinates from electrical connectivity.
- Validate references, pin compatibility, duplicate IDs, graph constraints and model capability.
- Store explicit schema version; write migrations and fixtures.
- Preserve unknown optional fields where safe; reject unsupported major versions.
- Avoid arbitrary executable scripts in project files.

## 3. Simulation time and determinism
- Simulation time is an integer tick or nanosecond domain; wall-clock time is only for scheduling/timeout/UX.
- Define event ordering: `(simulation_time, phase_priority, sequence_number)`.
- Define same-timestamp conflict semantics for GPIO writes and input changes.
- Use deterministic scheduler; do not use unseeded randomness.
- Establish synchronization boundaries for MCU/digital/analog engines.
- Analog solver integration (later) needs explicit timestep negotiation, event interpolation, convergence/error handling, and tolerances.
- Golden traces should compare exact digital events and tolerance-based analog samples.
- Document which behaviors are not modeled: analog pin characteristics, timing jitter, metastability, noise, component tolerances, thermal effects, etc.

## 4. Simulation state machine
`CREATED -> VALIDATING -> BUILDING -> QUEUED -> STARTING -> RUNNING -> PAUSED -> RUNNING -> COMPLETED`
Terminal alternatives: `FAILED`, `CANCELLED`, `TIMED_OUT`.
- All transitions validated server-side.
- Idempotent start/cancel requests.
- Reset creates a clean run or a clearly specified reset generation.
- A terminal run cannot transition back to RUNNING.
- Preserve reason codes and safe user-facing diagnostics.

## 5. API outline (illustrative; finalize OpenAPI before implementation)
- `POST /v1/projects` create
- `GET /v1/projects/{id}` read
- `PUT /v1/projects/{id}` update with revision/ETag
- `POST /v1/projects/{id}/validate` validate
- `POST /v1/projects/{id}/runs` create immutable run
- `GET /v1/runs/{run_id}` status
- `POST /v1/runs/{run_id}:cancel` cancel
- `GET /v1/runs/{run_id}/events` event stream (SSE/WebSocket decision required)
- `GET /v1/catalog/components` list supported components
All endpoints require auth policy, request/response schemas, error model, rate limits, and contract tests. Do not treat this illustrative list as a frozen API.

## 6. Event envelope
```json
{
  "schema_version": 1,
  "run_id": "opaque-id",
  "simulation_time_ns": 1200000,
  "sequence": 42,
  "kind": "gpio",
  "payload": {
    "component_id": "mcu-1",
    "pin": "PB5",
    "level": 1
  }
}
```
Validate event schema; reject unknown mandatory semantics; preserve forward-compatible optional metadata.

## 7. Engine adapter contract
Each adapter declares:
- engine name/version/build hash;
- supported target profiles and features;
- input/output capabilities;
- deterministic guarantees and limitations;
- lifecycle methods: validate, create, step/run_until, inject_input, read_outputs, snapshot (if supported), stop;
- error mapping;
- resource budget and cancellation behavior.
Never claim snapshot/step support unless upstream engine actually provides it.

## 8. Firmware build
- Pin compiler, core package, board profile and dependencies.
- Build in isolated environment with no network by default.
- Treat source, archive, object, ELF/HEX and compiler output as untrusted.
- Enforce CPU, memory, process, disk, file-size and wall-clock quotas.
- Capture reproducible build metadata and artifact hash.
- Do not execute arbitrary build hooks in the API process.

## 9. Security and authorization
- Tenant/project authorization on every read/write/run.
- Worker receives least-privilege, short-lived capability.
- No host mounts, privileged containers, Docker socket, or unrestricted network in worker.
- Apply syscall, filesystem, process, CPU, memory and time restrictions; evaluate microVM or stronger isolation for hostile workloads.
- Validate uploads and cap decompression/size.
- Redact secrets and host paths from errors/logs.
- Define abuse controls, rate limits, retention and deletion.

## 10. Data and persistence
PostgreSQL stores identity, metadata, project revisions and job state. Large artifacts/traces should use object storage when needed, with checksums and lifecycle policy. Redis is optional and disposable. Database migrations must be reversible where practical and tested against production-like data.

## 11. Failure handling
- Worker crash: mark run failed with stable reason; allow safe retry only if inputs are immutable and operation is idempotent.
- Client disconnect: simulation policy explicit (continue, pause, or cancel); do not infer.
- Queue unavailable: reject/defer with retryable error.
- Engine timeout: terminate supervisor-side, record resource use.
- Invalid circuit: fail before expensive engine startup.

# 11 — Risks & Threat Model

## Assets
User projects/source, compiled firmware, account/session data, simulation artifacts, infrastructure credentials, engine integrity, service availability.

## Trust boundaries
Browser ↔ API; API ↔ worker; worker ↔ engine; user-uploaded content ↔ host; tenant ↔ tenant; third-party dependency ↔ product.

## Threat scenarios and controls
| Threat | Control / validation |
|---|---|
| Malicious firmware/build scripts | No arbitrary hooks where avoidable; isolated worker; no network; quotas; supervisor kill |
| Sandbox escape | Hardened isolation, no privileged containers/socket/host mounts, patch cadence, adversarial testing; evaluate microVM |
| Cross-tenant project access | Server-side authorization on every operation; negative integration tests |
| Resource exhaustion | CPU/memory/time/disk/process/output caps; queue quotas; rate limits |
| Malformed project or archive | Strict schema, size/depth limits, safe parser, decompression limits |
| Dependency compromise | Lockfiles, provenance, SBOM, scanning, pinned versions, update review |
| License non-compliance | SPDX inventory, notices, source/offer obligations review, legal sign-off |
| Nondeterministic results | Controlled time, seed, versions, golden traces, documented tolerances |
| Misleading fidelity claims | Capability labels, limitations, no “hardware identical” promise |
| Data loss | Backups, restore drills, revisioning, retention and deletion policy |
| Event flood / slow client | Bounded queues, backpressure, aggregation/downsampling |
| Secret leakage in logs | Structured redaction, no source dumps by default, safe errors |

## Reliability principles
- Fail closed for invalid inputs and unsupported capabilities.
- Keep control plane available when workers fail.
- Make jobs cancellable and bounded.
- Separate durable state from ephemeral queues.
- Use idempotency keys for job creation where appropriate.
- Test backup restoration, not just backup creation.

## Release blockers
Any unresolved critical sandbox, tenant isolation, data loss, license, or fidelity issue blocks public release.

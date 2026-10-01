# 12 — Operations & Observability

## Environments
- Local: reproducible dev containers/toolchain versions.
- CI: isolated test workers and fixture projects.
- Staging: production-like topology and quotas.
- Production: separate control plane and worker pool; secrets managed outside source.

## Required telemetry
Metrics:
- API latency/error rate, queue depth, job wait time;
- build/simulation duration, success/failure/cancel/timeout;
- CPU/memory per worker, event rate, trace size;
- database pool/latency, worker saturation;
- client reconnects and event lag.

Logs:
- Structured, correlated by request_id, project_revision_id, run_id.
- Avoid firmware/source content, tokens, personal data and host paths unless explicitly required and protected.
- Stable error codes; user-facing message separated from operator diagnostics.

Tracing:
- API request → job creation → queue → build → simulation → event delivery.
- Propagate trace context without trusting user-provided IDs.

## Runbooks required before beta
- Worker stuck/timeout.
- Queue backlog.
- Database restore.
- Failed deployment/rollback.
- Dependency security incident.
- Data deletion request.
- Simulation regression after engine upgrade.
- License/security vulnerability response.

## Release and rollback
- Immutable versioned artifacts.
- Database migration compatibility plan.
- Canary or staged rollout for engine changes.
- Pin engine versions per run.
- Keep ability to reproduce prior runs from stored metadata where retention permits.

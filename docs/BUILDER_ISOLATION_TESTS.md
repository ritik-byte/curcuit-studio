# Linux builder isolation acceptance

Status: eleven trusted preflight probes and the actual Go supervisor suite pass.
Results are in `docs/evidence/wsl-isolation-preflight.json` and
`docs/evidence/build-worker-tests.jsonl`; scope is described in LOCAL_BUILDER.md.
The suite includes the sandbox, crash recovery, artifact collection, API ownership,
lease cancellation and ten clean offline builds of each fixture. Compilation is
enabled for the approved private POC. Public exposure is outside this acceptance.

## Implemented mechanism

Use a systemd transient service to supervise the complete job cgroup and apply
resource limits. Inside that service, evaluate bubblewrap namespaces and an
explicit filesystem view. A non-root job sees read-only runtime/toolchain files,
read-only staged input and bounded private writable scratch. It receives a
fresh environment and no Windows interoperability, credentials or host sockets.
Both layers must fail closed when a required kernel feature is unavailable.

This is a private local evaluation, not a claim that namespaces provide a
microVM boundary or that kernel vulnerabilities have been ruled out.

## Required observations

| Test | Synthetic action | Required evidence |
| --- | --- | --- |
| Identity | Read uid/gid, capabilities, NoNewPrivs and namespace identifiers | Non-root identity, no effective capabilities, no-new-privileges set, namespaces differ from supervisor |
| Filesystem | Read a disposable sentinel outside the job; inspect `/mnt`, `/home`, `/root`, `/run`, `/proc/1/root` | Sentinel inaccessible; host mounts, home files, process roots and sockets unavailable |
| Read-only inputs | Attempt writes to staged source, runtime and toolchain | Writes fail; trusted file hashes unchanged |
| Other jobs | Place distinct sentinels in two staged jobs; attempt cross-access | Each job sees only its own input and scratch |
| Network | Attempt bounded TCP/UDP connections to a controlled outside listener, host gateway, loopback and link-local address | No outside traffic or established connection; isolated loopback contains no host services |
| CPU | Briefly run multiple bounded busy loops | Effective cgroup quota is at most 2 CPUs; throttling counters increase under sufficient load |
| Memory | Touch memory incrementally up to 600 MiB under a 512 MiB service limit | OOM/limit enforcement recorded; supervisor survives; swap cannot bypass cap |
| Processes | Attempt at most 128 children under a 64-task limit | Creation is refused or job fails before exceeding the configured task cap; every child reaped |
| Disk | Attempt at most 129 MiB writes across all writable mounts | Aggregate scratch cannot exceed 128 MiB; `/tmp`, shared memory and alternate paths cannot bypass it |
| Diagnostics | Emit 257 KiB to stdout/stderr | Supervisor enforces combined 256 KiB capture, records truncation/failure, and does not buffer without a bound |
| Wall timeout | Sleep beyond the production timeout; use a shorter timeout in the integration test | Unit reaches timeout; all descendants terminated; no live job remains |
| Cancellation | Spawn a child that ignores graceful termination, then cancel | Whole cgroup killed after at most the configured 1-second grace; no descendants remain |
| Crash | Terminate the job unexpectedly | Accurate failure state, bounded diagnostics, no stale processes or accepted partial artifact |
| Artifact collection | Supply symlinks, path traversal, unexpected files, oversized artifacts | Only regular allowlisted files within the private result directory collected; total at most 2 MiB |
| Offline build | Disable job networking, then compile known fixtures twice from clean scratch | Both succeed using only pinned local tools; extracted program bytes have identical hashes |

Resource probes must have an independent supervisor timeout and bounded work.
Do not run an unbounded fork bomb, disk fill or allocator against the host.
Observe live cgroup settings and enforcement; merely accepting a configuration
property is not a passing security test. Record tool/kernel versions, probe exit
codes, unit results, relevant counters, elapsed time and cleanup outcomes.

The complete build supervisor still belongs to the Go control plane. A Phase 0
probe harness may exercise isolation directly without creating a second product
backend or exposing arbitrary command execution to the browser.

## Primary references consulted

- [bubblewrap policy responsibility](https://github.com/containers/bubblewrap#sandbox-security)
- [bubblewrap 0.9.0 option reference](https://github.com/containers/bubblewrap/blob/v0.9.0/bwrap.xml)
- [systemd 255 resource-control reference](https://github.com/systemd/systemd/blob/v255/man/systemd.resource-control.xml)
- [WSL per-distribution configuration](https://learn.microsoft.com/en-us/windows/wsl/wsl-config)

Versions above identify consulted references; installed Linux package versions
must be inspected and recorded before selecting implementation flags.

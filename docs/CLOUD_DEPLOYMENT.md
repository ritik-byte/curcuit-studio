# ByteLab cloud deployment guide

Status: deployment assessment and runbook, not a completed cloud deployment.
The current application is tested on local WSL2. It needs the adaptations below
before the full application can be published on a domain. No cloud server was
created, purchased, or modified while preparing this guide.

## Where each part runs

| Part | Runs on | Deployment artifact |
| --- | --- | --- |
| Landing page, canvas, Monaco editor | User's browser | `.tools/web/` static files |
| AVR emulation, DC solver and Rust policy core | Browser Web Worker / WebAssembly | `simulation.js`, `core.wasm` |
| Arduino compilation API and queue | Linux server | Go `studio` binary |
| Arduino CLI, AVR GCC, board cores, pinned libraries | Isolated Linux compile jobs | `/opt/circuitstudio/toolchain/` |
| Saved projects | Browser storage today | Export/import JSON; no cloud database yet |

No server GPU is needed. A server upgrade does not accelerate browser simulation.
The browser needs JavaScript, WebAssembly, Web Workers and WebGL. Use HTTPS and
serve worker/WASM files from the same origin with correct MIME types and the
application's existing CSP. Start with one domain for both static files and `/api/`.

## Suggested first server

These are engineering starting estimates for a small private beta, not measured
user-capacity guarantees:

| Requirement | Suggested configuration |
| --- | --- |
| Machine | Full Linux VM/VPS, x86-64/amd64 |
| OS | Ubuntu 24.04 LTS, patched and validated against the sandbox tests |
| CPU | 4 vCPU |
| RAM | 8 GB |
| Storage | 60–80 GB SSD; monitor compiler archives, releases and logs |
| GPU | None |
| Kernel/service features | systemd, cgroups v2, namespaces, tmpfs mounts, bubblewrap |
| Access | SSH administration and privileges to configure the job supervisor |
| Networking | Domain, public IP, HTTPS; admin access restricted to trusted sources |

For a limited private test, 2 vCPU / 4 GB RAM / 40 GB SSD may suffice, but builds
will have less headroom. Prefer the architecture already used by the pinned
Linux toolchain: amd64. ARM servers require different toolchain artifacts and
validation.

The current worker uses one active compile at a time. Each job has a 2-CPU quota,
512 MiB memory cap, no swap, 64-task limit, 128 MiB tmpfs scratch, and 60-second
timeout. The API allows at most three active/queued builds combined and 32
unexpired session tokens. These are prototype limits, not a promise of support
for 32 simultaneous students. More cores alone do not increase build concurrency.

## Completed cloud foundation and remaining blockers

1. **Implemented:** `BYTELAB_PUBLIC_ORIGIN` configures the accepted Host and Origin.
   Unset/empty preserves `http://127.0.0.1:8787`. For staging, use a single HTTPS
   origin such as `https://lab.example.com`. Invalid values stop startup. Credentials,
   wildcard/multiple hosts, queries and paths are rejected; a trailing `/` and
   default ports are normalized. HTTP is only accepted for loopback development.
   The listener still binds `127.0.0.1:8787`; forwarded headers cannot override the
   configured host. `GET /healthz` reports API process liveness with no secret or
   compiler details. It is not a sandbox-readiness or compilation test.
2. `scripts/start-studio.ps1` and provisioning wrappers depend on Windows/WSL.
   Python installers also assert `WSL_DISTRO_NAME == CircuitStudioBuild`.
   Implement a native Linux install mode with architecture, privilege, systemd,
   cgroup and sandbox checks. Do not spoof WSL environment variables to bypass checks.
3. The HTTP process currently invokes the root job supervisor directly. The
   worker checks for root to create tmpfs mounts and transient systemd units,
   while the compiler runs as an unprivileged dynamic user. For public hosting,
   separate the unprivileged web/API process from a narrowly scoped privileged
   supervisor, or adopt and validate an equivalent isolated worker design.
4. Session tokens are job ownership tokens, not user login. Add access control
   for private staging; add authentication or an intentional anonymous-access
   policy with quotas/rate limits and abuse controls before opening compilation
   to the public.
5. Queue/session/firmware state is in memory. Restart loses it. Multiple replicas
   need a shared job/session design or a deliberate routing strategy; duplicating
   the service behind a load balancer is not sufficient.

A static host can serve the frontend and code-free simulations, but static
hosting alone does not provide the Arduino build service. Ordinary shared hosting
and typical serverless functions cannot run this worker unchanged: it depends on
host mounts, systemd and Linux sandbox primitives. A generic Dockerfile also does
not remove those dependencies; avoid treating `--privileged` as a production
isolation solution.

## Deployment sequence

### 1. Prepare the server and domain

Create the Linux VM, configure SSH keys, apply OS updates, and restrict SSH access.
Allow 80/443 for the HTTPS gateway. Keep the app on `127.0.0.1:8787`; do not open
8787 to the internet. Point a subdomain such as `lab.example.com` to the server.

Install systemd/bubblewrap and provisioning prerequisites such as Python 3,
curl, CA certificates and archive utilities from trusted sources. Verify cgroups,
namespace support and the exact bubblewrap options used by `worker.go` on this
host; availability inside a container is not guaranteed by its OS label.

### 2. Complete the cloud adaptations

Complete the remaining items above appropriate to private staging or public release.
Keep source/path validation, ownership checks, output limits, timeout/cancellation
and read-only toolchains intact. Provision pinned tools with the checksums in
`config/linux-tools.lock.json` and libraries in `config/arduino-libraries.lock.json`.
Review unavailable pins explicitly rather than silently downloading different versions.

The existing Python installers and `scripts/compile-arduino.sh` are the starting
point for a Linux installer. The current PowerShell commands are **not** a native
Linux deployment procedure.

### 3. Build a release

Use a trusted build machine/CI with the project's pinned Node/npm, Rust and Go
toolchains. Node and Rust are build-time requirements; they need not remain on
a server that only receives compiled release artifacts.

From the repository root, after installing the pinned toolchains and WASM target:

```bash
npm ci --ignore-scripts
rustup target add wasm32-unknown-unknown
cargo build --manifest-path engines/simulation-rust/Cargo.toml \
  --release --target wasm32-unknown-unknown --locked
npm run typecheck
npm test
npm run build:web
```

Build the trusted Go service on Linux/amd64 with the pinned Go version:

```bash
cd services/build-worker
go build -o studio ./cmd/studio
```

Run the Go integration/race tests on a dedicated Linux staging host after sandbox
and toolchain provisioning. These tests need the supervisor privileges; they
must not share an active production build-job directory.

### 4. Install the release

The current service expects these paths:

```text
/var/lib/circuitstudio/app/         built contents of .tools/web/
/var/lib/circuitstudio/studio       compiled Linux Go executable
/var/lib/circuitstudio/jobs/        supervisor-controlled job scratch
/opt/circuitstudio/toolchain/       pinned, read-only compiler/cores/libraries
```

Copy the **entire** web build, including editor Worker, simulation Worker, WASM,
fonts, logos and stylesheets. Do not upload only `index.html`. Use versioned
release staging and a controlled service restart/rollback. Keep secrets outside
the static directory and outside the compiler sandbox's visible mounts.

Install the validated API/supervisor services under systemd so they restart after
failure and reboot. The current local service runs as root; simply adding an
unprivileged `User=` to that unchanged binary will break compilation. Implement
the privilege separation first for a public installation.

### 5. Add HTTPS

With `BYTELAB_PUBLIC_ORIGIN=https://lab.example.com` supplied to the service and
the required access controls and worker isolation in place,
a Caddy configuration can look like this:

```caddyfile
lab.example.com {
    encode zstd gzip
    reverse_proxy 127.0.0.1:8787
}
```

This example needs the remaining deployment work; it is not a complete public
deployment by itself. Preserve the real Host/Origin. Configure the staging
access gate before exposing the compiler API. Caddy can provision certificates
when DNS and its certificate-validation requirements are satisfied.
See [Caddy HTTPS setup](https://caddyserver.com/docs/quick-starts/https) and
[reverse proxy documentation](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy).

### 6. Validate staging before opening access

- Home, supplied logo, responsive layout and demo animation load over HTTPS.
- A truly blank circuit and the battery/switch/motor example run without builds.
- Uno, Nano and Mega sketches compile; LCD libraries resolve offline.
- Repeated parts, canvas wiring, serial output and project export/import work.
- Invalid origin/host, cross-session artifact access and oversized inputs fail.
- Build cancellation, timeout, OOM/process limits and crash recovery clean up jobs.
- Compile jobs cannot reach host secrets, other jobs, the public network, or cloud
  instance-metadata endpoints.
- `/healthz` returns 200 on the configured Host, rejects a different Host, and does
  not create a compiler job. A successful health check alone is not release acceptance.
- Gateway and supervisor restart correctly, and rollback restores the last release.

Existing browser scripts target localhost and Windows browser paths. Make their
base URL and browser executable configurable before using them for cloud acceptance.
Re-run sandbox probes on the actual cloud kernel; WSL acceptance does not establish
isolation on a different host. Bubblewrap's documentation explains that its policy
depends on the caller's configuration: [upstream project](https://github.com/containers/bubblewrap).

### 7. Operate and scale

Monitor queue wait time, compilation duration, rejected requests, memory, CPU,
disk usage and sandbox cleanup failures. Rotate logs and avoid logging sketch
source or session tokens. Keep deployment backups and a tested rollback.

Scale according to measured **simultaneous builds**, not only visitors. Add a
worker pool and durable queue before claiming concurrent compilation. Add database
project storage and identity only when implementing account/cloud-save features;
PostgreSQL/Redis are not current runtime dependencies.

## Moving existing projects to the cloud address

Projects saved under `http://127.0.0.1:8787` will not automatically appear under
the new HTTPS domain. Export them from the local app and import them on the server
site. Deploying the application does not upload browser-stored projects.

Cloud hosting also does not add missing board engines: ESP32, Pico and STM32
remain layout-only until their compiler and execution adapters are implemented.

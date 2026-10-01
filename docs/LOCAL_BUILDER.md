# Local WSL2 builder

The user selected local WSL2 on 2026-09-30. Phase 0 passed and the private
Phase 1 app now uses this builder. See PHASE0_ACCEPTANCE.md and
PHASE1_ACCEPTANCE.md for the current acceptance results.

## Host installation

The Windows inbox `wsl --install` stub failed without installing anything.
The fallback was Microsoft's standalone WSL 3.0.1 x64 MSI:

- Source: https://github.com/microsoft/WSL/releases/tag/3.0.1
- File: `wsl.3.0.1.0.x64.msi`
- SHA256: `28b1a0d013640a2ac95898ea705fa186e5b4ff767a1c1b49257161bc106599c6`
- Authenticode: valid, Microsoft Corporation.
- Installer: `scripts/install-wsl-host.ps1`, elevated through normal Windows UAC.
- MSI flags: `/qn /norestart`; successful exit 0, no restart requested.
- Installed versions: WSL 3.0.1.0, Linux kernel package 6.18.40.1-1.

The MSI and detailed installer log live under ignored `.tools/wsl`. The small
installation result is retained in `docs/evidence/wsl-host-install.json`.
No existing distribution was present. No automatic Windows restart was issued.

## Dedicated distribution

The installed distribution is `CircuitStudioBuild`, Ubuntu 24.04.5 under WSL2.
It boots Linux 6.18.40.1-microsoft-standard-WSL2 successfully. Microsoft's
distribution manifest selected this image:

- Manifest: https://raw.githubusercontent.com/microsoft/WSL/master/distributions/DistributionInfo.json
- Image: https://releases.ubuntu.com/24.04.5/ubuntu-24.04.5-wsl-amd64.wsl
- SHA256: `bb415d824822c4b878125729af451a5d18fb13d1cf5cbed9a7393ad64ac6039e`

The online WSL installer made no visible progress and was stopped before a
distribution was registered. The direct image download passed checksum
verification and was installed successfully. On a fresh host, installation uses:

```powershell
.\scripts\install-wsl-builder.ps1
```

This script verifies the image hash and refuses to replace an existing
distribution with the same name. It does not automatically restart Windows.

## Configuration and preflight

`scripts/configure-wsl-builder.sh` configures only `CircuitStudioBuild`, saves
the original wsl.conf inside the distribution and pins bubblewrap
0.9.0-1ubuntu0.3 from Ubuntu's signed APT repository. Systemd is
255.4-1ubuntu8.17; Python is 3.12.3-0ubuntu2.1. The image's stale APT metadata
initially named bubblewrap 0.9.0-1ubuntu0.1; refreshing repository metadata
revealed the current security-update package before installation.

The installed package's copyright record is retained verbatim in
`docs/evidence/bubblewrap-copyright.txt` (main code: LGPL-2-or-later, with
file-specific entries). The installed `/usr/bin/bwrap` SHA256 is
`e318903862396f96de3df57264e0158682b952fd3fb53ac23d876413e7b30f71`.
This local package record is not a full Ubuntu/toolchain distribution audit.

To configure a newly installed dedicated distribution from PowerShell:

```powershell
$scriptText = (Get-Content -LiteralPath 'scripts\configure-wsl-builder.sh' -Raw).Replace("`r", '')
$scriptText | wsl.exe -d CircuitStudioBuild -u root --cd / --exec bash -s
if ($LASTEXITCODE -ne 0) { throw 'Builder configuration failed' }
wsl.exe --terminate CircuitStudioBuild
.\scripts\verify-wsl-builder.ps1
```

Windows automount and interoperability are configured off. `/mnt/c/Windows`
is absent and Windows PATH entries are not appended. WSL 3.0.1 nevertheless
retains its binfmt entry and a distro interop socket. Do not infer that the
interpreter has disappeared: job isolation also hides `/run` and denies INET,
INET6 and VSOCK socket creation. The controlled Windows executable probe
failed inside the job. The existing systemd-binfmt service failure is recorded
as a host limitation, not silently reported as a healthy systemd boot.

The verification script stages a Microsoft-signed local `cmd.exe` as a trusted
execution probe and runs `probe-linux-isolation.py`. Eleven probes passed:
host settings, identity/capabilities, filesystem, network sockets, Windows
execution, scratch quota, memory OOM, process limit, timeout, CPU throttling,
and cancellation. Exact observations and script hashes are in
`docs/evidence/wsl-isolation-preflight.json`.

Observed limits: 128 MiB scratch returned ENOSPC; a bounded 600 MiB allocation
was OOM-killed under the 512 MiB cap with swap disabled; process creation was
refused after 61 children under the 64-task cap; the 2-CPU quota throttled the
test workload. Cancellation left the job cgroup empty. No probe units remained.

An intentional `systemctl stop` can make `systemd-run` return 0. The product
supervisor must record cancellation independently and must never treat that
exit status alone as successful compilation.

## Actual supervisor acceptance

WSL provides the Linux environment, not the complete per-job security policy.
The trusted preflight establishes several primitives. The Go supervisor has now
passed the following acceptance against the actual build process:

- An unprivileged build identity, read-only compiler/core, private scratch, no
  Windows mounts, host secrets, privileged sockets, or other-job files.
- Denied networking, including host services and link-local metadata addresses.
- Enforced CPU, memory, process, scratch, output and wall-time budgets.
- Cancellation and timeout kill descendants and leave no active job processes.
- Clean offline builds of known fixtures produce identical program bytes.

Go tests cover bounded diagnostics/artifacts, source/path validation, denied host
and other-job access, all writable scratch aliases, cancellation, supervisor-crash
recovery, and the pinned compiler. Ten clean builds per fixture are reproducible.
The Python preflight remains a separate trusted probe harness. Product jobs are
owned by Go. These checks establish this private configuration, not exhaustive
kernel escape resistance.

Initial budgets remain those approved in the analysis: 2 CPUs, 512 MiB RAM,
64 processes, 128 MiB scratch, 60 seconds, 256 KiB diagnostics and 2 MiB collected
allowlisted artifacts. Limits are not disabled to make a build pass.

The original candidates are retained in `linux-toolchain-candidates.json`.
Installed archive hashes and 31 bundled license records are retained in
`docs/evidence/linux-toolchain-audit.json`. This is provenance for private use,
not legal clearance for distributing the app or compiler/core artifacts.

## Reproduce the toolchain and app

After installing/configuring the dedicated distro and running its preflight:

```powershell
.\scripts\provision-builder.ps1
.\scripts\verify-build-worker.ps1
npm.cmd start
```

`provision-builder.ps1` installs the checksum-pinned Go, CLI, AVR core/compiler and
five Arduino builtin archives. `config/linux-tools.lock.json` records all nine
archives. `config/arduino-package-index.json` freezes the required package metadata;
an empty library index prevents accidental discovery/download of other libraries.
The compile recipe runs offline with clean, bounded per-job scratch. Reprovisioning
checks existing support-tool bytes and refuses unexplained partial installations.

The Go race detector additionally needs host development tools. This machine has
Ubuntu `gcc=4:13.2.0-7ubuntu1` and `libc6-dev=2.39-0ubuntu8.9` installed from signed
APT repositories. Install these exact packages on a fresh matching Ubuntu image
before running race tests; if repositories no longer contain them, review a new
pin rather than silently changing the test environment. These tools compile the
trusted Go supervisor; AVR submissions still run only in sandboxed jobs.

The app service binds `127.0.0.1:8787`. `start-studio.ps1` keeps a hidden Windows
WSL client waiting for the service, because systemd services alone do not keep an
idle WSL distro alive. `stop-studio.ps1` stops only `circuitstudio-app.service`.
Startup recovers orphan jobs. Shutdown cancels active builds and releases their
scratch. Restart the app after Go changes; the start script does not silently
replace an already-running server. WSL service diagnostics are available with:

```powershell
wsl -d CircuitStudioBuild -u root --exec journalctl -u circuitstudio-app.service -n 30 --no-pager
```

Microsoft references:
[installation](https://learn.microsoft.com/en-us/windows/wsl/install),
[commands](https://learn.microsoft.com/en-us/windows/wsl/basic-commands),
[per-distribution configuration](https://learn.microsoft.com/en-us/windows/wsl/wsl-config).

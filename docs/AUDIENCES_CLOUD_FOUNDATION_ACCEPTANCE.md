# Audience workflows and cloud foundation acceptance

Date: 2026-10-06. Deployed to the existing local WSL2 application only.

## Delivered

- Responsive landing-page audience selector for students, educators, makers and
  engineers, with concrete experiment steps and a working example for each.
- Keyboard navigation, labeled tabs and panels, and mobile layouts. Existing
  branding and interactive motor preview are retained.
- Configurable `BYTELAB_PUBLIC_ORIGIN`, validated before server startup. Domain
  deployments require HTTPS; loopback HTTP remains available for local use.
  Host and Origin checks use configured values, not forwarded request headers.
- `GET /healthz` reports process liveness without creating a session or compiling.
  This endpoint does not certify compiler or sandbox readiness.
- Cloud architecture, sizing estimates, deployment steps and remaining work in
  [CLOUD_DEPLOYMENT.md](CLOUD_DEPLOYMENT.md), with example proxy/environment files.

## Verification

- TypeScript checking and production build passed.
- Go API tests passed with the race detector; `go vet ./api ./cmd/studio` passed.
  Coverage includes invalid configuration, foreign origins, wrong hosts, spoofed
  proxy headers, local compatibility, and health endpoint method handling.
- Chrome and Edge passed all four audience launchers, keyboard tabs, and widths
  320, 390, 768, 900 and 1440 pixels without horizontal overflow or page errors.
- Existing home acceptance passed in both browsers: code-free DC simulation,
  actual AVR compilation and execution, project resume/reload, browser history,
  worker cleanup, and preservation of work when saving fails.
- Deployed JavaScript and audience stylesheet hashes match the built artifacts.

Evidence: [audience results](evidence/bytelab-audiences-e2e.json),
[home regression results](evidence/bytelab-e2e.json),
[desktop screenshot](evidence/bytelab-audiences-chrome.png), and
[mobile screenshot](evidence/bytelab-audiences-mobile-chrome.png).

## Remaining scope

No cloud server was provisioned. Public deployment still needs native Linux
provisioning, public access controls/quotas, and separation of the HTTP service
from the privileged compiler supervisor. Server sizing is an estimate, not a
load-tested capacity guarantee. ESP32, Pico and STM32 remain layout-only boards.

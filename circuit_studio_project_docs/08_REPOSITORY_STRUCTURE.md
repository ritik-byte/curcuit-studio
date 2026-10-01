# 08 — Recommended Repository Structure

```text
circuit-studio/
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── SECURITY.md
├── CODE_OF_CONDUCT.md
├── Makefile
├── .github/
│   └── workflows/
├── docs/                         # copy this planning pack here
│   ├── product/
│   ├── architecture/
│   ├── engineering/
│   ├── operations/
│   └── decisions/                # ADR-xxxx.md
├── apps/
│   └── web/                      # SolidJS app
│       ├── src/
│       │   ├── app/
│       │   ├── routes/
│       │   ├── features/
│       │   │   ├── editor/
│       │   │   ├── circuit/
│       │   │   ├── components/
│       │   │   ├── firmware/
│       │   │   ├── simulation/
│       │   │   └── traces/
│       │   ├── shared/
│       │   └── workers/
│       └── tests/
├── packages/
│   ├── project-schema/
│   ├── component-sdk/
│   ├── simulation-protocol/
│   ├── ui/
│   └── test-fixtures/
├── services/
│   └── api-go/
│       ├── cmd/api/
│       ├── internal/
│       │   ├── auth/
│       │   ├── projects/
│       │   ├── catalog/
│       │   ├── builds/
│       │   ├── runs/
│       │   ├── jobs/
│       │   └── platform/
│       ├── migrations/
│       └── tests/
├── engines/
│   └── simulation-rust/
│       ├── crates/
│       │   ├── sim-core/
│       │   ├── scheduler/
│       │   ├── event-model/
│       │   ├── adapter-api/
│       │   ├── avr-adapter/
│       │   └── sim-worker/
│       └── tests/
├── integrations/
│   ├── avr8js/                   # pinned upstream or maintained adapter
│   ├── ngspice/                  # later; only after license/fidelity review
│   └── toolchains/
├── components/
│   ├── catalog/
│   ├── models/
│   └── assets/
├── infra/
│   ├── containers/
│   ├── local-dev/
│   ├── deployment/
│   └── observability/
├── scripts/
└── .editorconfig
```

## Structure rules
- Organize by domain/feature, not generic dumping grounds.
- Keep UI rendering separate from circuit semantics and simulation state.
- `packages/project-schema` is canonical; avoid duplicated schema definitions.
- Keep engine-specific code behind adapters.
- Avoid circular dependencies; define allowed dependency direction.
- Keep generated code clearly marked and reproducible.
- Do not vendor upstream repositories without a written reason, pinned commit, license inventory and update plan.
- Add only folders needed by the approved milestone; this is a target structure, not a mandate to create empty directories.

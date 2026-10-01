# 17 — Definition of Ready & Definition of Done

## Definition of Ready (feature)
- User problem and expected outcome are clear.
- Requirement ID and priority assigned.
- Acceptance criteria are observable and testable.
- Design/API/schema changes reviewed.
- Dependencies, licensing and security implications identified.
- Failure and unsupported cases defined.
- Test data/fixtures available.
- Scope fits a small implementation slice.

## Definition of Done (feature)
- Acceptance tests pass.
- Tests were authored before implementation where practical and evidence is recorded.
- Formatting, lint, typecheck and impacted suites pass.
- API/schema compatibility and migration tests pass when applicable.
- Security, privacy, accessibility and performance implications reviewed.
- Logs/errors are safe and actionable.
- Docs, examples, ADRs and traceability updated.
- Known limitations stated.
- No unapproved scope expansion.
- Reviewer can reproduce the result using documented commands.

## Definition of Done (release)
- All release-blocking requirements met.
- Security and license reviews signed off.
- SBOM and third-party notices generated.
- Backup/restore and rollback rehearsed.
- Monitoring and runbooks available.
- Supported target/fidelity matrix published.
- No unresolved critical/high-severity issue without explicit risk acceptance.

# 15 — Agent Execution Checklist

## Before analysis
- [ ] Confirm repository path and branch.
- [ ] Inspect status; preserve uncommitted work.
- [ ] Locate and read all docs.
- [ ] Inventory existing code, dependencies, tests and licenses.
- [ ] Identify conflicts between docs and repository.

## Before implementation
- [ ] User approved scope and blocking decisions.
- [ ] ADRs accepted.
- [ ] Requirements have acceptance tests.
- [ ] Toolchain and engine versions pinned.
- [ ] License/security review completed for chosen dependencies.
- [ ] Threat model and sandbox design accepted.
- [ ] CI commands and local developer workflow defined.

## Each implementation slice
- [ ] Define behavior and failure cases.
- [ ] Write failing tests first.
- [ ] Implement smallest change.
- [ ] Run targeted tests and record output.
- [ ] Run formatter, linter, typecheck and impacted suite.
- [ ] Update docs and traceability.
- [ ] Review performance, security, accessibility and errors.
- [ ] No unrelated refactor.

## Before declaring complete
- [ ] Acceptance criteria mapped to evidence.
- [ ] No fabricated or skipped test claims.
- [ ] Known limitations documented.
- [ ] Dependencies/licenses recorded.
- [ ] Build reproducible from documented commands.
- [ ] User receives summary, changed files, test results, remaining risks and next decision.

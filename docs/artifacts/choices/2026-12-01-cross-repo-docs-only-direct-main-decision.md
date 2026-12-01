# Docs-only plan tasks in a second repo land directly on that repo's main

- Date: 2026-12-01
- Status: active
- Source: `docs/artifacts/features/token-efficient-subagents/2026-12-01-token-efficient-subagents-report.md` (spec: `docs/artifacts/features/token-efficient-subagents/2026-12-01-token-efficient-subagents-design.md`)

## Choice
When a plan task's entire change is docs-only markdown in a second repo whose own AGENTS.md allows docs-only edits on the default branch, the task ships as exactly one `docs:` Conventional Commit directly on that repo's `main`: no feature branch, no worktree, no PR, no tag. The skills-repo side of the same plan keeps its feature branch and full flow. First instance: matrium `f4e7998` (quiet default build/test commands in its AGENTS.md plus a CHANGELOG `[Unreleased]` entry).

## Alternatives rejected
- Cut a feature branch in the target repo too: the target repo's own rules do not require it, and a two-file docs edit gains nothing from branch-plus-PR ceremony; this repo's shipper tail does not reach a second remote anyway.
- Read this repo's spec-or-plan feature-branch rule as governing second repos: that rule covers work landing in this repo; the target repo's AGENTS.md is authoritative for its own default-branch policy.

## Revisit when
A multi-repo plan task carries code (not only docs) into a second repo, or the target repo's AGENTS.md stops allowing docs-only edits on its default branch, or a run needs the target repo's change reviewed through a PR.

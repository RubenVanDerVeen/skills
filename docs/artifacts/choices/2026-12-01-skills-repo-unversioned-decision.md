# The skills repo stays unversioned; `[Unreleased]` is the version surface

- Date: 2026-12-01
- Status: active
- Source: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-report.md` (Versioning section)

## Choice
The skills repo is unversioned on purpose: `AGENTS.md` declares no `### Versioning` section and no canonical version source, so close-outs skip the ship bump ("unversioned/no bump") and never tag or cut releases. The `CHANGELOG.md` `[Unreleased]` entry is the only version-surface record of a shipped change: this branch's guardrails are recorded as a `### Fixed` bullet under `[Unreleased]`, not as a released version. The repo is a continuous-delivery content catalog (its own changelog grouping note); the git log is the release history.

## Alternatives rejected
- Introduce a version source (package.json, VERSION) and start cutting releases: version ceremony over a markdown tree with no consumable artifacts to pin.
- Bump anyway at close-out: no declared source to edit; a bare CHANGELOG version heading with no canonical source contradicts the versioning standard (`project-standardization` `references/versioning.md`).

## Revisit when
The repo starts shipping consumable artifacts that downstream tooling pins (then a version source plus tagged releases pays for itself). Until then, `[Unreleased]` accumulates and any release cut stays user-invoked by the standing rule.

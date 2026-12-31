# Attribution hook scope, plugin rollout, and load verification

- Date: 2026-12-31
- Status: active
- Source: `docs/artifacts/features/attribution/2026-12-31-auto-attribution-report.md` (spec: `docs/artifacts/features/attribution/2026-12-31-auto-attribution-design.md`, decisions 2 and 3 plus non-goals; go-live note)

## Choice

The trailer rewrite is scoped to this repo only: `.githooks/commit-msg` is tracked here and active via `git config core.hooksPath .githooks`; other repos are untouched. The plugin still syncs machine-wide: it loads via opencode auto-discovery after `bin/skillctl sync` (dropped at `~/.config/opencode/plugins/attribution/index.js`) with no config entry, mirroring the caveman and session-compact precedents (2026-10-21 auto-discovery and index-js decisions). Load verification is the `opencode plugin list` CLI probe (the plugin lists as loaded from the auto-discovered path in a fresh process); the live end-to-end check is deferred to the first agent commit after the next opencode restart, which must carry hook-written trailers (the dogfood check recorded in the report's go-live note). `agents/README.md` is not a plugin enumeration surface: its session-compact mention is prose about the compaction boundary, so plugin landings add no row there. The repo stays unversioned: no version bump, no tag, no release; the CHANGELOG `[Unreleased]` entry is the only version-surface record (facet; the property itself is the standing 2026-12-01-skills-repo-unversioned-decision).

## Alternatives rejected

- Global `core.hooksPath` dispatcher now (phase 2 candidate, deferred): one tracked hook plus one dispatcher for every repo is a second project; this repo's problem is solved without it.
- Config-entry plugin registration: the caveman auto-discovery precedent shows a config entry risks a double load.
- Downstream template changes in `skills/rubens-project-standardization/`: downstream projects keep the manual trailer convention (spec non-goal).
- Claude Code support: plugins are opencode-only (2026-10-21-skillctl-plugins-loop-shape-decision).
- Validation of human-only commits: out of scope; the hook no-ops without the env var.

## Revisit when

The phase 2 global dispatcher gets built (narrow this record to the per-repo piece then), another repo wants the trailer rewrite, or a plugin needs an actual config entry.

# Automatic agent attribution (commit trailers)

- Date: 2026-12-31
- Status: Final (user approved approach A, repo-only hook scope, strip-and-replace, 2026-12-31)
- Scope: plugin source + git hook in this repo, installed machine-wide via `bin/skillctl sync`

## Problem

Agent-authored commits must carry two trailers (STANDARDS.md, Commit messages section): `Co-Authored-By: <provider>/<model>` with the short provider name and canonical model casing, and `Agent-Role: <role>`. Agents write these by hand and get them wrong. Observed failures in this repo's own history:

- `docs/artifacts/features/academic-writing-pro/` report: wrong slug `MiniMax/MiniMax-M3` on commit `3246d77`
- `docs/artifacts/features/academic-writing-pro-v2/` plan and report: long registry form `zai-coding-plan/glm-5.3-flash`, which violates the short-name rule
- `docs/artifacts/features/build-agent/` report: a blank line between the two trailers, which orphans them for `git interpret-trailers --parse` and required a reword

Nothing validates or corrects trailers today: `.githooks/commit-msg` checks the Conventional Commits subject line only.

Goal: the model and agent that produce a commit are read from opencode session truth, and the trailers are written by tooling, not by the LLM.

## Recon findings

### Repo facts

- Trailer rule: `STANDARDS.md:86` (source of truth), condensed copy `AGENTS.md:223`. Duplicated in `skills/rubens-project-standardization/references/standards-stack.md:136` and templates (downstream projects keep the manual convention; not in scope).
- Hooks: `.githooks/commit-msg` (subject regex only), `.githooks/pre-commit` (P1 em-dash, P2-P7 skill rules, P8 JS dual parse). Activated via `git config core.hooksPath .githooks`, already set in this clone. `sh` + `grep`/`sed`/`awk`, no dependencies.
- Plugins: `plugins/caveman/index.js` and `plugins/session-compact/index.js`, opencode v2 shape (bare ESM default export `{ id, setup(ctx) }`), node stdlib only, fail-soft, hermetic `test.mjs` smoke tests. Auto-discovered from `~/.config/opencode/plugins/` after `bin/skillctl sync` (which mirrors `plugins/*/` wholesale); no config entry.
- `bin/skillctl`: bash + coreutils, subcommand dispatch via `case`. No plugin-specific sync changes needed.
- Git state: `main`, ahead 2, clean tree. `CHANGELOG.md` has an `## [Unreleased]` section. Repo is unversioned (no bump, no tag).
- Failure evidence lives in `docs/artifacts/features/*/` reports (see Problem).

### opencode v2.2.2 API facts (verified against installed version and source)

- `ctx.shell.hook("create.before", event => ...)`: event has fully mutable `{ command, cwd, timeout, shell, env }`. Mutating `event.env` is the only env-injection surface for child processes; this is where the shell tool itself sets `AGENT=1`, `AI_AGENT=opencode`, `OPENCODE_SESSION_ID=<sessionID>`.
- `ctx.tool.hook("execute.before", event => ...)`: event carries `{ tool, sessionID, agent, messageID, input (mutable) }` for every tool call in every session, including child (subagent) sessions.
- `ctx.session.get({ sessionID })` returns session info including `agent` (string) and `model: { id, providerID, variant }`, plus `parentID` for child sessions.
- Subagents run in child sessions with their own `agent` and `model` in the session record; their shell commands run under their own `OPENCODE_SESSION_ID`. Attribution therefore reflects the actual committer (for example the executor subagent), not the parent session.
- No built-in Co-Authored-By or attribution feature exists in opencode; no model or agent env vars are passed to shell commands natively.
- Env injected into a shell invocation flows to child processes: `git commit` and its `commit-msg` hook inherit `event.env`.

## Constraints (carried from docs/artifacts/choices/)

- Plugin pattern: bare default export `{ id, setup(ctx) }` in `plugins/<name>/index.js`, node stdlib only, fail-soft at every level, auto-discovery via `bin/skillctl sync` with no config entry (2026-10-21 plugin records, 2026-12-30 session-compact record).
- Smoke tests hermetic, no production API surface added only for tests (2026-10-21-hermetic-caveman-smoke-test-decision).
- No `package.json`, no `node_modules`; pre-commit P8 dual parse is the only JavaScript gate (2026-12-31-js-gate-dual-parse-decision).
- Plugins are opencode-only (2026-10-21-skillctl-plugins-loop-shape-decision).
- Plugin must be verified to actually load, not just to parse (2026-10-21-followup-task-v2-port-decision).
- Repo stays unversioned; the `CHANGELOG.md` `[Unreleased]` entry is the only version-surface record (2026-12-01-skills-repo-unversioned-decision).
- No em-dashes in any repo file (pre-commit P1, `bin/skillctl check` C1).

## Approaches

### A (recommended): plugin env injection + hook rewrite

1. New plugin `plugins/attribution/index.js` (id `attribution`). On every shell creation (`ctx.shell.hook("create.before")`) it injects one env var, `OPENCODE_ATTRIBUTION`, whose value is the exact two-line trailer block. Truth source: `event.env.OPENCODE_SESSION_ID` (set by the shell tool before the hook runs, verified against the v2.2.2 source) resolved through `ctx.session.get({ sessionID })` to `{ agent, model: { providerID, id } }`, then mapped to the short form (`zai/GLM-5.3`). Fail-soft: no sessionID, no session info, or no model means inject nothing. No fallback correlation: a stale-session fallback could misattribute a model across parallel sessions, the exact bug class this feature eliminates; a missing env var only degrades to today's behavior.
2. `.githooks/commit-msg` extension: when `OPENCODE_ATTRIBUTION` is set (commit made through an opencode shell) and the subject is not Merge/Revert/fixup/squash, strip any `Co-Authored-By:` and `Agent-Role:` lines from the message's trailing paragraph, trim trailing blank lines, then append one blank line plus the env block. When the env var is unset, behave exactly as today (human commits untouched).

Properties: the LLM cannot get trailers wrong (hand-written ones are replaced by truth); human commits never see the env var; no command-string parsing (git hands the hook the message file); idempotent under `--amend` (strip then append); degraded to today's behavior whenever the plugin is absent or fails.

Rejected sub-options: using `prepare-commit-msg` to survive `--no-verify` (adds a second hook surface for an emergency bypass that stays documented); rewriting the `git commit` command string from the plugin (quoting, `-F`, heredocs); a validation-only hook (no truth source, agent retry burn).

### B: plugin rewrites the git commit command

Same plugin truth source, but instead of hooks it rewrites `git commit ...` command strings in `shell.create.before` to append trailer arguments. Works in any repo without touching git config, but parsing arbitrary shell command strings is fragile; a miss leaves the hand-written (possibly wrong) trailers in place. Rejected as primary mechanism.

### C: validation-only hook

Extend `commit-msg` to validate trailer format and membership in a known-model list, rejecting wrong ones. Simple, but there is no truth source: the hook cannot know which model actually ran, only plausibility. Rejected: does not meet the goal.

## Design details (approach A)

- Env var: single `OPENCODE_ATTRIBUTION`, value is the exact final trailer block (`Co-Authored-By: <short>/<Model>\nAgent-Role: <agent>`). One var keeps the hook dumb (string append) and all logic testable in node.
- Provider short name: strip a trailing `-coding-plan` suffix (`zai-coding-plan` -> `zai`, `minimax-coding-plan` -> `minimax`), else use the providerID as-is. No override maps; add an explicit override when a real provider ever needs one.
- Model casing: split the model id on `-` and `.`; uppercase known acronyms (`GLM`); capitalize the first letter of all-lowercase tokens (`flash` -> `Flash`, `m3` -> `M3`); leave tokens that already contain uppercase unchanged (`MiniMax`). `glm-5.3` -> `GLM-5.3`, `glm-5.3-flash` -> `GLM-5.3-Flash`, `MiniMax-M3` stays. Add an explicit override when a real model id ever needs one. The `variant` field is ignored (Flash is a distinct model id, not the variant field).
- Agent-Role: the session agent id verbatim (`executor`, `build`, `planner`, project agents as-is).
- Hook mechanics: `sh` + `grep`/`sed`/`awk` only. Trailer region rule: walk blank-line-separated paragraphs backward from the end while every non-blank line of the paragraph is trailer-shaped (`Key: value` with key in `[A-Za-z0-9-]+`). Inside that region, drop the lines whose key is `Co-Authored-By` or `Agent-Role` (key match case-insensitive), drop paragraphs that become empty, and keep other trailer lines (for example `Signed-off-by`) where they are. Stop at the first non-trailer-shaped paragraph, so body prose that quotes a trailer line mid-message is never touched. Then trim trailing blank lines and append one blank line plus the canonical block. Existing subject validation is unchanged and runs first.
- Degradation: env absent -> hook no-op (other repos, human terminals, plugin failure, plugin not yet synced). Plugin errors never break a session (fail-soft, caveman precedent).
- Subagents: child session env means the committer's own agent and model, which is the correct attribution.

## Non-goals

- No global `core.hooksPath` dispatcher for other repos (phase 2 candidate, recorded in the report).
- No changes to downstream templates in `skills/rubens-project-standardization/` (they keep the manual convention).
- No Claude Code support (plugins are opencode-only).
- No validation of human-only commits.
- No state files on disk; the env var is the only channel.

## Verification

- Plugin: hermetic smoke test `plugins/attribution/test.mjs` (fake `ctx` shaped like session-compact's test; fake `session.get`; assert env injection, short-name mapping, casing, fail-soft paths). `node --check` via pre-commit P8 on commit.
- Hook: node test spawns `.githooks/commit-msg` against temp message files with controlled env. Cases: no env and no trailers (unchanged), no env with hand-written trailers (unchanged), env and no trailers (appended), env with wrong hand-written trailers (replaced), env with orphaned blank-line trailers (repaired), env with a mixed trailer paragraph (Signed-off-by kept, agent trailers replaced), body prose quoting a trailer line mid-message (untouched), Merge/Revert/fixup/squash subjects (skipped), amend idempotence (run twice, stable output).
- Repo gates: `bin/skillctl check` passes; `bin/skillctl sync` drops the plugin at `~/.config/opencode/plugins/attribution/index.js`.
- Load verification: probe that opencode v2 lists the plugin as loaded (CLI probe, for example `opencode plugin list` if available on v2.2.2, else a fresh process probe). Full end-to-end (env injection into a real commit) needs an opencode restart, so the first commits of the next session after the run are the live dogfood check; the report records this as the post-restart follow-up.

## Decisions (user, 2026-12-31)

1. Approach A: plugin env injection plus commit-msg hook rewrite.
2. Hook scope: this repo only. The plugin still syncs globally; a global hooks dispatcher stays a phase 2 candidate.
3. Wrong-trailer behavior: strip and replace. Hand-written `Co-Authored-By:` / `Agent-Role:` lines in the trailer block are removed and the canonical block is appended.

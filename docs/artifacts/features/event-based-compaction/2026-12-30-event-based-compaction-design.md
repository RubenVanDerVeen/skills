# Event-based compaction: compact_session tool plus disk-backed pipeline state

- Date: 2026-12-30
- Status: approved (user chose "Both: plugin + rules" in the planning session)
- Plan: `docs/artifacts/features/event-based-compaction/2026-12-30-event-based-compaction-plan.md`

## Problem

The planner (`/full-cycle`, agent `planner`, GLM-5.3) accumulates context during exploration and spec work. Auto-compaction is size-threshold based (`compaction.buffer`, default 15%, global config only): on the zai planner window it fires at roughly 85% full, around 150k, which lands mid-exploration and summarizes explore findings away while they are still needed. Plan quality drops. After the plan is done, the planner's post-plan turns (relay, shipper dispatch, follow-ups) re-bill the full accumulated context on every model call.

OpenCode v2 has no built-in step-based compaction trigger: no model-facing compact tool, no per-agent compaction config, no documented `/compact` command. Manual compaction exists API-side only (`POST /api/session/{id}/compact`, plugin context `ctx.session.compact`, steer delivery: runs before the next model call).

## Goals

1. Event-based compaction: the planner can compact its own session at a chosen boundary, specifically right before dispatching the orchestrator and again, conditioned on the execution report existing on disk, before dispatching the shipper.
2. Make mid-run size-threshold compaction harmless: exploration findings are distilled into the spec draft file on disk as they arrive, and a recovery rule re-reads state files instead of restarting work.

## Non-goals

- No global compaction config change: `compaction.buffer` 850000, the `auto`/`keep.tokens`/`background` defaults, and the session-model summarizer all stay (2026-12-01-compaction-buffer-absolute-decision).
- No per-agent compaction config (does not exist in opencode v2; not attempted).
- No orchestrator or executor definition changes: their plan-file, todo, and per-task-commit state already carries them through their own ~150k compactions. Revisit separately if pain appears.
- No hook-based automatic compaction (e.g. auto-compact when the plan file is written): the trigger is an explicit tool call by the planner, debuggable and intent-carrying.
- No per-agent tool gating: the plugin tool is visible to all agents; its description constrains use.
- The quick path is untouched (no orchestrator dispatch there, so no compact step belongs there).

## Carried constraints (choices registry, read before locking)

- 2026-12-01-compaction-buffer-absolute-decision: the 850000 buffer and the defaults stay; a manual event-based compact does not touch them, and manual compaction works regardless of `auto`.
- 2026-10-21-single-opencode-config-decision and 2026-10-21-caveman-plugin-auto-discovery-decision: the plugin registers by auto-discovery only, with NO config entry (an entry would double-load it); entry file is `index.js` (2026-10-21-caveman-plugin-index-js-decision); `bin/skillctl sync` mirrors `plugins/*` folders to `~/.config/opencode/plugins/`.
- 2026-10-21-caveman-plugin-v2-context-hook-decision: a bare default export `{ id, setup(ctx) }` is verified working on opencode v2 (caveman); the docs-canonical `Plugin.define` needs the `@opencode/plugin` package. Repo principle: node stdlib only, no dependencies (AGENTS.md Stack).
- 2026-12-01-orchestrator-single-reply-discipline-decision: parallel behavior sources carry word-identical clauses; the new clauses land word-identical in `commands/full-cycle.md` and `agents/planner.md`.
- 2026-11-13-plan-file-implies-full-path-decision: full-path behavior lives in `agents/planner.md` and `commands/full-cycle.md`.
- 2026-09-24-documenter-single-writer-decision: choices entries are written by the documenter at close-out.
- 2026-10-21-node-check-over-eslint-decision and 2026-10-21-hermetic-caveman-smoke-test-decision: JS verification is `node --check` plus a hermetic stdlib smoke test; no eslint, no test framework.
- 2026-12-01-skills-repo-unversioned-decision: no version bump; the changelog gets an `[Unreleased]` entry.
- 2026-10-21-frozen-spec-not-amended-decision: the spec and plan freeze at dispatch; deviations are recorded in the report and choices, not edited back.

## Design

### 1. Plugin `plugins/session-compact/`

New folder with `index.js` and `test.mjs`, mirroring caveman's shape: bare default export, node stdlib only, fail-soft try/catch around setup and execute.

Registration: auto-discovery after `bin/skillctl sync` (lands at `~/.config/opencode/plugins/session-compact/index.js`). No config entry. opencode watches the plugins directory and reloads on change.

Tool contract:

- name: `compact_session`
- input: empty object schema (`{ type: "object", properties: {}, additionalProperties: false }`)
- execute: read `context.sessionID` (documented tool executor context field), call `ctx.session.compact({ sessionID })` with default steer delivery (compaction runs before the agent's next model call, ahead of queued messages), return a short text result telling the caller to re-read state files from disk. On error, return a failure text; the session continues. Missing sessionID returns a skip text.
- Known ambiguity: the docs example passes `{ sessionID }`, but the exact `SessionCompactInput` field list is docs-silent; the HTTP twin body is `{ id, delivery }` (both nullable). If the live call rejects the short form, use `{ sessionID, id: null, delivery: "steer" }`. Whichever shape works is recorded in the execution report and the choices entry.

The full file content is carried verbatim in the plan.

### 2. Pipeline rules

Four word-identical clause pairs landing in `commands/full-cycle.md` and `agents/planner.md`:

a. Distill clause, appended to the brainstorm step (full-cycle step 3, planner step 4):

> Distill every explore report into the spec draft file as it returns: create `docs/artifacts/features/<topic>/YYYY-MM-DD-<slug>-design.md` early and append findings there, so a mid-run size-threshold compaction cannot destroy them.

b. Boundary-compact clause, inserted at the head of the execute/dispatch step (full-cycle step 7, planner step 8):

> call the `compact_session` tool once so the next model call runs on summary plus tail (the spec and plan files on disk carry the state; skip silently if the tool is missing or fails), then dispatch ...

c. Recovery clause, appended directly after (b) as its own sentence:

> If compaction fires mid-run at the size threshold, re-read the spec and plan files and continue; never restart exploration.

d. Shipper clause, replacing the relay-to-shipper transition (full-cycle step 7 tail, planner step 8 tail):

> After the relay, call `compact_session` again if the execution report exists on disk, then dispatch the shipper ...

Mechanics note: the orchestrator child session always starts with fresh context (docs: "Subagents run with fresh context in their own child sessions"), so the boundary compact is purely planner-side. Post-plan turns run on summary plus the 15k tail instead of the full 150k+ context, and dispatch prompt quality is preserved by the on-disk spec and plan, which the dispatch references by path. The compact tool call returns before the compaction runs (steer: before the next model call), so the turn sequence naturally becomes: call tool, next model call runs lean, then dispatch.

### 3. Catalog, docs, changelog (documenter close-out)

- `AGENTS.md` Stack bullet: "one minimal opencode plugin" becomes two (caveman mode injector, session-compact compaction tool); the layout tree `plugins/` line is updated the same way.
- `README.md` layout tree line (line 69, `plugins/` entry) updated the same way; lines 3 and 5 already speak of plugins in plural, no change needed there.
- `STANDARDS.md` line ~28 names caveman as "a minimal opencode plugin": reword to cover both plugins.
- `opencode-install.md` plugin registration paragraph: add one sentence, `session-compact` follows the same auto-discovery as caveman, no config entry.
- `agents/README.md` token-guardrails paragraph (line 26): append the event-based compaction note with its date, in the same style as the existing 2026-12-01 guardrail notes.
- `CHANGELOG.md` `[Unreleased]` / `### Added`: one entry describing the plugin, the tool, the smoke test, and the planner boundary rules, linking this spec.
- Choices entries (documenter, single writer): the event-based compaction decision (plugin tool, auto-discovery, steer semantics, global config untouched), citing the 2026-12-01 buffer decision as the untouched guardrail.

### 4. Sync and verification

`bin/skillctl sync` mirrors plugin, commands, and agents to the opencode config directories. Then:

- `node --check plugins/session-compact/index.js`
- `node plugins/session-compact/test.mjs` (all PASS, exit 0)
- `opencode plugin list`: session-compact present, no load failures
- `opencode debug agents`: the edited planner agent still parses
- `bin/skillctl check`: C-rules pass, no em-dashes anywhere
- Live probe (best effort): `opencode run` a throwaway session instructed to call `compact_session` once and reply with the tool's exact return text; compacting a throwaway session is harmless. If the run flags make this impractical, `opencode plugin list` plus the smoke test suffice, and the live probe moves to the next real `/full-cycle` run as manual verification (recorded in the report).

## Alternatives rejected

1. Skill + CLI wiring (`opencode api post /api/session/{id}/compact`) instead of a plugin tool: no reliable way for an agent to discover its own current sessionID from a shell; the plugin tool context carries it (`context.sessionID`). The 2026-11-29 CLI-capabilities preference covers CLI capabilities with known identifiers, not session-self-reference.
2. Config levers (disable `auto`, per-agent buffer, percentage buffer): per-agent compaction does not exist; global changes would break the 850000 buffer decision and its MiniMax early-compact behavior.
3. Hook-triggered automatic compaction (plugin watches for the plan-file write): implicit, fires without planner intent, harder to debug than one explicit tool call. YAGNI.
4. `Plugin.define` plus the `@opencode/plugin` import: docs-canonical, but adds a dependency; the bare default export is a verified working precedent on v2 (caveman) and keeps the repo dependency-free.

## Risks

- The tool is visible to every agent: accepted; the description constrains use, and compaction is non-destructive (history stays stored; summary plus tail is sent).
- Steer semantics mean the dispatch prompt is written from compacted context: covered by the on-disk spec and plan plus the system prompt, and by the recovery clause.
- `SessionCompactInput` field-set ambiguity: handled in the plan with the fallback shape and the live probe.
- Planner body grows by roughly four sentences: planner.md has no stated line ceiling; each clause is one sentence.

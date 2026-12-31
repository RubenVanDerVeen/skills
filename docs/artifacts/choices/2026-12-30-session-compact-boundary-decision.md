# Session-compact boundary compaction for the planner

- Date: 2026-12-30
- Status: active (narrowed 2026-12-31)
- Source: `docs/artifacts/features/event-based-compaction/2026-12-30-event-based-compaction-report.md` (spec: `docs/artifacts/features/event-based-compaction/2026-12-30-event-based-compaction-design.md`)

## Choice

The planner compacts its own session at phase boundaries (right before dispatching the orchestrator, and again, when the execution report exists on disk, before dispatching the shipper) by calling the `compact_session` tool of the `session-compact` plugin. The mechanism: one minimal opencode v2 plugin (bare default export `{ id, setup(ctx) }`, node stdlib only, fail-soft at every level), auto-discovered via `bin/skillctl sync` with no config entry so it never double-loads (mirrors the caveman plugin, per the 2026-10-21 auto-discovery and index-js decisions); one model-callable tool named `compact_session` registered through `ctx.tool.transform`, steer delivery, so the queued compaction runs before the next model call. The compact call uses the short input shape `{ sessionID }` (live-confirmed; the documented fallback shape `{ sessionID, id: null, delivery: "steer" }` was not needed), and tool replies return as opencode v2 content objects `{ content: "<text>" }`, never bare strings: the v2.2.2 tool runner throws TypeError on a bare string, so the side effect ran but the reply to the model was lost (fixed in `2bd03a5`). Subagent dispatches carry fresh context, so the boundary compact is planner-side token hygiene only. The global compaction config stays untouched and the 850000-token buffer stays absolute (2026-12-01-compaction-buffer-absolute-decision). Disk files (spec, plan, report) carry state across compactions: explore findings are distilled into the spec draft file on disk as they arrive, and the recovery clause re-reads the spec and plan files after any mid-run size-threshold compaction instead of restarting exploration. The boundary clauses land word-identical in `agents/planner.md` and `commands/full-cycle.md` (2026-12-01-orchestrator-single-reply-discipline-decision precedent). Verification is a hermetic node-stdlib smoke test plus `node --check`, no linter dependency (2026-10-21-node-check-over-eslint-decision). The repo stays unversioned: no bump, no tag, changelog `[Unreleased]` only (2026-12-01-skills-repo-unversioned-decision).

## Alternatives rejected

- Skill plus CLI wiring (`opencode api post /api/session/{id}/compact`): no reliable way for an agent to discover its own current sessionID from a shell; the plugin tool context carries it (`context.sessionID`).
- Config levers (disable `auto`, per-agent buffer, percentage buffer): per-agent compaction does not exist in opencode v2; global changes would break the 850000 buffer decision and its MiniMax early-compact behavior.
- Hook-triggered automatic compaction (plugin watches for the plan-file write): implicit, fires without planner intent, harder to debug than one explicit tool call.
- `Plugin.define` plus the `@opencode/plugin` import: docs-canonical but adds a dependency; the bare default export is a verified working precedent on v2 (caveman) and keeps the repo dependency-free.

## Revisit when

opencode ships a built-in model-callable compact tool or per-agent compaction config, or the boundary compact observably degrades a run. The next real `/full-cycle` run should confirm the boundary compact fires; the zai 15% fallback note from the 2026-12-01 buffer decision stays an observation item alongside it.

## Revision 2026-12-31

narrowed by quick fix 515ab47 (user-directed). `compact_session` fires exactly once, after the lean-plan gate passes and before the first orchestrator dispatch. No compaction before the shipper dispatch or on orchestrator continue or re-spawn. The multi-boundary wording above is superseded; the disk-first distill rule and the mid-run recovery rule stand.

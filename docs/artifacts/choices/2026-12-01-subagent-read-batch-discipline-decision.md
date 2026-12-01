# Token-burn read and batching discipline in the agent defs

- Date: 2026-12-01
- Status: active
- Source: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-report.md` (spec: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-design.md`, design section 3)

## Choice
Two read/billing rules landed in the agent definitions, per the lean-context split ownership constraint (runtime context rules live only in `agents/executor.md` and `agents/orchestrator.md`; 2026-12-01-lean-context-split-ownership-decision). The orchestrator reads the plan in full but opens the spec only for the sections a task cites (replacing "Read the plan (and any spec it references) in full before acting"). The executor batches independent tool calls in a single reply (several reads, or a grep plus the reads it feeds): every round-trip re-sends and re-bills the full session context, so one reply with N calls costs one step, not N.

## Alternatives rejected
- Keep whole-spec reads in the orchestrator: the spec is cited per task, not consumed whole; a full read re-bills reasoning-heavy context that the dispatched tasks never use.
- Teach batching as a general style note outside the agent defs: the split-ownership constraint puts runtime discipline in the agent defs only; a copy in a skill body would drift.
- One tool call per reply (the pre-change behavior): maximizes round-trips, each re-billing the full context; the measured quadratic compounding was exactly this shape.

## Revisit when
opencode bills per tool call instead of per assistant turn (batching then stops mattering), or a plan format change makes section-cited spec reads ambiguous (tasks no longer name the spec sections they rely on).

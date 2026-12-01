# The orchestrator runs the whole plan in one turn and replies exactly once

- Date: 2026-12-01
- Status: active
- Source: `docs/artifacts/features/token-efficient-subagents/2026-12-01-token-efficient-subagents-report.md` (fix commit `2fa76a6`)

## Choice
The orchestrator runs the entire plan in a single turn and replies to the planner exactly once: the step-9 final report, or a blocker no plan default can resolve. A mid-run status reply is a process failure even when everything is on track, because each one costs a planner round-trip plus a full re-bill of the orchestrator's entire context (observed twice in the run that added this rule: after the main wave and after the exit-code fix wave). The planner side states the contract explicitly in the dispatch instruction, and the instruction lives in two parallel behavior sources that must stay in sync: `agents/planner.md` step 8 and `commands/full-cycle.md` step 7 each carry the word-identical clause "Instruct it to run the entire plan in one turn: it replies exactly once, with the final report or a blocker", which is why the clause landed word-identical in both files. The underlying mechanism is that subagent calls are blocking tool calls: when an executor or reviewer returns, its result is already in the orchestrator's context, so there is nothing new for a status turn to report.

## Alternatives rejected
- Mid-run status replies to the planner: each costs a planner round-trip plus a full re-bill of the orchestrator's whole context, and the planner has no lever beyond re-prompting it to continue.
- A status-summary turn as an intentional checkpoint: looks like progress but is exactly the behavior that breaks the single-reply contract; the subagent results are already in context, so the checkpoint reports nothing new.
- Strengthening only the orchestrator's Momentum rule without the planner-side clause: the planner's re-prompt habit is driven by its dispatch instruction, so the rule alone was not enough (this was the pre-fix state, and the mid-run returns still happened).

## Revisit when
The harness gains a way to resume a stopped subagent turn without re-billing its context, or genuinely long multi-plan runs need planner checkpoints between plans (then scope an explicit checkpoint protocol, not ad-hoc status replies), or a live multi-task run shows the one-turn contract degrading quality (context overflow, lost state) rather than saving tokens.

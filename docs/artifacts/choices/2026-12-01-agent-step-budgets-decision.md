# Hard step budgets cap MiniMax agent burn

- Date: 2026-12-01
- Status: active
- Source: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-report.md` (spec: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-design.md`)

## Choice
The burn cap is hard step budgets in agent frontmatter, not soft prose guidance: `agents/executor.md` carries `steps: 60`, `agents/orchestrator.md` carries `steps: 40`. opencode v2 removes tools on the final step and forces a text summary, so a runaway session self-terminates with a report instead of looping. When the budget ends a run mid-task, the executor's return rule requires an explicit continuation list of the remaining work, so the orchestrator dispatches it as a follow-up task instead of losing or silently truncating it. A steps-exhausted exit is a blocker-class reply, which composes with the single-reply discipline (2026-12-01-orchestrator-single-reply-discipline-decision): the one reply the orchestrator owes the planner can be exactly that blocker.

## Alternatives rejected
- Soft prose guidance ("keep sessions short"): the measured runaway shape (executor 198 steps at 87.7M tokens; orchestrator 100 steps at 30.9M) shows prose alone does not stop a compounding session.
- Higher budgets or none: the caps sit far below the measured runaway shape on purpose; they are the guardrail, not a suggestion.
- A hard budget without the continuation-list exit: the remainder is lost, and a re-dispatch re-bills from scratch with no record of what was left.

## Revisit when
Legitimately large plans regularly hit the caps (then the planner should split plans or use the `handoff` path more aggressively, or the budgets need recalibration), or the next full-flow re-measurement shows burn still compounding under the caps, or opencode removes the final-step tool-stripping behavior the self-termination relies on.

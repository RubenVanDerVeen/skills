# Agent token burn: compaction buffer, step budgets, dispatch discipline

Date: 2026-12-01
Status: design locked (user answered the three design forks in-session; single-pass run, no separate review round)

## Problem

Measured in the two latest full-cycle runs (2026-12-01, opencode v2, session DB `~/.local/share/opencode/opencode.db`):

- hermes-console, "Handwritten notes with Samsung pen": minimax 94.5M tokens vs zai 9.6M. The Task 3 executor alone burned 87.7M (198 steps, context 18k to 728k, 86.4M cache-read, 93 minutes).
- hermes-profile, "Deduplicate skills profiles per report": minimax 56.2M vs zai 23.9M. Orchestrator #2 burned 30.9M (100 steps, context peak 874k, compacted once near step 70, regrew to 213k, ~3 hours). Task 4 executor 10.4M, Task 1 rerun 5.9M.

Both providers are flat-quota coding plans, so the cost is quota headroom, rate limits, and wall-clock time, not dollars.

## Root causes

1. MiniMax-M3.1-Flash emits native always-on reasoning, averaging 20k chars per reasoning block on the executor and 35k on the orchestrator. Reasoning is 92 to 94% of all message content mass. On the OpenAI-Chat route opencode echoes reasoning back with every prior assistant message (`requireReasoning` defaults true when `reasoningField` is set). No variant, config key, or route option strips or disables it.
2. Every model step re-bills the full context as cache-read. Total burn is the sum of context size per step, so long sessions grow burn quadratically.
3. Auto-compaction's default buffer is 15% of the model window. MiniMax-M3.1-Flash has a 1M-token window, so compaction starts near 850k. The Task 3 executor never reached it; the orchestrator passed it once, late.
4. Orchestrator and executor roles are the long-haul, tool-heavy agents (Task 3: 100 shell plus 59 edit calls; orchestrator #2: 126 shell plus 16 dispatches), and the flow re-runs failed work (Task 1 ran twice; Task 3 needed re-review, an oracle consult, and a fix cycle).

## Model comparison (user question: M3.1-Flash vs M3)

Catalog state, queried 2026-12-01 via the opencode models API with all versions: `minimax-coding-plan` offers exactly one model, `MiniMax-M3.1-Flash`, `variants: []`. MiniMax-M3 is retired from the provider and cannot be pinned anymore.

Historical burn, same flow, executor role, from the session DB:

| Pin | Date | Executor totals per session | Context end | Notes |
|---|---|---|---|---|
| MiniMax-M3#thinking | 2026-11 | 0.7M to 2.1M, 27 to 38 steps | 50k to 73k | thinking was a pinnable variant with smaller blocks; smaller window meant default compaction fired naturally |
| MiniMax-M3.1-Flash | 2026-12-01 | 1.0M to 87.7M, 27 to 198 steps | 50k to 728k | thinking native, no variant, 1M window pushed compaction to ~850k |

Quality signal from the same records: the M3.1-Flash runs needed a re-review, an oracle consult (autosave dirty-flag leak), and one task run twice; the November M3 runs landed without oracle escalation. Confounded by task size, so no quality claim is made in either direction. Decision: keep the M3.1-Flash pin (only MiniMax available, newest, and the user requires no quality drop) and cut the burn with structural guardrails.

## Design

### 1. Compaction buffer (global config, highest leverage)

Add one block to `~/.config/opencode/opencode.jsonc`:

```jsonc
"compaction": { "buffer": 850000 }
```

- Buffer is tokens kept free, so the 1M window compacts at about 150k context.
- Per the compaction docs, a token count at least as large as a model's window is ignored; smaller-window zai models therefore keep the default 15% behavior. No per-provider split needed.
- `auto` stays true, `keep.tokens` stays 15000, `background` stays true (all defaults).
- The summarizer stays the session model: MiniMax summarizes its own ~150k context, cheap on the flat plan.
- Expected effect on a Task-3-shaped session: context capped near 150k, worst case roughly 60 steps times 150k = 9M tokens with the step budget also applied, versus 87.7M measured.

### 2. Hard step budgets (agent frontmatter)

- `agents/executor.md`: `steps: 60`
- `agents/orchestrator.md`: `steps: 40`

OpenCode v2 removes tools on the final step and forces a text summary, so a runaway session self-terminates with a report instead of looping. Interplay with the single-reply contract: a plan needing more than roughly 40 orchestrator steps (about 6+ tasks with executor and reviewer rounds each) hits the cap and returns a steps-exhausted blocker; the planner then splits the plan or uses the `handoff` path. That is the intended guardrail, chosen by the user.

### 3. Dispatch and read discipline (prose, inside the carried line ceilings)

Carried constraint (2026-12-01-lean-context-split-ownership-decision): runtime context rules live only in `agents/executor.md` and `agents/orchestrator.md`; executor stays under ~55 lines, orchestrator under ~65. Edits:

- `agents/executor.md`: one new rule, batch independent tool calls in a single reply, because every round-trip re-bills the full context. Extend the return rule: when the step budget ends the run, report the remaining work explicitly so the orchestrator can dispatch a continuation task.
- `agents/orchestrator.md`: change "Read the plan (and any spec it references) in full before acting" to "Read the plan in full; open the spec only for the sections a task cites."
- `agents/README.md`: extend the model-routing paragraph with one sentence naming both guardrails (compaction buffer in global config, step budgets in agent frontmatter) and the reason they exist (M3.1-Flash native reasoning echo on a 1M window).

### 4. Sync

Run `bin/skillctl sync` after the agent edits so the frontmatter `steps` reach `~/.config/opencode/agents/`. The global config edit is applied directly; that file is not in any git repo.

## Out of scope

- The hermes-console daemon bundle (opencode v1 1.18.29, separate surface, no burn measurements).
- zai compaction tuning, cache warming, TTL settings (flat-quota plan, no dollar cost).
- `shipper` and `inventree` agent pins (short-lived roles, no burn evidence).
- Replacing the MiniMax pin (no alternative model exists on the provider).
- Re-measurement after the next full flow: follow-up, recorded as the natural next step, not part of this plan.

## Verification

- `bin/skillctl check` passes (frontmatter rules, no em-dashes).
- Line counts: `agents/executor.md` at or under 55 lines, `agents/orchestrator.md` at or under 65.
- `bin/skillctl sync --check` reports no drift after sync.
- `~/.config/opencode/opencode.jsonc` still parses and opencode starts clean: smoke `opencode run` in `/tmp/opencode`, exit 0, no compaction-related WARN on startup.

## Risks

- Mid-task compaction summaries can lose detail. Mitigation: the 15k keep-tail stays and the summarizer is the session model.
- Step budgets can truncate legitimately large plans. Mitigation: the executor reports remaining work; the planner splits or uses `handoff`.
- The zai fallback for an absolute buffer is assumed to be the default 15% from the docs' "ignored" wording. Observation item for the next flow run, no action now.

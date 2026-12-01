# Lean subagent context rules use split ownership, not one home

- Date: 2026-12-01
- Status: active
- Source: `docs/artifacts/features/token-efficient-subagents/2026-12-01-token-efficient-subagents-report.md` (spec: `docs/artifacts/features/token-efficient-subagents/2026-12-01-token-efficient-subagents-design.md`)

## Choice
Subagent context-hygiene rules live at their natural source of truth, split three ways: plan-format rules (self-contained, addressable `### Task N` blocks) in `skills/writing-plans/SKILL.md`; runtime context rules (task-slice reads via `grep -n "^### Task "` plus offset/limit, no full-file rereads after edits, one batched quiet verification command with tee-to-file and tail that preserves the command's exit status (`test ${PIPESTATUS[0]} -eq 0` right after the pipeline), point-not-paste dispatch prompts capped at roughly 30 lines) in `agents/executor.md` and `agents/orchestrator.md`; per-project command hygiene (quiet tee/tail default build/test commands with the same inline exit-status guard) in the target project's AGENTS.md. Each rule goes in exactly one home, and the agent definitions stay inside their line ceilings (executor under ~55 lines, orchestrator under ~65). Amended 2026-12-01 at the fix close-out: the exit-status guard was added to the enumerated rule set when the follow-up fix landed it in both homes.

## Alternatives rejected
- All rules in the two agent definitions: one place, but the defs grow past their ceilings, plan-structure rules live far from the plan skill that defines the structure, and per-project command hygiene cannot be expressed at all.
- Structural per-task brief files (plans emit one brief per task, executors get only a path): strongest isolation guarantee, but duplicates plan content on disk, complicates plan writing and review, and the other two homes already remove the duplication it would prevent.

## Revisit when
A new context lever has no natural home among the three (model routing per subagent is config, not prose), or re-measurement after the next full flow shows the prose rules are ignored in practice and a structural guarantee becomes necessary.

# MiniMax-M3.1-Flash pin kept; burn mitigated structurally

- Date: 2026-12-01
- Status: active
- Source: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-report.md` (spec: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-design.md`, model comparison section)

## Choice
The MiniMax agents keep the `minimax-coding-plan/MiniMax-M3.1-Flash` pin and the token burn is mitigated structurally (compaction buffer plus step budgets plus dispatch/read discipline) instead of by changing the model. Catalog state queried 2026-12-01 via the opencode models API: `minimax-coding-plan` offers exactly one model, `MiniMax-M3.1-Flash`, `variants: []`. MiniMax-M3 is retired from the provider and cannot be pinned anymore, so there is no alternative to switch to on that provider. The quality signal from the session records is confounded by task size, so no quality claim is made in either direction; the decision rests on availability plus the user's no-quality-drop requirement.

## Alternatives rejected
- Replace the MiniMax pin: no alternative model exists on the provider; the switch has no target.
- Re-pin the retired MiniMax-M3 (or its `thinking` variant): impossible; the model is gone from the catalog, and the 2026-10-19 repin already moved off it.
- Move orchestration/implementation to zai/GLM: cross-model routing is already deliberate (GLM 5.3 for planning, review, consult; MiniMax for orchestration and implementation, per the model-routing paragraph in `agents/README.md`); no burn-based reason to overturn it was measured, and concentrating long-haul tool-heavy roles on one provider removes the split.

## Revisit when
The provider adds a second model or a pinnable reasoning variant (re-run the burn comparison then), or the next full-flow re-measurement shows the structural guardrails failing to contain the burn (revisit routing, not just the guardrails).

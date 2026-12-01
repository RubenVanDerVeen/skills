# Compaction buffer is one absolute value in the global opencode config

- Date: 2026-12-01
- Status: active
- Source: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-report.md` (spec: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-design.md`)

## Choice
The compaction guardrail is one absolute value in the global config (`~/.config/opencode/opencode.jsonc`, the single opencode config per the 2026-10-21 decision): `"compaction": { "buffer": 850000 }`. The 1M-token MiniMax-M3.1-Flash window therefore compacts near 150k context instead of near 850k. No per-provider split: per the compaction docs, a buffer at least as large as a model's window is ignored, so smaller-window zai models keep the default 15% behavior from the same single value. `auto`, `keep.tokens` (15000), and `background` stay at their defaults; the summarizer stays the session model.

## Alternatives rejected
- Per-provider compaction splits: a buffer at least as large as a model's window is ignored, so one absolute value already covers both providers; a split adds config surface for no behavioral difference.
- Changing `auto`/`keep.tokens`/`background`: the defaults do the right thing; only the buffer was mis-scaled for the 1M window.
- zai compaction tuning, cache warming, TTL settings: both providers are flat-quota coding plans (no dollar cost) and the burn evidence is MiniMax-only.

## Revisit when
A provider offers a model whose window is at or above 850000 tokens and needs a different trigger point (the one-value assumption breaks), or opencode changes the ignore rule for oversized buffers. The zai fallback (absolute buffer ignored, default 15% kept) is assumed from the docs wording and is an observation item for the next flow run.

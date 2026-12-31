# The OPENCODE_ATTRIBUTION block format and trailer region rules

- Date: 2026-12-31
- Status: active
- Source: `docs/artifacts/features/attribution/2026-12-31-auto-attribution-report.md` (spec: `docs/artifacts/features/attribution/2026-12-31-auto-attribution-design.md`, design details)

## Choice

The value of `OPENCODE_ATTRIBUTION` and the hook's rewrite follow one contract, shared by `plugins/attribution/index.js` and `.githooks/commit-msg`. Provider short name: the providerID minus a trailing `-coding-plan` suffix (`zai-coding-plan` -> `zai`, `minimax-coding-plan` -> `minimax`), else the providerID as-is; no override map. Model casing: split the model id on `-` and `.`, uppercase known acronyms (`glm` -> `GLM`), capitalize the first letter of all-lowercase tokens (`flash` -> `Flash`, `m3` -> `M3`), leave tokens that already contain uppercase unchanged (`MiniMax`); the `variant` field is ignored (Flash is a distinct model id, not the variant). `Agent-Role` carries the session agent id verbatim (`executor`, `build`, `planner`, project agents as-is). Trailer region: trailing blank-line-separated paragraphs, walked backward from the end, whose non-blank lines are all trailer-shaped (`Key: value` with key in `[A-Za-z0-9-]+`); paragraph 1 (the subject) is never part of the region, so body prose that quotes a trailer line mid-message is never touched. Non-agent trailers such as `Signed-off-by` inside the region are preserved in place. These rules are the executable form of the STANDARDS.md Commit messages attribution paragraph.

## Alternatives rejected

- Provider and model override maps: no real id has needed one; an explicit override is added only when a real provider or model id ever needs it.
- Deriving casing from the `variant` field: Flash is a distinct model id, not a variant; the field is ignored.
- Strict parsing of the whole message for trailers: would touch prose that quotes trailer-shaped lines mid-message; the backward paragraph walk with the shaped-line test stops at the first non-trailer paragraph.
- Dropping all trailers in the region (not just `Co-Authored-By`/`Agent-Role`): would delete `Signed-off-by` and other trailers that must stay.

## Revisit when

A real provider or model id needs an explicit override (add it then, not a map), the STANDARDS.md trailer format changes (the block builder and the region rule follow it), or git changes trailer parsing semantics.

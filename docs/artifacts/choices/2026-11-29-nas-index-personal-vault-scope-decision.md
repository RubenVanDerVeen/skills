# nas-index covers the personal vault only; Outline (team wiki) search is a separate future feature

- Date: 2026-11-29
- Status: active
- Source: `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-report.md` (spec: `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-design.md`)

## Choice
The wiki-search capability covers exactly what nas-index indexes: the personal knowledge vault (wiki, research, journal notes) plus agent session summaries and workspace artifacts. Team-wiki (Outline) search is explicitly out of scope and deferred to a future feature; the skill's frontmatter description says so, so agents do not load it for Outline or team-wiki questions. Future team-wiki work starts as its own feature with its own spec; it does not extend the nas-index skill or index.

## Alternatives rejected
- Teach nas-index to index Outline: nas-index has no Outline connector; adding one is new tool code, against the zero-new-tool-code mechanism choice.
- Widen the skill description to hint at team-wiki coverage: mis-triggers the skill on Outline questions it cannot answer.

## Revisit when
The user asks for team-wiki search; then an Outline integration (likely API-based, not vault-index-based) gets its own brainstorm and spec.

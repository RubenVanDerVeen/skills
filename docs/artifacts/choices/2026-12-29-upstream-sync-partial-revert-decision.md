# Upstream skill-store syncs are cherry-picked, not bulk-applied

- Date: 2026-12-29
- Status: active
- Source: build session, no plan (build-agent flow)

## Choice

The 2026-12-29 16:21 bulk sync from the upstream (Hermes-side) skill store was
partially reverted. Kept: additive verified-knowledge captures with zero
convention conflict (`deep-research` pitfalls, `nas-index` zero-hit protocol,
three `typst-pro` references). Reverted: everything under
`rubens-project-standardization` (type-bucket artifacts layout, choices-registry
removal, absorbed-siblings routing, Plane/Discord/IDP references). The note-syntax
`cheatsheets/` to `references/` rename was completed properly with `git mv`
instead of the pasted duplicate copy. Future syncs from the upstream store get
the same treatment: keep verified knowledge, drop anything that contradicts
this repo's own merged conventions.

## Alternatives rejected

- Bulk-apply the sync as-is: regresses three merged features (2026-09-24 skill
  vendoring, PR #24 code-std restructure, PR #25 build-agent conventions); the
  upstream copy delegates to external `superpowers:*` skills this repo vendored
  and replaced, and deletes the live `choices/` registry (60+ entries).
- Revert everything including the knowledge captures: throws away verified
  operational fixes (DeepSeek 402 delegation failure, RAG path/venv, zero-hit
  protocol) that cost real debugging time upstream.
- Fix the upstream lineage first, then re-sync: correct direction long-term but
  out of scope for this session; recorded here as the follow-up path.

## Revisit when

- The upstream skill store is reconciled with this repo's vendored skills and
  artifacts convention, or a `skillctl`/sync mechanism gains conflict detection.
- A planned migration to the type-bucket `specs/ plans/ reviews/ reports/`
  artifacts layout is proposed on purpose (spec + superseding decision entries
  for the per-feature layout and registry-location decisions).

# Build agent writes its own choices entries at build-session close-outs

- Date: 2026-12-16
- Status: active
- Source: `docs/artifacts/features/build-agent/2026-12-16-build-agent-report.md` (spec: `docs/artifacts/features/build-agent/2026-12-16-build-agent-design.md`)

## Choice
The choices registry has a second writer: the build agent writes `docs/artifacts/choices/YYYY-MM-DD-<slug>-decision.md` entries itself, using the `skills/rubens-project-standardization/references/artifacts.md` template verbatim, scoped to build-session close-outs. The documenter stays the sole writer at plan close-outs. This supersedes `2026-09-24-documenter-single-writer-decision.md` (status flipped to superseded in the same pass); registry consistency is preserved by the template mandate and the `index.md`-in-the-same-pass rule, not by the single writer.

## Alternatives rejected
- Keep the documenter as the only writer: the build agent runs without a documenter step, so its decisions would live only in a chat summary and never reach the registry the planner greps.
- The build agent writes entries in its own format: the template mandate and the shared `index.md` layout are the registry's consistency mechanism, so a second format would split the corpus.
- The documenter also runs at build-session close-outs: that reintroduces the documenter dispatch cost the build flow exists to avoid, for doc-only work.

## Revisit when
The build agent's dispatch flow changes (a dedicated documenter dispatch inside the build flow), or the template mandate stops being enforced, or a second writer is found drifting from the template.

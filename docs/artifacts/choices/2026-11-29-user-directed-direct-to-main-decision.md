# User-instructed direct-to-main runs override the spec-or-plan feature-branch rule, scoped to the named run

- Date: 2026-11-29
- Status: active
- Source: `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-report.md` (user instruction in the 2026-11-29 session; spec: `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-design.md`)

## Choice
The repo default stands: a change carrying a spec or a plan takes a feature branch and the shipper tail. For the opencode-wiki-search run the user explicitly instructed one direct Conventional Commit on `main` per repo, no branch, no PR, no push (push stays user-gated behind the censor review). This record exists so commit `7cf31df` is not read as silent precedent: it is a scoped, user-approved exception for the named run, not a rule change.

## Alternatives rejected
- Follow the feature-branch default anyway: overridden by explicit user instruction for this run; the branch and PR would force a push before the censor review gate allows one.
- Amend the AGENTS.md branch rule to allow spec/plan work directly on `main`: over-generalizes one run-scoped instruction into a standing rule nobody asked for.

## Revisit when
The user issues a standing instruction that spec/plan runs may land directly on `main`; until then every direct-to-main run needs its own explicit instruction, and the feature-branch default governs everything else.

# Agent attribution is written from session truth: env injection plus hook rewrite

- Date: 2026-12-31
- Status: active
- Source: `docs/artifacts/features/attribution/2026-12-31-auto-attribution-report.md` (spec: `docs/artifacts/features/attribution/2026-12-31-auto-attribution-design.md`, approach A, user-approved 2026-12-31)

## Choice

Agent attribution trailers (`Co-Authored-By`, `Agent-Role`) in the skills repo are written by tooling, not by LLMs: the `attribution` plugin (`plugins/attribution/`) resolves the committing session's own agent and model through `ctx.shell.hook("create.before")` plus `ctx.session.get` and injects them into every opencode shell command as one env var, `OPENCODE_ATTRIBUTION`, whose value is the exact two-line canonical trailer block; the tracked `.githooks/commit-msg` hook then strips hand-written `Co-Authored-By`/`Agent-Role` lines from the message's trailer region and appends the canonical block. Wrong hand-written trailers are stripped and replaced, never validated or rejected: the LLM cannot get trailers wrong (its hand-written ones are overwritten by session truth), and a rejection loop would burn agent retries with no truth to check against. The single env var is the only channel: no state files on disk, so the hook stays a dumb string append and all mapping logic is testable in node. The plugin is fail-soft at every level: a missing session id, missing session info, missing model, or a plugin error injects nothing, and a missing env var makes the hook a no-op, so attribution failure degrades to today's hand-written behavior and never blocks a commit. Idempotent under `--amend` (strip then append).

## Alternatives rejected

- Plugin rewrites the `git commit` command string (approach B): parsing arbitrary shell command strings is fragile (quoting, `-F`, heredocs), and a miss leaves wrong hand-written trailers in place.
- Validation-only hook (approach C): no truth source; the hook cannot know which model actually ran, only plausibility.
- `prepare-commit-msg` as a second hook surface to survive `--no-verify`: adds a second surface for an emergency bypass that stays documented instead.
- Stale-session fallback correlation when the env var is missing: could misattribute a model across parallel sessions, the exact bug class this feature removes; a missing env var only degrades to today's behavior.
- State files on disk as the channel: a second state surface to keep in sync; the env var already flows to the hook through the process environment.

## Revisit when

opencode ships native commit-attribution support (then the plugin and hook block retire), the trailer rule in `STANDARDS.md` changes shape, or the emergency bypass (`git commit --no-verify`) starts producing wrong-trailer commits often enough to need the second surface after all.

# Automatic agent attribution: Execution Report

Date: 2026-12-31
Plan: `docs/artifacts/features/attribution/2026-12-31-auto-attribution-plan.md`
Spec: `docs/artifacts/features/attribution/2026-12-31-auto-attribution-design.md` (approved approach A: plugin env injection plus commit-msg hook rewrite, repo-only hook scope, strip-and-replace)
Branch: `feat/attribution` off `main` (base `199c474`, the `main` tip; `main` was 2 unpushed commits ahead of `origin/main` at branch time and still is). 5 commits ahead of `main` before this close-out commit; 7 ahead of `origin/main`, nothing pushed.

## Summary

Agent attribution trailers are now written by tooling from opencode session truth instead of hand-written by LLMs. Two pieces: `plugins/attribution/index.js` (68 lines, bare default export, node stdlib only, fail-soft at every level) hooks `ctx.shell.hook("create.before")`, resolves `event.env.OPENCODE_SESSION_ID` through `ctx.session.get` to the session's own `agent` and `model: { id, providerID }`, and injects one env var, `OPENCODE_ATTRIBUTION`, whose value is the exact canonical two-line trailer block. Child (subagent) sessions carry their own `OPENCODE_SESSION_ID`, so attribution reflects the actual committer. `.githooks/commit-msg` (91 lines now) keeps its existing Conventional Commits subject validation untouched and appends a rewrite block: when `OPENCODE_ATTRIBUTION` is set, it strips hand-written `Co-Authored-By`/`Agent-Role` lines from the trailer region (trailing blank-line-separated paragraphs whose lines are all `Key: value`; the subject paragraph is never part of it), preserves other trailers such as `Signed-off-by` in place, trims trailing blank lines, and appends the canonical block. Merge/Revert/fixup/squash subjects exit 0 before the rewrite runs. When the env var is absent (human commits, other repos, plugin failure, plugin not yet synced) the hook is a no-op and the repo behaves exactly as before. Two hermetic test suites (8 plugin checks, 10 hook checks) plus every repo gate pass. The plugin is installed at `~/.config/opencode/plugins/attribution/index.js` and loads in a fresh CLI process. One structure-review quick-fix landed (`d3e1544`, UPPER_SNAKE module constants, rename-only); one was declined with a recorded reason. Phase 2 candidate from the spec: a global `core.hooksPath` dispatcher to extend the trailer rewrite to other repos.

## Go-live note (dogfood)

The plugin is installed and loadable, but the opencode server process that ran this execution predates it, so `OPENCODE_ATTRIBUTION` is absent during this run and every commit on this branch carries hand-written trailers. The automation goes live after the next opencode restart; the first agent commit after that restart is the live dogfood check, and its `Co-Authored-By` and `Agent-Role` trailers must be hook-written by `.githooks/commit-msg` rather than hand-written. Phase 2 candidate from the spec: a global `core.hooksPath` dispatcher to extend the trailer rewrite to other repos.

## Branch and commits

| Hash | Task | Subject | Stats |
|---|---|---|---|
| `4f599f4` | bootstrap | docs(attribution): add design and plan | 2 files, +701 |
| `cd64f74` | 1 | feat(attribution): add session-truth env injector plugin | 2 files, +192 |
| `fa49ffc` | 2 | feat(attribution): rewrite commit trailers from session truth | 3 files, +165/-2 |
| `9e0a7a2` | 3 | docs(attribution): document automatic trailer tooling | 5 files, +12/-9 |
| `d3e1544` | structure review | style(attribution): use upper snake case for module constants | 1 file, +7/-7 |
| (this commit) | 4 (close-out) | docs(attribution): add execution report and choices records | this report, 4 decision records, 4 index rows |

Trailer hygiene: every commit carries the `STANDARDS.md` trailer pair, hand-written this run per the go-live note above, with the model that actually produced each commit: `4f599f4` is `Co-Authored-By: zai/GLM-5.3`, `Agent-Role: orchestrator`; `cd64f74` and `fa49ffc` are `zai/GLM-5.3`, `Agent-Role: executor`; `9e0a7a2` and `d3e1544` are `minimax/MiniMax-M3.1-Flash`, `Agent-Role: executor`; this close-out commit is `zai/GLM-5.3`, `Agent-Role: documenter`. Never credit a model or role that did not produce the commit; after the opencode restart the hook writes these from session truth.

Task 4 (sync, load probe, gates) produced no commit, by design: it changes only files outside every git repo (the sync target under `~/.config/opencode/plugins/`), verified by command output. The plan's four tasks are all accounted for; `d3e1544` is the structure-review quick-fix after the task loop, not a plan task. Nothing is pushed; the shipper tail (PR, merge question, tag, release) is explicitly deferred to the shipper after this report by the user's instruction: no PR, no push, no tag are part of this run.

## Files changed

Branch diff `199c474..d3e1544` (before this close-out commit): 12 files, +1070/-11.

Bootstrap `4f599f4` (2 files, +701): the frozen spec (+97) and plan (+604), written as untracked working-tree files and committed before Task 1 per the plan's branch note.

Task 1 `cd64f74` (2 files, +192):

- `plugins/attribution/index.js` (68 lines): `shortProvider` strips a trailing `-coding-plan` suffix; `canonicalModel` uppercases known acronyms (`glm` -> `GLM`), capitalizes all-lowercase tokens, leaves mixed-case ids unchanged, ignores the `variant` field; `trailerBlock` builds the two-line block; `setup` returns early on a malformed context and wraps every level in fail-soft try/catch.
- `plugins/attribution/test.mjs` (124 lines): hermetic smoke test (fake ctx, fake `session.get`, no opencode, no filesystem state, no network): injection from session truth, Flash casing, already-cased MiniMax id, no-session-id, missing agent/model, `session.get` failure, malformed ctx, bad events.

Task 2 `fa49ffc` (3 files, +165/-2):

- `.githooks/commit-msg` (+57/-2 net in that file): the attribution rewrite block appended after the subject validation, `sh` + `grep`/`sed`/`awk` only, per the plan's awk program with `"$msg_file"` substituted for `"$1"` (see Standardization review).
- `.githooks/pre-commit` (comment only): the P8 syntax-gate comment's plugin list gains `plugins/attribution/index.js` (precedent: `85f3e04` did the same when session-compact landed).
- `plugins/attribution/test-hook.mjs` (107 lines): hermetic hook test spawning the real hook via `sh` against temp message files with a controlled env: no-env cases unchanged, append, replace, orphaned-trailer repair, mixed paragraph with `Signed-off-by` kept, body prose quoting a trailer untouched, Revert subject skipped, rerun idempotence, bad subject rejected.

Task 3 `9e0a7a2` (5 files, +12/-9): `STANDARDS.md`, `AGENTS.md`, `opencode-install.md`, `CHANGELOG.md`, `README.md`; see Documentation updates.

Structure review `d3e1544` (1 file, +7/-7): rename-only in `plugins/attribution/test-hook.mjs`: module-level constants `hookPath` -> `HOOK_PATH`, `dir` -> `TMP_ROOT`. No behavior change; both suites re-verified green after the rename.

This close-out: this report, 4 new choices records under `docs/artifacts/choices/`, 4 new rows in `docs/artifacts/choices/index.md`. No source, hook, plugin, or catalog files change in this pass.

Out-of-repo changes (no commits, by design, per `2026-12-01-agent-config-outside-git`): `bin/skillctl sync` mirrored `plugins/attribution/` to `~/.config/opencode/plugins/attribution/`. The Task 4 sync ran before `d3e1544` landed, so the installed `test-hook.mjs` was one revision stale; this close-out re-ran `bin/skillctl sync --agent opencode` (59 synced) and the installed folder now matches the branch tip byte-for-byte. The runtime surface (`index.js`) was identical before and after, so the Task 4 load probe result was never affected. The 25 reported extras are the pre-existing external graphify skill copies, unchanged and out of scope.

## Standardization review

Both audits ran after the plan's task loop. doc-standardizer: PASS, no findings (kebab-case paths, AGENTS.md sections, `docs/artifacts/` layout, the CHANGELOG `[Unreleased]` entry, catalog rows, Conventional Commits hygiene, no invented version source, README freshness; it noted the report file was still pending at review time, which is this file). code-standardizer: 2 findings, both tagged quick-fix:

1. **APPLIED, commit `d3e1544`.** Module-level constants in `plugins/attribution/test-hook.mjs` renamed to UPPER_SNAKE (`hookPath` -> `HOOK_PATH`, `dir` -> `TMP_ROOT`), per the code-standardization member/constant ordering standard. Rename-only; both test suites re-verified green after it.
2. **DECLINED with reason, recorded not skipped.** Extracting a shared test-runner module (or switching to `node:test`) for the duplicated pass/fail runner in `plugins/attribution/test.mjs` and `test-hook.mjs`. Reason: repo precedent is that each plugin folder is self-contained and hand-rolls its own runner (`plugins/caveman/test.mjs`, `plugins/session-compact/test.mjs`); `bin/skillctl sync` mirrors `plugins/*/` wholesale, so a runner outside the folder would not be installed; the plan prescribed both test files and the verification commands `node plugins/attribution/test.mjs` and `node plugins/attribution/test-hook.mjs` verbatim; and ponytail/YAGNI says two short runners in one folder is cheaper than a shared module. Durable record: `docs/artifacts/choices/2026-12-31-plugin-test-runner-self-contained-decision.md`.

Recorded observations and defaults taken during the tasks (none blocking; the frozen spec and plan are not edited, per `2026-10-21-frozen-spec-not-amended-decision`):

1. The commit-msg hook names the message file `msg_file="$1"`, so the plan's awk block uses `"$msg_file"` instead of `"$1"`; the plan explicitly allows this substitution.
2. The hook file was written atomically (temp file plus `mv`) because a concurrent git commit during the parallel wave must never read a half-written hook.
3. `agents/README.md` was left unchanged in the Task 3 catalog sweep: its only `session-compact` hit is prose about the compaction boundary, not a plugin enumeration, so the plan's "add a row where a hit enumerates plugins" rule produced no change there.
4. `STANDARDS.md` keeps its own sentence style for the three-plugin Stack sentence (the plan said "in the sentence's existing style"); `AGENTS.md` uses the plan's exact old/new strings for its three edits.
5. Trailer values in this run vary with the model that actually produced each commit (`zai/GLM-5.3` on the first two executor commits, `minimax/MiniMax-M3.1-Flash` on the later ones), per the STANDARDS.md rule "never credit a model or role that did not produce the commit". After the opencode restart the hook writes them from session truth.
6. `opencode-install.md` step 9: the trailer-rewrite note was placed before the trailing "Emergency bypass" sentence, so the bypass stays the closing note.
7. Task 3 review nit, non-blocking: the CHANGELOG bullet begins `- Added:` under the `### Added` heading; the plan prescribed that exact string, so it was left as is.

## Documentation updates

- `STANDARDS.md`: the Commit messages `Agent attribution:` paragraph gained the tooling sentence (the `attribution` plugin injects `OPENCODE_ATTRIBUTION`; the tracked `commit-msg` hook strips hand-written `Co-Authored-By`/`Agent-Role` lines and appends the canonical block; agents need not hand-write them; hand-written ones are replaced); the enforcement sentence now reads "commit-msg for Conventional Commits and agent attribution"; the Stack section names three plugins and adds `plugins/attribution/` (commit attribution env injector); the layout tree's `plugins/` parenthetical matches.
- `AGENTS.md`: Stack sentence now reads "three minimal opencode plugins" naming `plugins/attribution/index.js` (commit attribution env injector); the file-layout tree's `plugins/` line carries the same parenthetical; the git-section Agent attribution line gained the tool-written-trailers sentence.
- `opencode-install.md`: the plugin registration section gained the `attribution` auto-discovery paragraph (`bin/skillctl sync` drops it at `~/.config/opencode/plugins/attribution/index.js`, no config entry; the commit-msg hook from step 9 consumes the env var); step 9 gained the trailer-rewrite note with human commits untouched, placed before the emergency-bypass closing sentence.
- `CHANGELOG.md`: one `### Added` bullet under `## [Unreleased]` describing the plugin, the env var, and the hook rewrite (the plan's exact string, including the `- Added:` bullet prefix).
- `README.md`: the `## Layout` tree's `plugins/` parenthetical now reads "caveman mode injector, session-compact compaction tool, attribution env injector".
- `agents/README.md`: unchanged, by the plan's own sweep rule (prose hit, not a plugin enumeration; observation 3 above).
- **No skill-table rows owed, by design.** The branch adds a plugin, not a skill, an agent, or a command, so the `README.md` `## Skills` table, the `AGENTS.md` `## Current skills` table, `external-skills.md`, and every `## Commands` section need no row. The plugin's catalog surfaces are the Stack bullets, the layout trees, the install doc, and the changelog, all updated above.
- **README freshness check (re-read `README.md` against the branch diff): accurate, no edits needed.** The only stale surface was the Layout `plugins/` parenthetical, already fixed by Task 3's `9e0a7a2`. The Skills and Agents tables correctly carry no new rows (no new skill or agent). The quick-install command `bin/skillctl sync --agent opencode` exists as documented and was traced by running it this close-out. Line 3's "plugins in one repo" and line 5's plugin sentence stay truthful with three plugins. No path, command, or description went stale.
- **This close-out adds no changelog line:** the feature already has its `### Added` bullet from `9e0a7a2`; a second bullet would duplicate it. The report and the choices records are close-out documentation, recorded here and in `docs/artifacts/choices/`.

## Verifier output

All evidence observed this run; the documenter independently re-ran every cheap gate at close-out (same results).

```
node plugins/attribution/test.mjs        -> 8 "ok" lines + "all plugin checks passed", exit 0
node plugins/attribution/test-hook.mjs   -> 10 "ok" lines + "all hook checks passed", exit 0
node --input-type=module --check
  < plugins/attribution/index.js         -> silent, exit 0
sh -n .githooks/commit-msg               -> clean, exit 0
bin/skillctl check                       -> 0 fail, 4 warn
                                            (the 4 C7 warnings about unreferenced commands
                                            are pre-existing on main, not this branch's)
bin/skillctl sync --agent opencode       -> 59 synced, no errors;
                                            SYNCED /home/ruben/.config/opencode/plugins/attribution
test -f ~/.config/opencode/plugins/
  attribution/index.js                   -> present
opencode plugin list | grep -i
  attribution                            -> "attribution  local
                                            /home/ruben/.config/opencode/plugins/attribution"
                                            (plugin loads in a fresh CLI process)
git config core.hooksPath                -> .githooks
git status --porcelain                   -> empty (before and after the sync, and at close-out)
printenv OPENCODE_ATTRIBUTION            -> unset in the live session
                                            (the running server process predates the plugin)
```

The awk in this environment is mawk 1.3.4 20240123 and the hook block was verified under it (both test suites spawn the real hook through `sh`).

Close-out re-check by the documenter: `bin/skillctl sync --check` reported `STALE /home/ruben/.config/opencode/plugins/attribution` because the Task 4 sync predated the style quick-fix `d3e1544`; re-running `bin/skillctl sync --agent opencode` (59 synced) made the installed folder byte-identical to the branch tip (`diff -q` clean on all three files). Out-of-repo, no commit. The 25 `EXTRA` entries are the pre-existing external graphify skill copies, unchanged.

Hygiene on `cd64f74`, `fa49ffc`, `9e0a7a2`, `d3e1544`: Conventional Commits subjects, the trailer pair as recorded above, pathspec commits of exactly each task's file set, pre-commit hooks ran (not bypassed), no em-dashes in any committed file.

## Skills loaded

- None beyond the repo's own conventions. The plan and spec were authoritative for every task: the plan carries the exact file contents, verification commands, and commit messages, so no executor needed a skill load. No ponytail deferrals were recorded by the executors.
- This documenter pass worked from the repo's own conventions: `AGENTS.md`, `STANDARDS.md`, and the project-standardization artifacts reference (`skills/rubens-project-standardization/references/artifacts.md`, read directly, not via a skill load).
- `pr-description`, `release-description`: not loaded; no PR and no release in this run (deferred to the shipper per the user's instruction).

## ponytail: deferrals

- Nothing in the feature's shipped scope was deferred. The mechanism is minimal: one plugin folder with one 68-line injector, one env var carrying a finished string (all logic testable in node, the hook stays a dumb append), one awk block appended to an existing hook, two hermetic test files, one sync run.
- Spec non-goals deferred by design, not by this run: no global `core.hooksPath` dispatcher (phase 2 candidate), no downstream template changes in `skills/rubens-project-standardization/` (downstream projects keep the manual convention), no Claude Code support (plugins are opencode-only), no validation of human commits, no state files on disk (the env var is the only channel).
- No override maps for providers or models: an explicit override is to be added only when a real provider or model id ever needs one.

## Unverified items

- **Live env injection into a real commit (the dogfood check).** The plugin is installed and loadable, but the running opencode server process predates it, so `OPENCODE_ATTRIBUTION` was absent for every commit on this branch. The first agent commit after the next opencode restart must carry hook-written `Co-Authored-By` and `Agent-Role` trailers; if it does not, the dogfood check fails and the plugin load path needs re-audit. See the Go-live note.
- **The phase 2 global dispatcher** (a global `core.hooksPath` dispatcher extending the trailer rewrite to other repos) is a spec candidate, not built, not planned.
- Machines that sync later need an opencode restart after syncing: plugins load at startup. This machine already lists `attribution` with no load failure, so the plugin is live here after restart.
- The hook's awk block was verified under mawk 1.3.4 only. The program uses POSIX awk features (`tolower`, `sub`, associative arrays, END block), but gawk/busybox awk runs were not part of this run's verification.

## Dispatch Log

- Bootstrap: the orchestrator committed the frozen spec and plan (`4f599f4`).
- Task 1 (attribution plugin) and Task 2 (commit-msg hook rewrite): dispatched as one parallel wave (disjoint file sets, both `Depends: none`), executors landed `cd64f74` and `fa49ffc`. Commit path isolation was enforced with explicit pathspecs. Reviewer verdict PASS on first pass for both.
- Task 3 (documentation): dispatched executor + reviewer, PASS (one non-blocking nit: the CHANGELOG bullet's `- Added:` prefix, plan-prescribed, left as is). Executor landed `9e0a7a2`.
- Task 4 (sync, load probe, gates): dispatched executor; no repo change, so no commit and no code review; all gates green (verifier output above).
- Structure review: doc-standardizer PASS; code-standardizer 2 quick-fix findings, 1 applied (`d3e1544`, rename-only, both suites re-verified) and 1 declined with reason (see Standardization review).
- Documenter: this dispatch (execution report, choices records, index rows).
- No task was self-implemented by the orchestrator. No oracle escalation was needed: zero verification failures and zero reviewer rejections across the run.

## Choices

Candidate ledger: 16 candidates enumerated from the run material (the orchestrator's numbered list plus the spec's decisions, rejected approaches, and executor default-notes). 15 fold into 4 decision records; 1 is skipped with a named disqualification. No existing registry entry is superseded: the new records extend the 2026-10-21 caveman plugin precedents (auto-discovery, `index.js`, bare default export, hermetic smoke tests), compose with `2026-12-30-session-compact-boundary-decision` (third plugin in the same pattern), and restate `2026-12-01-skills-repo-unversioned-decision` as a facet without contradicting it.

| # | Candidate (facet) | Record |
|---|---|---|
| 1 | Approach A: plugin env injection plus commit-msg hook rewrite, over command-string rewriting (B) and validation-only (C) | 2026-12-31-attribution-env-injection-decision.md |
| 2 | Hook scope limited to this repo; a global `core.hooksPath` dispatcher deferred to phase 2 | 2026-12-31-attribution-scope-and-rollout-decision.md |
| 3 | Wrong hand-written trailers are stripped and replaced, not validated or rejected | 2026-12-31-attribution-env-injection-decision.md |
| 4 | Single env var `OPENCODE_ATTRIBUTION` carries the exact two-line trailer block; no state files on disk | 2026-12-31-attribution-env-injection-decision.md |
| 5 | Provider short name = providerID minus a trailing `-coding-plan` suffix; no override map | 2026-12-31-attribution-trailer-contract-decision.md |
| 6 | Model casing: acronyms uppercased, all-lowercase tokens capitalized, mixed-case ids unchanged, the variant field ignored | 2026-12-31-attribution-trailer-contract-decision.md |
| 7 | `Agent-Role` carries the session agent id verbatim | 2026-12-31-attribution-trailer-contract-decision.md |
| 8 | Trailer region = trailing blank-line-separated paragraphs whose lines are all `Key: value`; the subject paragraph is never part of it | 2026-12-31-attribution-trailer-contract-decision.md |
| 9 | Non-agent trailers such as `Signed-off-by` are preserved in place | 2026-12-31-attribution-trailer-contract-decision.md |
| 10 | Plugin is fail-soft at every level; a missing env var degrades to today's behaviour | 2026-12-31-attribution-env-injection-decision.md |
| 11 | Plugin loads via opencode auto-discovery after `bin/skillctl sync`, with no config entry | 2026-12-31-attribution-scope-and-rollout-decision.md |
| 12 | Load verification via the `opencode plugin list` CLI probe; live end-to-end deferred to the first commit after the next opencode restart | 2026-12-31-attribution-scope-and-rollout-decision.md |
| 13 | Repo stays unversioned: no version bump, no tag, no release; the CHANGELOG `[Unreleased]` entry is the only version-surface record (facet; the property itself is the standing `2026-12-01-skills-repo-unversioned-decision`) | 2026-12-31-attribution-scope-and-rollout-decision.md |
| 14 | Parallel wave for Tasks 1 and 2 with explicit commit pathspecs to keep commits path-isolated | skipped: not a choice made by this run (disqualification: the one-wave dispatch is the plan's own parallel-readiness property, and the pathspec-commit discipline for parallel waves is already codified in `agents/executor.md`, `agents/orchestrator.md`, and `commands/execute-plan.md` from the 2026-09-24 commit-race-hardening run; this run applied the standing rule, it did not choose it) |
| 15 | Code-standardizer quick-fix 1 applied (UPPER_SNAKE module constants); quick-fix 2 (shared test runner) declined in favour of per-plugin self-contained runners and the plan's verbatim test files | 2026-12-31-plugin-test-runner-self-contained-decision.md |
| 16 | `agents/README.md` left unchanged (prose hit, not a plugin enumeration) | 2026-12-31-attribution-scope-and-rollout-decision.md |

Records written (all status active, all dated 2026-12-31, all with their `docs/artifacts/choices/index.md` rows):

- `docs/artifacts/choices/2026-12-31-attribution-env-injection-decision.md` (facets 1, 3, 4, 10)
- `docs/artifacts/choices/2026-12-31-attribution-trailer-contract-decision.md` (facets 5-9)
- `docs/artifacts/choices/2026-12-31-attribution-scope-and-rollout-decision.md` (facets 2, 11, 12, 13, 16)
- `docs/artifacts/choices/2026-12-31-plugin-test-runner-self-contained-decision.md` (facet 15)

## Versioning

No bump. The repo is unversioned on purpose (`2026-12-01-skills-repo-unversioned-decision`): `AGENTS.md` declares no `### Versioning` section and no canonical version source, so the close-out ship-bump step skips ("unversioned/no bump"), no tag, no release notes, no `.release-notes.md`. The `CHANGELOG.md` `[Unreleased]` entry from `9e0a7a2` is the only version-surface record of this change. No PR and no push: the user explicitly deferred both to the shipper after this report.

## Spec/plan not modified

The frozen spec and plan are untouched since `4f599f4` committed them (`2026-10-21-frozen-spec-not-amended-decision` honored). The defaults and observations recorded above (the `msg_file` substitution the plan explicitly allows, the atomic hook write, the agents/README.md sweep classification, the STANDARDS.md sentence style, the per-commit trailer model variance, the install-doc note placement) are recorded here and in the choices records, not edited back into the plan. This report plus the four choices records are the only close-out artifacts in `docs/artifacts/` for this feature.

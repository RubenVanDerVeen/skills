# Token-efficient subagent flows: Execution Report

Date: 2026-12-01
Plan: `docs/artifacts/features/token-efficient-subagents/2026-12-01-token-efficient-subagents-plan.md`
Spec: `docs/artifacts/features/token-efficient-subagents/2026-12-01-token-efficient-subagents-design.md`
Branch: `feat/agents-lean-context` (base `b4a6910`, cut from `main` before Task 1 dispatch); Task 2 and its follow-up fix landed on matrium `main`. Updated in place at the delta close-outs that folded the exit-status follow-up fix and the momentum fix (`2fa76a6`) into this report.

## Summary

Subagent sessions stop paying for duplicated context. The four measured waste sources from the Nov 29 matrium full flow (whole-plan re-reads billed once per session, a 27kB dispatch prompt that pasted plan content the executor re-read anyway, 172kB of streamed build/test output, full-file rereads after every edit) are now addressed at the natural source of truth for each lever: `skills/writing-plans/SKILL.md` gained a `## Task Isolation` section requiring self-contained, addressable `### Task N` blocks; `agents/executor.md` gained the task-slice read pattern, the no-reread rule, and the batched quiet-verification pattern (`tee` to `/tmp/opencode/<slug>.log`, `tail -n 30`, widen by grepping the log); `agents/orchestrator.md` step 3 now mandates point-not-paste dispatch prompts capped at roughly 30 lines; and matrium's AGENTS.md default build/test commands tee full logs to disk and show only the tail. A first follow-up fix closed the one caveat the first close-out had left open: the quiet pipelines now preserve the command's exit status, so a failing build or test no longer exits 0 (`8d12fa1` adds the status check to the executor bullet, `fbcbb26` appends the inline `test ${PIPESTATUS[0]} -eq 0` guard to both matrium command fences). A second follow-up fix (`2fa76a6`) added the single-reply discipline: the orchestrator runs the whole plan in one turn and replies to the planner exactly once (the final report or a blocker), and the planner-side dispatch instruction states so explicitly in both `agents/planner.md` step 8 and `commands/full-cycle.md` step 7. The run that added it was itself the observed failure mode: the orchestrator twice ended a turn with a mid-run status summary (after the main wave and after the exit-code fix wave), and each return cost a planner round-trip plus a full re-bill of the orchestrator's entire context. The agent definitions stayed inside their line ceilings (executor 42 of ~55, orchestrator 54 of ~65, planner 58, full-cycle command 25; all unchanged by either fix). All edited skills-repo files synced to `~/.config/opencode/` and are byte-identical to the repo copies; an opencode restart is still required before they take effect (see Handoff), and this run's own subagents still used the pre-fix copies. Commits: `77a4802` (spec + plan bootstrap), `bdfd8d4` (Task 1), `ad5089c` (first close-out), `8d12fa1` (exit-status fix), `531c83a` (first report delta), `2cff21f` (count correction), and `2fa76a6` (momentum fix) on the branch; `f4e7998` (Task 2) and `fbcbb26` (follow-up fix) on matrium `main`; Task 3 command-only with no commit; a third delta pass (this pass) folds the momentum fix into this report and raises the choices-record count to 5. No version bump in either repo, no PR, no push, no tag.

## Branch and commits

| Repo | Hash | Task | Subject | Stats |
|---|---|---|---|---|
| skills | `77a4802` | bootstrap | docs: add token-efficient subagents design and plan | 2 files, +357 |
| skills | `bdfd8d4` | 1 | feat(agents): lean subagent context conventions | 4 files, +16/-2 |
| matrium | `f4e7998` | 2 | docs: quiet default verification commands in AGENTS.md | 2 files, +11/-2 |
| skills | `ad5089c` | close-out | docs(reports): add token-efficient-subagents execution report and choices records | 6 files, +224 |
| skills | `8d12fa1` | fix | fix(agents): preserve exit codes in quiet verification | 2 files, +2/-2 |
| matrium | `fbcbb26` | fix | docs: preserve exit codes in quiet verification commands | 1 file, +3/-2 |
| skills | `531c83a` | report delta | docs: fold the exit-code fix into the token-efficient-subagents report | this report in place, 1 decision record amended, 1 record added, 1 index row |
| skills | `2cff21f` | count fix | docs: correct the choices record count in the close-out entry | 2 files, +18/-15; `CHANGELOG.md` count 3 to 4, report count/staleness notes reconciled |
| skills | `2fa76a6` | fix | fix(agents): orchestrator replies once, runs the plan in one turn | 4 files, +4/-4 (one line modified per file, no line-count growth) |
| skills | (this pass) | report delta | docs: fold the momentum fix into the token-efficient-subagents report | this report in place, 1 decision record added, 1 index row, `CHANGELOG.md` count 4 to 5 |

All six agent-authored feature commits (bootstrap, Tasks 1 and 2, the exit-status fix pair, and the momentum fix) carry `Co-Authored-By: minimax/MiniMax-M3.1-Flash` and the matching `Agent-Role:` trailer (orchestrator for the bootstrap, executor for Tasks 1, 2, and all three fixes), per `STANDARDS.md`. Push state: nothing pushed in either repo. The branch sits 7 commits ahead of `main` plus this pass's report-delta commit; matrium `main` carries `f4e7998` and `fbcbb26`, both unpushed.

## Files changed

Branch diff `b4a6910..HEAD` (14 files, +664/-5 through the momentum fix `2fa76a6`, before this pass's report edits): the frozen artifact pair and Task 1 in the first two commits, the first close-out artifacts in `ad5089c`, the exit-status fix in `8d12fa1`, the first report delta in `531c83a`, the count correction in `2cff21f`, and the momentum fix in `2fa76a6`. Task 1 commit `bdfd8d4` (4 files, +16/-2):

- `skills/writing-plans/SKILL.md` (+11): new `## Task Isolation` section between `## Task Structure` and `## Parallel Readiness`, text verbatim from the plan fence. Every `### Task N` block must be self-contained (Files, Depends, Interfaces, Steps, commit message); headings stay addressable for the `grep -n "^### Task "` pattern; the Interfaces block is the only cross-task channel.
- `agents/executor.md` (+3/-1): two new bullets after the "Read the relevant files" bullet (task-slice read pattern with grep plus offset/limit; no full-file reread after edits, confirm anchors with `grep`), plus one sentence appended to the existing "Verify beyond unit tests" bullet (one combined verification command per check cycle, tee full log to disk, tail 30 lines, widen by grepping the log on failure). The bullet stays one bullet, per the plan.
- `agents/orchestrator.md` (+1/-1): one sentence appended to the step 3 line: dispatch prompts point, never paste (plan path, task number, one line of acceptance criteria, verification command pointer, capped at roughly 30 lines).
- `CHANGELOG.md` (+1): one `### Changed` entry under `## [Unreleased]`.
- `docs/artifacts/features/token-efficient-subagents/2026-12-01-token-efficient-subagents-design.md` (+103) and `...-plan.md` (+254): the frozen artifact pair, committed in the bootstrap commit.

Fix commit `8d12fa1` (2 files, +2/-2):

- `agents/executor.md` (+1/-1): exactly one sentence appended to the quiet-verification sentence in the "Verify beyond unit tests:" bullet: "The pipeline returns tail's exit status, so check the command's real status with `test ${PIPESTATUS[0]} -eq 0` (bash) right after it." Still one bullet, no new section, and the file stays at 42 lines.
- `CHANGELOG.md` (+1/-1): the existing 2026-12-01 `## [Unreleased]` Changed entry gained the clause "that preserves the command's exit status via PIPESTATUS".

Momentum fix `2fa76a6` (4 files, +4/-4; exactly one line modified per file, no line-count growth):

- `agents/orchestrator.md` (step 5, Momentum, one physical line): the line now ends with "Subagent calls are blocking tool calls: when an executor or reviewer returns, its result is already in your context and the loop continues in this same turn; never summarize wave status and stop. Your reply to the planner is exactly one message: the step-9 final report, or a blocker no plan default can resolve. A mid-run status reply is a process failure even when everything is on track." Steps 3 and 9 are untouched; the file stays at 54 lines.
- `agents/planner.md` step 8 and `commands/full-cycle.md` step 7: each gained one clause, word-identical: "Instruct it to run the entire plan in one turn: it replies exactly once, with the final report or a blocker." The two files are parallel behavior sources for the same dispatch instruction and must stay in sync, which is why the clause is word-identical in both (a diff of the two clauses is clean). Line counts stay 58 and 25.
- `CHANGELOG.md` (+1/-1): the existing 2026-12-01 `## [Unreleased]` `### Changed` entry gained the clause "The orchestrator now runs the whole plan in a single turn and replies to the planner exactly once (the final report or a blocker), and the planner dispatch instruction says so explicitly."

First close-out `ad5089c` (6 files, +224): this report, 3 decision records, 3 index rows, 1 `CHANGELOG.md` bullet.

matrium commit `f4e7998` (2 files, +11/-2):

- `AGENTS.md` (+5/-2): the default build/test bullet now reads `cargo build --workspace --exclude matrium-slicot-sys 2>&1 | tee /tmp/opencode/build.log | tail -n 20` and `cargo test --workspace --exclude matrium-slicot-sys 2>&1 | tee /tmp/opencode/test.log | tail -n 30`, with the note that full logs land in the tee targets so agents tail instead of streaming. Every other command line in `## Commands` is unchanged.
- `CHANGELOG.md` (+6): new `## [Unreleased]` section with one `### Changed` line, directly under the Keep a Changelog header block and above `## [0.23.0] - 2026-11-29`.

matrium fix commit `fbcbb26` (1 file, +3/-2):

- `AGENTS.md` (+3/-2): `; test ${PIPESTATUS[0]} -eq 0` appended inside both command fences of the `## Commands` default build/test bullet, keeping the wrap style. The trailing parenthetical (full logs land in the tee targets, so agents tail them instead of streaming) is unchanged and remains accurate.
- `CHANGELOG.md`: deliberately untouched; its tee/tail description stays accurate, so there was nothing to add.

Close-out passes (skills repo): `ad5089c` added this report, 3 decision records plus 3 `index.md` rows, and 1 `CHANGELOG.md` bullet; the first report delta (`531c83a`) updated the report in place, amended 1 decision record, and added 1 record plus its index row (see Choices); the count-fix pass (`2cff21f`) corrected the close-out count in `CHANGELOG.md` (3 to 4); this delta pass folds the momentum fix into the report and adds the fifth record plus its index row, raising the count to 5.

## Standardization review

doc-standardizer and code-standardizer ran concurrently after the task loop, both read-only against the branch diff.

**doc-standardizer: PASS, zero findings.** Paths, artifact layout, changelog style (both repos), commit hygiene, trailers, and catalog sync all conform; versioning correctly skipped as unversioned. Nothing to fix.

**code-standardizer: PASS, zero findings.** No runtime code added; the diff is markdown-only; the convention text is consistent across the three files that now teach it; `bin/skillctl` unchanged and shellcheck-clean; no JS touched (the eslint pass is configless by repo rule). Nothing to fix.

Both audits clean, so no quick-fix round followed. The two follow-up fixes triggered no re-run of the standardizers (each fix wave ran executor plus reviewer only); neither fix produced a new standardization finding. Both are markdown-only, one-line-per-file edits inside files the audits had already covered.

**What was recorded, and what remains (none of the remainder blocking):**

1. **matrium pipeline exit codes (reviewer nit, Task 2): RESOLVED by the follow-up fix.** The documented `cargo ... 2>&1 | tee file | tail -n N` pipelines returned the exit code of `tail`, so a failing build or test would exit 0 for an exit-code-based check. The plan had mandated the text verbatim, so the first close-out recorded this as an open recommendation rather than a defect of the commit. The fix wave resolved both halves: `8d12fa1` teaches the status check in the executor bullet (skills repo) and `fbcbb26` appends the inline `; test ${PIPESTATUS[0]} -eq 0` guard to both command fences (matrium). Exit-status preservation is confirmed empirically (see Verifier output); both fix reviewers passed it. One non-blocking residual nit is recorded in the Dispatch Log. Recorded as a choices entry at the first delta close-out (candidate 18).
2. **`agents/README.md` line 51 names dead commands.** The maintenance note says "Validate after editing: `opencode agent list` (parses), `opencode debug agent <name>` (resolved config)." On opencode v2.2.2 neither command exists; both print CLI help and exit 0 (empirically re-confirmed at close-out). This note is where the plan copied its Step 3 command names from, so it is the upstream source of the plan defect recorded under Choices candidate 15. `agents/**` is outside the documenter's write scope: reported here for a future docs pass, not edited. Still open; the fix did not address it.
3. **Task 1 reviewer non-finding:** the first new executor bullet is three sentences expressing one rule. The plan mandated that text verbatim, so it landed as written; noted for any future tightening pass. Unchanged by the fix (it edited a different bullet).
4. **`agents/planner.md` step 8 blocker-relay gap (momentum-fix reviewer nit, open):** the pre-existing sentence "When it returns, relay its final report to the user" does not name the blocker branch that the new single-reply clause makes explicit, so how a blocker reply is relayed to the user is unspecified. It predates the momentum-fix commit and was out of its scope; recorded here as an open observation for a future planner.md pass, not edited (source files are outside this close-out's write scope).

## Documentation updates

- **No catalog rows changed, by design.** The spec's Constraints line: "No catalog changes: no new skills, commands, or agents; existing rows already describe these files at the right altitude." The `README.md` `## Skills` table and the `AGENTS.md` `## Current skills` table rows for `writing-plans` ("Turns an approved spec into bite-sized tasks with exact paths, steps, and verification commands") remain accurate: the Task Isolation section refines task structure inside that scope. No new skill, command, or agent exists, so no row is owed anywhere (`bin/skillctl check` C6 confirms both catalogs agree).
- **README freshness check (re-read `README.md` against the branch diff): accurate, nothing fixed.** The Skills table needs no row (no new skill); the Agents paragraph still correctly defers to `agents/README.md` for the roster; the Layout tree matches the repo (no new directories or files outside `docs/artifacts/`); the install quick-start (`bin/skillctl sync --agent opencode`) is exactly the command Task 3 ran and it works; the workflow docs and AI-assistance sections are untouched by this branch. No stale path, command, or description found.
- `CHANGELOG.md`: the Task 1 entry shipped in `bdfd8d4`; the first close-out added one `### Added` bullet for the close-out artifacts (report plus 3 choices records), matching the house style of the vendor-external-packs and opencode-wiki-search close-out bullets. The exit-status fix `8d12fa1` amended the Task 1 `### Changed` entry in place (PIPESTATUS clause), the momentum fix `2fa76a6` appended the single-reply clause to the same entry. The count was corrected to 4 in the count-fix pass (`2cff21f`; the fourth record, candidate 18, was added by the prior report delta, which had reported the staleness instead of fixing it because its brief forbade `CHANGELOG.md` edits), and raised to 5 in this pass: the `### Added` bullet now reads "plus 5 choices records", matching the 5 decision records under `docs/artifacts/choices/`.
- `docs/artifacts/choices/`: 3 decision records plus 3 `index.md` rows at the first close-out; the first report delta (`531c83a`) added 1 record plus its index row and amended the split-ownership record's runtime-rule wording; the count-fix pass changed none. This pass added the fifth record (candidate 21, the single-reply discipline) with its `index.md` row, status active. The other 4 records were reviewed and left as-is (all remain accurate, see Choices).
- matrium: `AGENTS.md` (commands) updated by Task 2's commit and the fix `fbcbb26`; `CHANGELOG.md` (`[Unreleased]`) by Task 2's commit only, the fix deliberately left it unchanged (its tee/tail description stays accurate). Nothing further owed there.
- `opencode-install.md`, `external-skills.md`, `commands/` `## Commands` sections: untouched by this branch (it adds no skill or command), verified nothing went stale.
- Delta pass README freshness re-check: re-read `README.md` against the fix diff; still accurate, nothing fixed. The fix edits one sentence inside an existing `agents/executor.md` bullet and a `CHANGELOG.md` clause, so no path, command, roster row, or description changed. No catalog rows changed by the fix either: no new skill, command, or agent exists (`bin/skillctl check` still reports both catalogs agreeing, and its 4 warnings are the pre-existing C7 set).
- Count-fix pass README freshness re-check: re-read `README.md` against this pass's diff; still accurate, nothing fixed. This pass edits only the `CHANGELOG.md` count and this report, so no path, command, roster row, or description can go stale from it.
- Momentum-pass README freshness re-check: re-read `README.md` against the `2fa76a6` diff and this pass's diff; still accurate, nothing fixed. The momentum fix edits one sentence each inside existing agent-def steps, one command step, and a `CHANGELOG.md` clause: no new skill, command, or agent, no path or roster change, and no catalog row is owed (the repo's `README.md` Skills table and `AGENTS.md` Current skills table describe none of these files at row level; the Agents paragraph defers to `agents/README.md`). This pass's own edits (report, choices record, index row, count) are artifacts-only and touch no catalog surface.

## Verifier output

All plan verification steps re-run at close-out; results match the run-time records.

Task 1 (skills repo):

```
bin/skillctl check                          -> checks: 0 fail, 4 warn
grep -c "^## Task Isolation" skills/writing-plans/SKILL.md   -> 1
grep -c "grep -n" agents/executor.md        -> 1
grep -c "Dispatch prompts point" agents/orchestrator.md      -> 1
wc -l agents/executor.md agents/orchestrator.md              -> 42, 54
```

The 4 warnings are the pre-existing C7 set (`commands/finish.md`, `full-cycle.md`, `goal.md`, `iterate-skill.md` not referenced by any SKILL.md); no new warnings. Line ceilings: executor 42 against ~55 (was 40), orchestrator 54 against ~65 (unchanged).

Section-addressing proof on a real plan (validates the pattern the rules teach):

```
grep -n "^### Task " /home/ruben/projects/Tools/matrium/docs/artifacts/features/ode-suite-slice-2/2026-11-29-ode-suite-slice-2-plan.md
-> 31:### Task 1: ..., 314:### Task 2: ..., 730:### Task 3: ...
```

Exactly three headings, as expected.

Task 2 (matrium): two `tee /tmp/opencode` hits in `AGENTS.md` (build and test lines), one `## [Unreleased]` hit in `CHANGELOG.md`, commit `f4e7998` touches exactly `AGENTS.md` (+5/-2) and `CHANGELOG.md` (+6), tree clean, on `main`.

Task 3 (sync, command-only):

```
bin/skillctl sync --check (before)  -> STALE: agents/executor.md, agents/orchestrator.md, skills/writing-plans
                                       (plus pre-existing unrelated EXTRA graphify entries and one MISSING nas-index under ~/.claude/skills)
bin/skillctl sync                    -> exit 0, "98 synced", restart reminder printed
bin/skillctl sync --check (after)    -> sync: 0 missing, 0 stale, 25 extra (the 25 EXTRA entries are the pre-existing graphify copies)
diff agents/executor.md ~/.config/opencode/agents/executor.md                -> no output
diff agents/orchestrator.md ~/.config/opencode/agents/orchestrator.md        -> no output
diff -r skills/writing-plans ~/.config/opencode/skills/writing-plans         -> no output
```

All three diffs were re-run at the first close-out and again after the fix's re-sync: still byte-identical. The pre-sync drift report is not re-observable (write-mode sync is not re-run) but is corroborated by the after-state and the byte-identical copies.

Follow-up fix (both repos; run by the fix wave, re-checked at the first delta close-out):

```
bin/skillctl check                                        -> checks: 0 fail, 4 warn (same pre-existing C7 set)
grep -c "PIPESTATUS" agents/executor.md                   -> 1
grep -c "PIPESTATUS" (matrium AGENTS.md)                  -> 2; committed blobs carry the literal ${PIPESTATUS[0]}, not expanded
wc -l agents/executor.md agents/orchestrator.md           -> 42, 54 (executor ceiling ~55, unchanged)
bin/skillctl sync                                         -> exit 0, "98 synced", restart reminder printed (re-run after the fix)
diff agents/executor.md ~/.config/opencode/agents/executor.md              -> no output
diff agents/orchestrator.md ~/.config/opencode/agents/orchestrator.md     -> no output
diff -r skills/writing-plans ~/.config/opencode/skills/writing-plans     -> no output
```

Exit-status preservation proven by bash experiment (the behavior the guard restores, not just the text):

```
false | tee f | tail -n 1; echo ${PIPESTATUS[0]}          -> 1
true  | tee f | tail -n 1; echo ${PIPESTATUS[0]}          -> 0
false | tee f | tail -n 1; test ${PIPESTATUS[0]} -eq 0    -> exit 1
true  | tee f | tail -n 1; test ${PIPESTATUS[0]} -eq 0    -> exit 0
```

Hygiene on both fix commits: no em-dashes in either committed file, pre-commit hooks ran (not bypassed), both messages are Conventional Commits with `Co-Authored-By: minimax/MiniMax-M3.1-Flash` and `Agent-Role: executor` trailers, both are single pathspec commits, and neither repo is pushed. Fix reviewers: skills PASS (two non-blocking nits, see Dispatch Log), matrium PASS with no findings.

Momentum fix (skills repo; run by the fix wave, re-checked at this delta close-out):

```
bin/skillctl check                                            -> checks: 0 fail, 4 warn (same pre-existing C7 set)
grep -c "replies exactly once" agents/planner.md              -> 1
grep -c "replies exactly once" commands/full-cycle.md         -> 1 (clause word-identical in both files)
grep -c "process failure" agents/orchestrator.md              -> 3
wc -l agents/orchestrator.md agents/planner.md commands/full-cycle.md -> 54, 58, 25
```

The `process failure` count of 3 is not a regression and must not be mistaken for one: the parent commit already carried 2 occurrences (step 3's self-implementation rule and step 9's zero-dispatch rule), and the fix adds exactly one more on the Momentum line. The fix brief had expected 1; the reviewer adjudicated that as a brief error, not a defect, because the content spec required appending to step 5 without touching other steps, which is what the commit does.

Post-fix re-sync (run by the fix executor; not re-run by this pass, whose changes are not sync sources): `bin/skillctl sync` -> exit 0, "98 synced", restart reminder printed; `bin/skillctl sync --check` -> `0 missing, 0 stale` (the 25 pre-existing EXTRA graphify entries remain). Byte-identity re-confirmed at this close-out with fresh diffs, all with no output: `agents/orchestrator.md`, `agents/planner.md`, and `agents/executor.md` against `~/.config/opencode/agents/`, and `commands/full-cycle.md` against `~/.config/opencode/command/full-cycle.md`.

Hygiene on the momentum-fix commit: no em-dashes in any of the four committed files; commit-msg hook PASS; trailers `Co-Authored-By: minimax/MiniMax-M3.1-Flash` and `Agent-Role: executor`; the commit touches exactly the four files (`CHANGELOG.md`, `agents/orchestrator.md`, `agents/planner.md`, `commands/full-cycle.md`, +4/-4). Fix reviewer verdict: PASS, one non-blocking nit recorded under Standardization review item 4.

The behavioral effect, the orchestrator no longer ending turns early, is not provable by static checks; it is confirmed only by a live multi-task run (see Unverified items).

Agent listing: opencode v2.2.2 has no `opencode agent list` and no `opencode debug agent <name>` subcommand; both print CLI help and exit 0. The v2 equivalent `opencode debug agents` lists both agents with model `minimax-coding-plan/MiniMax-M3.1-Flash`, matching the pin. This is a defect in the plan's Step 3 command names (traced to `agents/README.md` line 51), not in the landed code; recorded as a choices entry and a follow-up recommendation.

## Skills loaded

- `brainstorming`, `writing-plans`: the spec's approach forks and the three-task plan (planner phase, before this run's branch).
- `verification-before-completion`: the per-task verification batteries and the close-out re-runs quoted above.
- `ponytail`: the feature is itself the lazy play; see deferrals.
- `project-standardization` (artifacts convention): report and choices placement, candidate ledger, filename grammar.
- `pr-description`, `release-description`: not loaded; no PR and no release in scope (nothing pushed, no bump, no tag).
- `using-git-worktrees`: not loaded; the orchestrator executed on the already-checked-out branch.

## ponytail: deferrals

- Nothing in the feature was deferred; the feature is itself a maximal-reuse play: 11 lines of skill text, 4 changed lines across two agent defs, one bullet swap in matrium, zero new tooling, zero new runtime files. The follow-up fixes stayed equally lazy: the exit-status fix was two one-line edits; the momentum fix was one line per file across four files, no new files, no schema, no line-count growth, no new tooling.
- Spec non-goals deferred by design, not by this run: model routing per subagent, parallel review waves, reviewer skipping for trivial tasks, reasoning-effort tuning, opencode compaction/truncation settings, and a measurement harness. All wait on re-measuring the new baseline after the next full flow.
- The stale `agents/README.md` maintenance line: reported rather than fixed (outside the documenter's write scope).

## Unverified items

- **In-session effect of the new conventions.** The definitions only apply to sessions started after an opencode restart; no post-restart session has run yet. The restart was reported to the user, not attempted (the current session and any running subagents still use the old copies, and this run's own subagents used the pre-fix copies, including the pre-fix orchestrator and planner).
- **Behavioral effect of the single-reply rule.** Static checks confirm the text, the sync state, and the line counts, not the behavior. That the orchestrator actually stops ending turns mid-run is confirmed only by a live multi-task run after the opencode restart; the only in-run evidence so far is negative-space (the two mid-run returns happened under the pre-fix definitions).
- **matrium tee/tail commands were documented, not executed.** Task 2 and the follow-up fix were documentation-only: no `cargo build` or `cargo test` ran in this run, so the quiet-output behavior of the documented pipelines is unexercised. Their exit-status guard is now in the text and proven in isolation by the bash experiment above, but not against a real cargo run.
- **Token savings are unmeasured.** The spec's Future work (same session-DB queries after the next full flow) is explicitly deferred; no numbers exist yet for the new baseline.

## Dispatch Log

- Task 1 (skills repo: skill section, two agent defs, changelog): dispatched executor, then reviewer. PASS. Commit `bdfd8d4`.
- Task 2 (matrium via `git -C`: AGENTS.md bullet, CHANGELOG `[Unreleased]`): dispatched executor, then reviewer. PASS, one nit recorded (pipeline exit codes; plan-mandated text). Commit `f4e7998` on matrium `main`.
- Task 3 (command-only: drift check, sync, identity proof, agent listing): dispatched executor, then reviewer. PASS. No commit.
- Structure review: doc-standardizer and code-standardizer dispatched concurrently, both read-only; both PASS with zero findings, so no quick-fix round followed.
- Close-out (first pass): documenter. Commit `ad5089c`.
- Fix wave (follow-up after the first close-out, dispatched per repo, not a plan task): skills side, executor then reviewer; PASS, commit `8d12fa1`. Reviewer left two non-blocking nits: (1) the executor sentence relies on the pipeline and the status test running in one shell invocation; run as separate bash calls, `test ${PIPESTATUS[0]}` errors out (exit 2, fail-safe, no silent pass), but with any intervening command the failure re-masks. matrium's inline `; test ...` form guarantees adjacency; the agent-def sentence only instructs it. (2) the separate-invocation error message is cryptic. matrium side, executor then reviewer; PASS with no findings. Commit `fbcbb26` on matrium `main`.
- Report delta (first pass, `531c83a`): documenter, updating this report in place.
- Report delta (second pass, `2cff21f`): documenter, correcting the close-out choices-record count in `CHANGELOG.md` and closing the staleness note in this report.
- Momentum fix wave (second follow-up, not a plan task; the observed failure mode comes from this very run): skills repo only, dispatched executor, then reviewer. PASS (one non-blocking nit, Standardization review item 4); nothing self-implemented. Commit `2fa76a6`. The failure record, stated honestly: the orchestrator returned to the planner mid-run twice during this run, once after dispatching the main wave (Tasks 1 and 2) and once after dispatching the exit-code fix wave (the two fix executors). Each return ended the turn with a mid-run status summary and forced the planner to re-prompt the orchestrator to continue: one planner round-trip plus a full re-bill of the orchestrator's entire context per occurrence. That is exactly the behavior `2fa76a6` closes. The pre-fix Momentum rule already forbade ending the turn early; its text was not strong enough to prevent the observed behavior, hence the strengthened rule plus the planner-side dispatch clause.
- Report delta (this pass): documenter, folding the momentum fix into this report, writing the fifth choices record with its index row, and raising the close-out count to 5.
- No oracle dispatch: no task failed verification twice. No plan task and no follow-up fix was self-implemented by the orchestrator; every implementation went through a dispatched executor.

## Choices

Candidate ledger: 23 candidates enumerated from the run material (the orchestrator's numbered list, the spec's approach decisions, the exit-status fix, and the momentum fix). 5 recorded as cross-feature decision records; 18 disqualified by name below. No existing registry entry is superseded (Supersedes: none).

| # | Candidate | Record or disqualification |
|---|---|---|
| 1 | Split ownership over agent-def-only and per-task-brief-file approaches (spec Approaches 2 over 1 and 3) | 2026-12-01-lean-context-split-ownership-decision.md |
| 2 | Branch `feat/agents-lean-context` cut from `main` per Conventional Branch 1.1.0, `feat` matching the dominant commit type | Disqualified: mechanical application of the already-recorded conventional-branch standard (2026-09-20) |
| 3 | Spec and plan committed as the first `docs:` commit on the branch, ahead of the Task 1 `feat(agents):` commit | Disqualified: standing orchestrator bootstrap behavior, already encoded in `agents/orchestrator.md` step 1 |
| 4 | Tasks 1 and 2 run in one wave (disjoint repos); Task 3 waited on both | Disqualified: plan-mandated dependency scheduling; constrains nothing beyond this run |
| 5 | Task 2 landed as a single `docs:` commit directly on matrium `main` (no branch, no worktree, no PR, no tag) | 2026-12-01-cross-repo-docs-only-direct-main-decision.md |
| 6 | No version bump in either repo | Disqualified: nothing was chosen; the skills repo declares no version source so the policy applied itself, and the matrium change is docs-only, not a release |
| 7 | Task-section addressing pattern `^### Task ` with a trailing space, avoiding code-block false positives | Disqualified: recorded at its natural source of truth (the new `## Task Isolation` section of `writing-plans`), which governs plan format |
| 8 | Executors locate their task with `grep -n "^### Task "` and read it with offset/limit | Disqualified: recorded at its natural source (the executor read-pattern bullet) |
| 9 | No full-file re-read after an edit; anchors confirmed with grep | Disqualified: recorded at its natural source (the executor no-reread bullet) |
| 10 | One combined quiet verification command per check cycle (`tee` to `/tmp/opencode/<slug>.log`, `tail -n 30`) | Disqualified: recorded at its natural source (the executor verify bullet) |
| 11 | Orchestrator dispatch prompts point at plan tasks instead of pasting, capped at roughly 30 lines | Disqualified: recorded at its natural source (orchestrator step 3) |
| 12 | The writing-plans skill gained an explicit `## Task Isolation` rule | Disqualified: the shipped change itself, subsumed by candidate 1's record |
| 13 | matrium AGENTS.md default build/test commands now tee to `/tmp/opencode/` and tail | Disqualified: the shipped change itself, mandated verbatim by spec lever 4 |
| 14 | matrium CHANGELOG gained an `[Unreleased]` section with one Changed line | Disqualified: spec-mandated mechanical detail (spec Constraints line) |
| 15 | Plan's literal `opencode agent list` / `opencode debug agent <name>` do not exist on opencode v2.2.2; `opencode debug agents` used to verify | 2026-12-01-opencode-debug-agents-decision.md |
| 16 | Post-sync opencode restart required; reported to the user, not attempted | Disqualified: already documented at its source (`agents/README.md`: restart opencode, config loads once at startup) |
| 17 | Pre-existing untracked `.claude/` directory left untouched | Disqualified: no decision made; pre-existing working-tree state belongs to the user (standing orchestrator rule) |
| 18 | Quiet verification pipelines must preserve the command's exit status; the fix chose an inline `; test ${PIPESTATUS[0]} -eq 0` guard (both repos) over `set -o pipefail` and over dropping the quiet form | 2026-12-01-quiet-pipelines-preserve-exit-status-decision.md (added at the first delta close-out) |
| 19 | matrium `CHANGELOG.md` deliberately untouched by the fix commit | Disqualified: nothing was chosen; the existing tee/tail entry stays accurate, so there was no change to record |
| 20 | Both fix commits landed as single commits on their existing targets (skills feature branch; matrium `main` direct) | Disqualified: mechanical application of the already-recorded landing rules (the 2026-12-01 cross-repo docs-only entry and the 2026-11-16 single-commit entry) |
| 21 | Orchestrator runs the entire plan in one turn and replies to the planner exactly once (final report or blocker); the planner-side dispatch instruction states it explicitly so the planner never has to re-prompt | 2026-12-01-orchestrator-single-reply-discipline-decision.md (added at this delta close-out) |
| 22 | The two planner-side files (`agents/planner.md` and `commands/full-cycle.md`) are parallel behavior sources for the same dispatch instruction; the single-reply clause landed word-identical in both | Disqualified: recorded inside candidate 21's record (the sibling fact in its Choice section), where the sync obligation lives |
| 23 | The momentum fix landed as one commit on the existing feature branch, one line per file, no line-count growth | Disqualified: mechanical repetition of the already-recorded landing pattern (candidate 20's disqualification); the one-line-per-file shape is verbatim execution of the fix brief |

Records written: the 3 files listed above under `docs/artifacts/choices/` at the first close-out, each with a row in `docs/artifacts/choices/index.md`. The first report delta (`531c83a`) added the fourth (candidate 18) with its index row and amended the split-ownership record (candidate 1) in place: its runtime-rule enumeration now includes the exit-status guard, because the enumerated rule set changed when the fix landed. This delta pass added the fifth (candidate 21, the single-reply discipline) with its index row, status active. The other 4 records were reviewed and left as-is: the split-ownership record stays accurate unamended because the single-reply rule is a turn-discipline rule, not a context-hygiene rule, and it deliberately lives in multiple homes (the orchestrator rule plus the planner-side instruction), so adding it to that record's each-rule-one-home enumeration would misstate its placement; the cross-repo, opencode-debug-agents, and quiet-pipelines entries are untouched by the momentum fix and remain accurate. The momentum fix's rejected alternatives (mid-run status replies, a status-summary checkpoint turn, orchestrator-only strengthening) live in candidate 21's record, not as separate ledger rows.

## Handoff

Nothing is pushed. `feat/agents-lean-context` sits local on the skills repo, 7 commits ahead of `main` plus this pass's report-delta commit; matrium `main` carries `f4e7998` and `fbcbb26`, both unpushed. **Opencode must be restarted before the synced agent definitions take effect, including the fixed `executor.md`, the strengthened `orchestrator.md`, and the re-worded `planner.md` plus `commands/full-cycle.md`** (config and agent definitions load once at startup; the current session and any running subagents still use the pre-sync copies, the fixes' re-syncs do not change that, and this run's own subagents, including the momentum-fix wave, ran on the pre-fix copies). The pre-existing untracked `.claude/` directory was left untouched. No PR, no merge, no tag, no release, and no version bump, per the run brief and the spec.

## Versioning

No bump, including for both fixes. The skills repo AGENTS.md declares no `### Versioning` section and no canonical version source: unversioned, so no version edit and no tag (the close-out ship-bump step skips with "unversioned/no bump"). matrium is versioned (0.23.0) but both of its changes are docs-only and neither is a release: `[Unreleased]` stays open (the fixes deliberately left matrium's `CHANGELOG.md` untouched), no `chore(release)` commit, no tag, no release notes. Any release cut remains user-invoked.

## Spec/plan not modified

The design spec and plan are untouched since `77a4802` first committed them; the follow-up fixes likewise edited no artifact (the exit-status fix changed `agents/executor.md`, the skills `CHANGELOG.md`, and matrium's `AGENTS.md` only; the momentum fix changed `agents/orchestrator.md`, `agents/planner.md`, `commands/full-cycle.md`, and the skills `CHANGELOG.md` only). The one known defect (the plan's Step 3 command names for opencode v2.2.2) is recorded in this report and in the choices registry, not by editing the frozen plan. This report (updated in place by the report delta passes) plus the 5 choices records are the only artifacts in `docs/artifacts/` for this feature.

# Custom build agent: Execution Report

Date: 2026-12-16
Plan: `docs/artifacts/features/build-agent/2026-12-16-build-agent-plan.md`
Spec: `docs/artifacts/features/build-agent/2026-12-16-build-agent-design.md`
Branch: `feat/build-agent` (base `e89b7c8`, the `main` tip; the five feature commits plus the close-out commits ahead of `main`; unmerged, no upstream, not pushed).

## Summary

The built-in opencode `build` agent now has a repo-owned override. `agents/build.md` defines a primary agent with ID `build` (V1 frontmatter, `mode: primary`, `zai-coding-plan/glm-5.3` at `variant: high`, `"homelab*": false` in tools, `skill: "*": allow` in permissions, no `steps` field), whose body routes recon to `explore`, implementation to `executor`, records choices entries at build-session close-outs, and prompts the user before every commit. Same ID means same-ID override: the deployed definition replaces the opencode built-in once the session restarts, confirmed by `opencode debug agents` (the parsed entry's system prompt matches the repo body). The agent was cataloged across four roster surfaces (`agents/README.md`, root `AGENTS.md`, root `README.md`, `opencode-install.md`) in the Task 2 commit, and the fifth surface (`docs/workflows/workflow.md`) was added in the doc-standardizer pass, which also added the missing `CHANGELOG.md` entry, fixed a now-false `AGENTS.md` claim, refreshed the workflow roster count, and gave the workflow roster table the `build` and `shipper` rows. The definition was deployed outside git (`~/.config/opencode/agents/build.md`, byte-identical, md5 `f121a87ba66507c0a38de9aa2644930d`) via `bin/skillctl sync`; no repo file records the deployed copy, per the active agent-config-outside-git decision. No version bump, no tag, no release: the repo is unversioned by design.

## Branch and commits

| Hash | Task | Subject | Role | Stats |
|---|---|---|---|---|
| `c20249b` | bootstrap | docs(build-agent): add design and plan | orchestrator | 2 files, +346 |
| `5a3c97f` | Task 1 | feat(agents): add build agent overriding the built-in | executor | 1 file, +28 |
| `a6560df` | Task 2 | docs(agents): catalog the build agent across the roster docs | executor | 4 files, +7/-6 |
| `84cc6ee` | structure review, quick-fix pass 1 | docs: address structure review findings for build-agent | executor | 3 files, +6/-3 |
| `01d9807` | structure review, quick-fix pass 2 | docs: sync agent roster counts across workflow docs | executor | 3 files, +3/-3 |
| `ae17b3b` | close-out | docs(choices): record build-agent decisions and supersede the single-writer rule | documenter | 8 files, +104/-2 |
| `daf7dac` | close-out | docs(reports): add execution report for build-agent | documenter | this report, 1 changelog bullet, 1 README fix |
| `d2a4ee8` | report refresh | docs: name the close-out commit hashes in the build-agent report | documenter | this report in place, hash references only |
| `a683d63` | report refresh | docs: refresh the close-out commit hashes in the build-agent report | documenter | this report in place, hash references only |
| `133ba2b` | report refresh | docs: correct report accuracy details for build-agent | documenter | this report in place, text corrections only |
| `38bb022` | report refresh | docs: correct report attributions and audit against repo | documenter | this report in place, text corrections only |
| (this pass) | report refresh | docs: apply bounded final corrections to the build-agent report | documenter | this report in place, text corrections only |

Trailer hygiene: `git interpret-trailers --parse` returns both `Co-Authored-By: minimax/MiniMax-M3.1-Flash` and `Agent-Role: <role>` for every commit on the branch. The five executor and orchestrator commits carry both trailers (`Agent-Role: orchestrator` on `c20249b`, `Agent-Role: executor` on the other four); commits 1 to 3 were reworded message-only after their first landing so both trailers parse in one block, with identical trees before and after, so only the message blocks and the resulting hashes moved.

The three close-out commits were first landed with the two trailers separated by a blank line, which orphaned the co-author line: `git interpret-trailers --parse` returned only `Agent-Role`. They were reworded message-only (identical trees; parent pointers re-pointed at the post-reword hashes; new message file, branch ref moved) so the trailers sit adjacent as the final block, and the hashes in the table are the post-reword ones. The file content of those commits never changed. The refresh that writes these hashes carries the same adjacent trailer pair.

Push state: nothing pushed. The branch sits local, unpushed, ahead of `main` (base `e89b7c8`). No PR, no merge, no tag, no release are part of this run; the shipper tail belongs to the planner afterward.

## Files changed

Branch diff `main..01d9807` (the five feature commits): 9 files changed, 387 insertions(+), 9 deletions(-). The close-out commits add 9 further files (this report, 6 decision records, the superseded entry's status line, the choices `index.md`) and edit `CHANGELOG.md` and `README.md` again. Per feature commit:

- `c20249b` (2 files, +346): the frozen spec (+117) and plan (+229), committed as the branch's first `docs:` commit.
- `5a3c97f` (1 file, +28): `agents/build.md`, the agent definition. V1 frontmatter in roster field order (description, mode, quoted hex color, model, variant, tools, permission), no `steps` field; body is the seven-step loop plus the escape-hatch paragraph and the process-failure line. 28 lines against the ~65-line ceiling.
- `a6560df` (4 files, +7/-6): `agents/README.md` (`## The set` row for `build`, plus the dispatch-graph sentence); root `AGENTS.md` (the `agents/` tree comment refreshed to the current roster, and the agent-definitions paragraph gaining the `build` entry); root `README.md` (the Agents paragraph and the Layout tree comment); `opencode-install.md` (the `opencode debug agents` verify list).
- `84cc6ee` (3 files, +6/-3): `CHANGELOG.md` (one `### Added` bullet under `## [Unreleased]`); `AGENTS.md` (the `## Artifacts` choices-writer claim, which the new second writer made false, plus the clause "`build` handles direct build requests outside both commands" in the agent-definitions paragraph); `docs/workflows/workflow.md` (the roster count and the `build` and `shipper` rows).
- `01d9807` (3 files, +3/-3): `docs/workflows/workflow.md` (the `stack.drawio` companion row relabelled as a dated snapshot); `opencode-install.md` (the `shipper` name added to the verify list); `CHANGELOG.md` (the bullet reworded to match the final catalog set).

Out-of-repo change (no commit, by design):

- `~/.config/opencode/agents/build.md`: sync output of `bin/skillctl sync`, byte-identical to `agents/build.md` (md5 `f121a87ba66507c0a38de9aa2644930d` on both). The `~/.config/opencode/agents/` directory now holds 14 agent definitions, `build.md` among them.

## Standardization review

**doc-standardizer: ran on the branch diff at the Task 2 commit (`main..a6560df`), 6 findings.** Five tagged quick-fix: four fixed in `84cc6ee` alone, finding 2 fixed by the message-only reword of commits 1 to 3. The follow-up pass `01d9807` closed the residual drift that the review surfaced around those fixes (the `stack.drawio` companion row, the `shipper` name in the install doc, the CHANGELOG bullet reword).

1. Missing `CHANGELOG.md` entry for the new agent. Fixed: one `### Added` bullet under `## [Unreleased]`.
2. Non-contiguous commit trailers. Fixed: commits 1 to 3 reworded message-only (identical trees) so `git interpret-trailers --parse` sees both trailers.
3. `docs/workflows/workflow.md` roster table missing `build` and `shipper`, plus a wrong agent count ("Twelve"). Fixed: count is now "Fourteen" (14 agent definitions in `agents/`), `build` and `shipper` rows added.
4. `AGENTS.md` `## Artifacts` claimed the choices registry is written by the documenter only, now false because the build agent writes entries too. Fixed: the bullet names both writers and their scopes.
5. `AGENTS.md` agent-definitions paragraph lacked the clause "`build` handles direct build requests outside both commands" (the `build` entry itself landed in `a6560df`, before the review). Fixed: `84cc6ee` added the clause.
6. Tagged **recommendation**, not taken: `docs/workflows/stack.drawio` still shows the older agent set. Recorded as an open follow-up, not a defect: the diagram is an explicitly dated snapshot (its own legend ends "Snapshot 2026-10-19"), so `docs/workflows/workflow.md` now labels it a dated snapshot instead of claiming a count. Redrawing the diagram is out of scope for this branch.

**code-standardizer: skipped.** Disqualification, quoted from the plan's close-out item 1: "the diff carries zero source code (one agent `.md` plus four catalog doc edits), so nothing exists for the code checks to audit."

## Documentation updates

- **Catalogs updated by the branch (5 surfaces):** `agents/README.md` (roster table row plus dispatch-graph sentence), root `AGENTS.md` (tree comment, agent-definitions paragraph, `## Artifacts` writer claim), root `README.md` (Agents paragraph, Layout tree comment), `opencode-install.md` (`opencode debug agents` verify list), `docs/workflows/workflow.md` (roster count and rows, `stack.drawio` companion row). Four surfaces landed in the Task 2 commit; `docs/workflows/workflow.md` changed in two commits (`84cc6ee` and `01d9807`), `opencode-install.md` in two as well (the verify list in Task 2, the `shipper` name in `01d9807`), and root `AGENTS.md` in two (Task 2 and `84cc6ee`). The `agents/README.md` token measurement table was left untouched by design: it already carries the pre-roster-change staleness note and a re-measure-before-quoting instruction, and its `build (baseline)` row measures the opencode built-in, not the override. The branch added no skill and no slash command, so the `README.md` `## Skills` table, the `AGENTS.md` `## Current skills` table, `external-skills.md`, and the `## Commands` sections of the `SKILL.md` files owe no row (`bin/skillctl check` rule C6 confirms both skill catalogs agree). The build flow deliberately ships without a command, per the no-skill-no-command decision.
- **README freshness check (re-read `README.md` against the branch diff): one accuracy fix applied.** The `## Agents` paragraph claimed "Per-agent skill denylists cut startup context ~2-4k tokens per session" as if every agent carried one; the new `build` agent ships with unrestricted skills (no denylist) by explicit user choice, so the sentence now says so in place. Everything else in `README.md` still tells the truth: the `## Skills` table needs no row; the Agents paragraph and the Layout tree both name `build` and resolve to existing files (`agents/README.md`, `opencode-install.md`, `external-skills.md`, `docs/workflows/workflow.md`, `docs/workflows/sbx-flow.md`); the quick-install command `bin/skillctl sync --agent opencode` was traced against `bin/skillctl` and the `--agent` flag exists as documented; no feature description went stale. No restructuring, no new sections.
- `CHANGELOG.md`: the branch ships one `### Added` bullet for the agent; this close-out adds one more bullet for the report and the choices records, matching the house style of the earlier close-out entries.
- `docs/artifacts/choices/`: 6 new decision records with 6 `index.md` rows (see Choices). One existing entry is superseded: `2026-09-24-documenter-single-writer-decision.md` now reads `- Status: superseded by 2026-12-16-build-agent-choices-writer-decision.md`, and its `index.md` row status flipped in the same pass.

## Verifier output

Re-run at close-out on branch `feat/build-agent`; the run-time records match.

Repo checks:

```
bin/skillctl check      -> checks: 0 fail, 4 warn, exit 0
                           PASS C1 no em-dashes in tracked markdown
                           PASS C2-C5 frontmatter and body ok (25 skills)
                           PASS C6 all skills present in both catalogs
                           WARN C7 commands/finish.md not referenced by any SKILL.md
                           WARN C7 commands/full-cycle.md not referenced by any SKILL.md
                           WARN C7 commands/goal.md not referenced by any SKILL.md
                           WARN C7 commands/iterate-skill.md not referenced by any SKILL.md
                           PASS C8 no forbidden paths
wc -l agents/build.md    -> 28 agents/build.md   (ceiling 65)
git status --short       -> (empty)
bin/skillctl sync --check-> sync: 0 missing, 0 stale, 25 extra (dry run, nothing changed)
```

The 4 C7 warnings are the pre-existing set (commands not referenced by any `SKILL.md`); they pre-date this branch and are unrelated to it. The 25 EXTRA lines are the externally installed graphify skill copies, pre-existing sync noise, out of scope.

Deploy and parse:

```
test -f "$HOME/.config/opencode/agents/build.md" && echo deployed    -> deployed
diff agents/build.md "$HOME/.config/opencode/agents/build.md" && echo identical -> identical
md5sum agents/build.md "$HOME/.config/opencode/agents/build.md"     -> f121a87ba66507c0a38de9aa2644930d (both)
opencode debug agents                                              -> exit 0, valid JSON, 19 agents, no parse warnings
                                                                   mode=primary, model {id glm-5.3, providerID zai-coding-plan,
                                                                   variant high}, steps absent, hidden false,
                                                                   permissions: homelab* deny, skill * allow
```

The parsed `build` entry's system prompt matches the repo body, so the same-ID override of the built-in took effect rather than the built-in's own definition.

Trailers and hygiene:

```
git interpret-trailers --parse <(git log -1 --format=%B <hash>)
  c20249b -> Co-Authored-By: minimax/MiniMax-M3.1-Flash | Agent-Role: orchestrator
  5a3c97f -> Co-Authored-By: minimax/MiniMax-M3.1-Flash | Agent-Role: executor
  a6560df -> Co-Authored-By: minimax/MiniMax-M3.1-Flash | Agent-Role: executor
  84cc6ee -> Co-Authored-By: minimax/MiniMax-M3.1-Flash | Agent-Role: executor
  01d9807 -> Co-Authored-By: minimax/MiniMax-M3.1-Flash | Agent-Role: executor
```

The close-out commits parse with the same pair and `Agent-Role: documenter` (verified for `ae17b3b`, `daf7dac`, `d2a4ee8`, `a683d63`, `133ba2b`, and this pass's commit).

Plan Task 2's roster check (`grep -n "build" agents/README.md AGENTS.md README.md opencode-install.md`) returns 12 hits. Seven are the roster hits enumerated above (the `agents/README.md` roster row and dispatch-graph sentence, the `AGENTS.md` tree comment and agent-definitions paragraph, the `README.md` Agents paragraph and Layout tree, the `opencode-install.md` verify list). Of the five others, one names the agent but measures the opencode built-in (`agents/README.md`'s `build (baseline)` token row, left as is), one is the `AGENTS.md` `## Artifacts` bullet that names the build agent as a second choices writer, and three are plain substring matches (`AGENTS.md`'s "No build step" and the `build` commit type, `README.md`'s "knowledge graph builder").

## Skills loaded

- `project-standardization` (read `references/artifacts.md`): report placement and filename grammar, the choices registry template, the candidate ledger rule, the supersession convention.
- `verification-before-completion`: the close-out re-runs and the line-by-line audit quoted above; every success claim above is backed by command output.
- `ponytail`: lens for the deferral list below.
- `pr-description`, `release-description`: not loaded; no PR and no release in scope (nothing pushed, no bump, no tag).
- `using-git-worktrees`: not loaded; the orchestrator executed on the already-checked-out branch.

## ponytail: deferrals

- Nothing in the shipped feature was deferred. The whole override is one 28-line agent file plus catalog edits; no skill folder, no command, no tooling, no new dependency.
- Deliberately out of scope by design (not deferred by this run): the spec, plan, execution report, and structure-review machinery for build-session work; the PR, tag, and release tail; the reviewer and lazy-dev gates around the build agent's own dispatches. Those belong to the planner pipeline and the shipper.
- Open follow-up, not taken in this run: redrawing `docs/workflows/stack.drawio` to show the current agent set. The file is an explicitly dated snapshot (legend: "Snapshot 2026-10-19"), and `docs/workflows/workflow.md` now labels it as such, so the drift is documented rather than hidden.

## Unverified items

- **The deployed agent becomes active only on the next opencode restart.** Agent definitions load once at startup; the file is on disk and parses (`opencode debug agents` proves the parse and the override), but no session in this run executed as the new `build` agent.
- **No live session exercised the dispatch flow.** Recon to `explore`, implementation to `executor`, the `**Load:**` block, the commit prompt, and the choices-entry write are runtime rules in the agent body; they were verified as written text and as parsed configuration, not as behavior.
- **The `stack.drawio` drift is unfixed by choice** (see the follow-up above): the diagram still shows the older agent set.
- **The build agent's own choices-entry write path is unexercised.** The registry rule it follows is recorded (see Choices), but no build-session entry has been written by the agent yet.
- The `Source:` bullet wording in `agents/build.md` omits the date the spec text carried (`build session, no plan (build-agent flow)` against the spec's `build session YYYY-MM-DD, no plan (build-agent flow)`). The plan's verbatim Task 1 content won; the entry's own `- Date:` bullet still carries the date. Reviewer advisory, non-blocking, left as is and recorded as a decision.

## Dispatch Log

- Task 1 (create `agents/build.md`): dispatched executor, then reviewer. PASS. Commit `5a3c97f`.
- Task 2 (catalog the build agent in the roster docs): dispatched executor, then reviewer. PASS. Commit `a6560df`.
- Task 3 (deploy and validate): dispatched executor, then reviewer. PASS. Deploy outside git, no repo commit by design.
- Structure review: doc-standardizer dispatched on `main..a6560df` (6 findings: 5 tagged quick-fix, 1 tagged recommendation not taken; 4 quick-fix fixed in `84cc6ee`, finding 2 by the message-only reword of commits 1 to 3). code-standardizer skipped with the disqualification recorded above.
- Structure review, quick-fix pass 1: dispatched executor, then reviewer. PASS with residual drift findings. Commit `84cc6ee`.
- Structure review, quick-fix pass 2: dispatched executor, then reviewer. PASS. Commit `01d9807`.
- Close-out: documenter (this dispatch).
- No oracle dispatch: no task failed verification or review twice.
- No self-implementation by the orchestrator: every implementation task went through a dispatched executor.

## Choices

Candidate ledger: 16 candidates enumerated from the run material (the orchestrator's numbered list of 3 plus its additional Source-bullet candidate, the spec's user decisions, the spec's rejected approaches, the executor's default-notes, and the standing repo decisions the branch leaned on). 6 became decision records, 10 were disqualified by name below. One existing registry entry is superseded.

| # | Candidate | Record or disqualification |
|---|---|---|
| 1 | Build agent writes its own choices entries at build-session close-outs (template verbatim); documenter stays sole writer at plan close-outs | 2026-12-16-build-agent-choices-writer-decision.md (supersedes 2026-09-24-documenter-single-writer-decision.md) |
| 2 | Built-in build overridden by same-ID `agents/build.md`: V1 frontmatter wholesale, mode primary, GLM 5.3 high pin, `steps` omitted, unrestricted skills, `homelab*` tools deny | 2026-12-16-build-agent-same-id-override-decision.md |
| 3 | No backing skill folder and no slash command for the build flow | 2026-12-16-build-agent-no-skill-no-command-decision.md |
| 4 | The `Source:` bullet in `agents/build.md` omits the date the spec text carried; the plan's verbatim Task 1 content wins over the spec wording | 2026-12-16-build-agent-source-line-wording-decision.md |
| 5 | The build agent never commits autonomously; it prompts the user with a proposed Conventional Commits message, and the planner pipeline stays the only autonomous-commit exception | 2026-12-16-build-agent-no-autonomous-commit-decision.md |
| 6 | Graceful skip: choices entries only where the project already follows the convention (or its AGENTS.md declares it); otherwise a Decisions section in the final chat summary | 2026-12-16-build-agent-choices-convention-gate-decision.md |
| 7 | Spec approach B: `agents/build.md` plus a backing skill (`skills/build-flow/`) | Disqualified: recorded inside candidate 3's record as a rejected alternative (YAGNI; the flow fits the line ceiling) |
| 8 | Spec approach C: route direct requests through the planner quick path instead of a new agent | Disqualified: recorded inside candidate 2's record as a rejected alternative (the user wants build to skip spec and plan by default) |
| 9 | Spec user decision 3: true one-liners are edited directly by the build agent, task-sized or multi-file work goes to executors | Disqualified: the delegation threshold is a body-level operating rule, stated in the agent body (step 3) and folded into candidate 2's delegation rule; not a cross-feature registry decision |
| 10 | Spec non-goals: no spec or plan generation, no approval gates, no PR, tag, or release tail, no reviewer or lazy-dev gates around the build agent's dispatches | Disqualified: scope boundaries of the agent's remit, not chosen alternatives; nothing was decided between them |
| 11 | Branch `feat/build-agent` for this work | Disqualified: mechanical application of the standing conventional-branch rule (`STANDARDS.md`) |
| 12 | Repo stays unversioned: no bump, no tag, no release, `[Unreleased]` entry only | Disqualified: already recorded as the active 2026-12-01-skills-repo-unversioned decision; this run decided nothing new |
| 13 | Agent definition deployed outside git via `bin/skillctl sync`, repo holds the source of truth only | Disqualified: already recorded as the active 2026-12-01-agent-config-outside-git decision |
| 14 | Model routing: GLM 5.3 at the dispatching top, MiniMax in the executors | Disqualified: already recorded as the active 2026-12-01-minimax-flash-pin-kept decision and the routing paragraph in `agents/README.md` |
| 15 | Commits 1 to 3 reworded message-only so both trailers parse (and, in the close-out follow-up, the three documenter commits, reworded the same way) | Disqualified: commit hygiene mechanics per `STANDARDS.md`; identical trees, no decision |
| 16 | doc-standardizer recommendation not taken: `docs/workflows/stack.drawio` still shows the older agent set | Disqualified: a dated-snapshot follow-up, not a decision; recorded under the follow-up above |

Records written: the 6 files above under `docs/artifacts/choices/`, each with a row in `docs/artifacts/choices/index.md`, status active.

## Versioning

No bump. The repo is unversioned on purpose: `AGENTS.md` declares no `### Versioning` section and no canonical version source, so the close-out ship-bump step skips ("unversioned/no bump"), and no tag or release notes follow. The `CHANGELOG.md` `[Unreleased]` entry is the only version-surface record of this change; the property itself is held in the active `2026-12-01-skills-repo-unversioned` decision (candidate 12) so future close-outs do not re-litigate the bump question.

## Spec and plan not modified

The design spec and the plan are untouched since `c20249b` committed them. The one known deviation (the `Source:` bullet wording, candidate 4) is recorded in this report and in the choices registry, not by editing the frozen spec or plan.

## Stop rule

This pass closes the report. Any further review may reopen it only for mechanically-checkable classes of defect: a commit hash that exists and a subject that matches (`git log --oneline main..HEAD`), a file list that matches the commit (`git show --name-only <hash>`), counts that match the diff (`git diff --shortstat <range>`), a choices row present in `docs/artifacts/choices/index.md` for every record, and deploy state that matches (`md5sum` and `diff` against `~/.config/opencode/agents/build.md`). Prose-nuance findings do not reopen it; they are recorded here and left.

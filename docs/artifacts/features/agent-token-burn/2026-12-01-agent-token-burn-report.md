# Agent token burn guardrails: Execution Report

Date: 2026-12-01
Plan: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-plan.md`
Spec: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-design.md`
Branch: `fix/agent-token-burn` (base `f4dc635`, the `main` tip after PR #22 merged; 2 commits ahead of `main` before this close-out commit).

## Summary

Measured token burn on the two latest full-cycle runs (87.7M and 56.2M tokens on the MiniMax side; driver: MiniMax-M3.1-Flash native always-on reasoning echoed back on every step over a 1M-token window whose default compaction trigger sat near 850k) is now capped by three structural guardrails. One config line: `"compaction": { "buffer": 850000 }` in the global opencode config, so the 1M window compacts near 150k context instead of ~850k, while smaller-window zai models ignore an oversized buffer and keep the default 15%. Two frontmatter keys: `steps: 60` on `agents/executor.md` and `steps: 40` on `agents/orchestrator.md`, so a runaway session self-terminates with a text summary instead of looping (opencode v2 strips tools on the final step). Three prose edits inside the carried line ceilings: the executor batches independent tool calls in one reply and closes a budget-exhausted run with an explicit continuation list; the orchestrator reads the plan in full but opens the spec only for the sections a task cites; `agents/README.md` documents both guardrails and its validation command is now the v2-correct `opencode debug agents`. The definitions were synced to `~/.config/opencode/agents/` (byte-identical) and parsed by opencode with the step budgets exposed on exactly the two MiniMax agents. The MiniMax-M3.1-Flash pin stays: the provider offers no alternative (M3 is retired). The repo work shipped as one fix commit plus the spec/plan bootstrap commit; Tasks 1 and 3 changed files outside every git repo and carry no commits by design.

## Branch and commits

| Repo | Hash | Task | Subject | Stats |
|---|---|---|---|---|
| skills | `242688d` | bootstrap | docs: add agent token burn spec and plan | 2 files, +311 |
| skills | `ea41362` | 2 | fix(agents): cap subagent token burn with step budgets and read discipline | 4 files, +8/-4 |
| skills | `bb4b5c8` | close-out | docs(reports): add agent-token-burn execution report and choices records | this report, 6 decision records, 6 index rows, 1 changelog bullet |
| skills | `cb645b2` | report refresh | docs: refresh commit hashes in the agent-token-burn report | this report in place, hash references only |
| skills | `bb2177d` | install-doc fix | fix(docs): name the v2 agent validation command in the install doc | 2 files, +2/-1 |
| skills | (this pass) | report refresh | docs: fold post-close-out review fixes into the agent-token-burn report | this report in place |

Trailer hygiene: every commit listed in the table carries the `STANDARDS.md` trailer pair. `242688d` (bootstrap): `Co-Authored-By: minimax/MiniMax-M3.1-Flash`, `Agent-Role: orchestrator`. `ea41362` (Task 2) and `bb2177d` (install-doc fix): `Co-Authored-By: minimax/MiniMax-M3.1-Flash`, `Agent-Role: executor`. `bb4b5c8` (close-out), `cb645b2` (report refresh), and this report refresh: `Co-Authored-By: zai/GLM-5.3`, `Agent-Role: documenter`. The bootstrap commit first landed without trailers; the orchestrator reworded it locally afterward (the branch was unpushed, so every commit hash on it shifted), which is why this report's hash references were refreshed in `cb645b2`. File content is unchanged; only the hashes moved.

Tasks 1 and 3 produced no commits: both change files outside every git repo (`~/.config/opencode/opencode.jsonc` and the sync targets under `~/.config/opencode/`), reviewed by file contents and verification output, per the plan's orchestrator notes. Push state: nothing pushed; the branch sits local, unpushed, ahead of `main` (base `f4dc635`), carrying the bootstrap, the guardrail fix, the install-doc fix, the close-out pair (report plus choices records), and the report refreshes. The shipper tail (PR, merge question, tag, release) is handled by the planner afterward per the run brief: no PR and no release are part of this run.

## Files changed

Branch diff `f4dc635..bb2177d` (through the install-doc fix, before this report refresh): 15 files, +600/-5 (the frozen artifact pair, the guardrail commit, the close-out artifacts, the hash refresh, and the install-doc fix). The report refreshes (`cb645b2`, this pass) touch only this file.

Bootstrap `242688d` (2 files, +311): the frozen spec (+89) and plan (+222), untracked files committed as the branch's first `docs:` commit per the standard loop.

Task 2 commit `ea41362` (4 files, +8/-4):

- `agents/executor.md` (+3/-1): frontmatter `steps: 60` inserted after the model line (line 6); new batching bullet after the no-reread rule (batch independent tool calls in a single reply: every round-trip re-sends and re-bills the full session context, so one reply with N calls costs one step, not N); return rule extended with the step-budget exit (close with an explicit continuation list of the remaining work so the orchestrator can dispatch it as a follow-up task). File at 44 lines (ceiling ~55).
- `agents/orchestrator.md` (+2/-1): frontmatter `steps: 40` (line 6); loop item 1 first sentence now "Read the plan in full; open the spec only for the sections a task cites." File at 55 lines (ceiling ~65).
- `agents/README.md` (+2/-2): the model-routing paragraph gained the token-guardrail sentence (compaction buffer 850000, step budgets 60/40, the measured driver: 87.7M tokens, 198 steps, 728k context); the `- Validate after editing:` maintenance bullet now names `opencode debug agents` (the v2-correct command per the active 2026-12-01-opencode-debug-agents decision; the v1-era names it replaced exit 0 via help fallthrough and verify nothing). 57 lines.
- `CHANGELOG.md` (+1): one `### Fixed` entry under `## [Unreleased]`, at the top of the already-existing section.

Install-doc fix `bb2177d` (2 files, +2/-1):

- `opencode-install.md` (+1/-1): the `## Verify` bullet's agent-validation command was the v1-era `opencode agent list`, which no longer exists on opencode v2 (it falls through to CLI help text and exits 0, so it verifies nothing); it now names `opencode debug agents`, per the active 2026-12-01-opencode-debug-agents decision.
- `CHANGELOG.md` (+1): one `### Fixed` bullet at the top of the `### Fixed` section records the fix.

Out-of-repo changes (no commits, by design):

- `~/.config/opencode/opencode.jsonc`: `"compaction": { "buffer": 850000 },` inserted immediately after the `"$schema"` line (line 3). Backup at `~/.config/opencode/opencode.jsonc.bak-compaction`; diff against the backup shows exactly the one added line and nothing else.
- `~/.config/opencode/agents/executor.md` and `~/.config/opencode/agents/orchestrator.md`: sync outputs, byte-identical to the repo source.

## Standardization review

doc-standardizer and code-standardizer ran concurrently after the task loop, both read-only against the branch diff; both were told the repo is unversioned by design and no version source is expected.

**doc-standardizer: PASS, zero findings.** Nothing was fixed; no quick-fix items.

**code-standardizer: PASS, zero findings.** Nothing was fixed; no quick-fix items.

Both audits clean, so no quick-fix round followed.

**Recorded observations (none blocking):**

1. **Bootstrap trailer gap (resolved after the first close-out)**: the bootstrap commit first landed without trailers and the doc-standardizer pass did not flag it; recorded at close-out so the audit trail stayed honest. Resolved afterward by a local reword of the unpushed commit that added the trailer pair; every hash on the branch shifted and this report's references were refreshed in a follow-up pass.
2. **The 4 C7 warnings from `bin/skillctl check`** (commands not referenced by any SKILL.md) pre-date this branch and are unrelated to it; left as-is.
3. **Plan-wording default, not a defect**: the plan's Task 1 claimed the config already had comment lines; it did not. The executor inserted the line without adding comments and the file stayed valid JSONC.

**Post-close-out review (after the documenter pass):** a reviewer dispatched after the close-out returned two low-severity findings: (1) the report's commit-count and trailer-paragraph statements had gone stale after the bootstrap reword shifted every hash (fixed in this refresh); (2) the `## Verify` bullet in `opencode-install.md` still named the v1-era `opencode agent list`, which exits 0 via help fallthrough on opencode v2 and verifies nothing (fixed in `bb2177d`). The doc-standardizer and code-standardizer passes above still stand at PASS with zero findings; the install-doc fix is a mechanical application of the already-recorded 2026-12-01-opencode-debug-agents decision, not a new convention.

## Documentation updates

- **No catalog rows changed, by design.** The branch edits two existing agent definitions in place and adds no skill, command, or agent, so no row is owed in the `README.md` `## Skills` table, the `AGENTS.md` `## Current skills` table, `opencode-install.md` (its Verify section names `brainstorming`, `caveman`, `stop-slop`, `ponytail`, `drawio-pro`; none changed), `external-skills.md`, or any command's `## Commands` section (`bin/skillctl check` C6 confirms both catalogs agree). The one catalog-ish surface that did change, the `agents/README.md` roster doc (guardrail sentence, validation command), was updated by the branch itself in `ea41362`.
- **README freshness check (re-read `README.md` against the branch diff): accurate, nothing fixed.** The Skills table needs no row; the Agents paragraph still correctly defers to `agents/README.md` for the roster, and that file now documents the guardrails; the Layout tree matches the repo (no new directories or files outside `docs/artifacts/features/agent-token-burn/`); the quick-install command `bin/skillctl sync --agent opencode` was traced against `bin/skillctl` and the flag exists as documented; the workflow links (`docs/workflows/workflow.md`, `docs/workflows/sbx-flow.md`) resolve to existing files; no description of shipped behavior went stale.
- `CHANGELOG.md`: the branch ships two `### Fixed` entries under `## [Unreleased]` (the Task 2 guardrail entry from `ea41362`, the install-doc validation-command entry from `bb2177d`) plus one `### Added` close-out bullet for the report and the 6 choices records, matching the house style of the vendor-external-packs, opencode-wiki-search, and token-efficient-subagents close-out bullets.
- `docs/artifacts/choices/`: 6 new decision records with 6 `index.md` rows (see Choices). No existing entry is superseded: the new records extend the single-opencode-config (2026-10-21) and lean-context split-ownership (2026-12-01) decisions without contradicting either, and the step budget composes with (does not replace) the single-reply discipline.
- `opencode-install.md`: touched by `bb2177d` (the `## Verify` bullet's agent-validation command, the v1-era name replaced with the v2-correct `opencode debug agents`; see Files changed). `external-skills.md` and `commands/`: untouched by this branch, verified nothing went stale.

## Verifier output

All plan verification steps re-run at close-out where re-runnable; the out-of-repo states were re-checked read-only. Results match the run-time records.

Task 1 (global config):

```
grep -n "compaction" ~/.config/opencode/opencode.jsonc    -> 3:  "compaction": { "buffer": 850000 },  (exactly one match)
diff ~/.config/opencode/opencode.jsonc ~/.config/opencode/opencode.jsonc.bak-compaction
                                                          -> one added line (the compaction line), nothing else
cd /tmp/opencode && opencode run "Reply with just the word ok"
                                                          -> exit 0, reply "ok", no WARN (run-time record; startup doubles as the parse check)
```

Task 2 (repo files):

```
wc -l agents/executor.md agents/orchestrator.md agents/README.md  -> 44, 55, 57 (ceilings 55, 65, none)
grep -n "^steps:" agents/executor.md agents/orchestrator.md       -> agents/executor.md:6:steps: 60, agents/orchestrator.md:6:steps: 40
bin/skillctl check                                                 -> checks: 0 fail, 4 warn
```

The 4 warnings are the pre-existing C7 set (`commands/finish.md`, `commands/full-cycle.md`, `commands/goal.md`, `commands/iterate-skill.md` not referenced by any SKILL.md); they pre-date this branch; no new warnings.

Task 3 (sync):

```
bin/skillctl sync          -> exit 0, 98 synced (run-time record)
bin/skillctl sync --check  -> sync: 0 missing, 0 stale, 25 extra
opencode debug agents      -> exit 0, 19 agents parsed, no parse or validation errors;
                              executor "steps": 60, orchestrator "steps": 40;
                              exactly these two agents carry a steps key
diff agents/executor.md ~/.config/opencode/agents/executor.md          -> no output (byte-identical)
diff agents/orchestrator.md ~/.config/opencode/agents/orchestrator.md -> no output (byte-identical)
```

The 25 EXTRA lines are the externally installed graphify skill copies, pre-existing and unrelated to this repo's sync surface; left alone as out of scope.

Hygiene on `ea41362`: Conventional Commits subject, trailers as recorded above, pathspec commit of exactly the four task files, pre-commit hooks ran (not bypassed), no em-dashes in the committed files.

## Skills loaded

- `brainstorming`, `writing-plans`: the spec's approach forks and the three-task plan (planner phase, before this run's branch).
- `verification-before-completion`: the per-task verification batteries and the close-out re-runs quoted above.
- `ponytail`: the fix is itself the lazy play (one config line, two frontmatter keys, three prose edits); see deferrals.
- `project-standardization` (artifacts convention): report and choices placement, candidate ledger, filename grammar, decision-record template.
- `pr-description`, `release-description`: not loaded; no PR and no release in scope (nothing pushed, no bump, no tag; the shipper tail belongs to the planner afterward).
- `using-git-worktrees`: not loaded; the orchestrator executed on the already-checked-out branch.

## ponytail: deferrals

- Nothing in the feature was deferred. The shipped fix is minimal: one config line, two frontmatter keys, three prose edits, one changelog entry, one sync run. No new files (besides the frozen artifacts), no tooling, no schema.
- Spec out-of-scope items deferred by design, not by this run: zai compaction tuning, cache warming, TTL settings (flat-quota plans, no dollar cost); `shipper` and `inventree` agent pins (short-lived roles, no burn evidence); the hermes-console daemon bundle (separate opencode v1 surface, no burn measurements); re-measurement after the next full flow (follow-up, see Unverified items).

## Unverified items

- **Runtime effect of the 850000 buffer and the step budgets was not exercised.** Both are verified as parsed and exposed (the config key resolves, `opencode debug agents` shows the steps), not as behavior: no long session has run under them yet. The expected effect (context capped near 150k; worst case roughly 60 steps times 150k, about 9M tokens on a Task-3-shaped session, versus 87.7M measured) is a projection from the spec, not a measurement.
- **The zai fallback is assumed.** The compaction docs' wording (a buffer at least as large as the model's window is ignored) implies smaller-window zai models keep the default 15%; no zai session has confirmed it. Observation item for the next flow run.
- **Opencode must be restarted** for the newly synced agent definitions and the new compaction buffer to load in future sessions (config and agent definitions load once at startup); this session and its subagents ran on the pre-sync copies.
- Re-measurement (the same session-DB queries after the next full flow) is the recorded follow-up and deliberately not part of this plan.

## Dispatch Log

- Task 1 (global opencode config, outside every repo): dispatched executor, then reviewer. PASS. No commit by design; reviewed by file contents and verification output.
- Task 2 (step budgets, read discipline, roster doc, changelog): dispatched executor, then reviewer. PASS; the commit's file set was confirmed to match the task's Files block exactly. Commit `ea41362`.
- Task 3 (sync to the opencode config directory): dispatched executor, then reviewer. PASS. No commit by design.
- Structure review: doc-standardizer and code-standardizer dispatched concurrently, both read-only, both told the repo is unversioned by design; both PASS with zero findings, so no quick-fix round followed.
- Close-out: documenter (first pass, `bb4b5c8`).
- Post-close-out review: reviewer dispatched after the documenter pass; two low-severity findings (see Standardization review). The install-doc finding was fixed by a dispatched executor (commit `bb2177d`); the report-staleness finding is fixed by this refresh.
- Report refreshes: documenter (`cb645b2`, hash references after the bootstrap reword; this pass, post-close-out review fixes folded in).
- No oracle dispatch: no task failed verification twice. No plan task was self-implemented by the orchestrator; every implementation went through a dispatched executor. Zero self-implemented tasks.

## Choices

Candidate ledger: 23 candidates enumerated from the run material (the orchestrator's numbered list of 8, the spec's rejected approaches and out-of-scope list, the executor's default-notes, and the post-close-out review). The 8 numbered choices merged into 6 decision records; 15 disqualified by name below. No existing registry entry is superseded.

| # | Candidate | Record or disqualification |
|---|---|---|
| 1 | Compaction buffer is one absolute value, 850000 tokens, in the global opencode config, not a per-provider split | 2026-12-01-compaction-buffer-absolute-decision.md |
| 2 | Hard step budgets in agent frontmatter (`executor` 60, `orchestrator` 40) as the burn cap, rather than soft prose guidance | 2026-12-01-agent-step-budgets-decision.md |
| 3 | Keep the MiniMax-M3.1-Flash pin and mitigate the burn structurally (no alternative model exists; M3 retired) | 2026-12-01-minimax-flash-pin-kept-decision.md |
| 4 | Orchestrator reads the plan in full but opens the spec only for the sections a task cites | 2026-12-01-subagent-read-batch-discipline-decision.md |
| 5 | Executor batches independent tool calls in one reply (each round-trip re-bills the full context) | 2026-12-01-subagent-read-batch-discipline-decision.md (same record: one read/billing discipline) |
| 6 | Executor's return rule carries a continuation list when the step budget ends the run | 2026-12-01-agent-step-budgets-decision.md (the budget's designed exit; sibling fact in that record) |
| 7 | The global compaction config and the agent sync target live outside every git repo and produce no commits | 2026-12-01-agent-config-outside-git-decision.md |
| 8 | The repo stays unversioned: no version source, no bump; the changelog `[Unreleased]` entry is the only version-surface record | 2026-12-01-skills-repo-unversioned-decision.md |
| 9 | Per-provider compaction splits rejected (a buffer at least as large as a model's window is ignored) | Disqualified: recorded inside candidate 1's record as a rejected alternative |
| 10 | Replacing the MiniMax pin rejected (no alternative model; M3 retired) | Disqualified: recorded inside candidate 3's record as the rejected alternative |
| 11 | Changing `auto`/`keep.tokens`/`background` compaction defaults | Disqualified: recorded inside candidate 1's record (defaults kept; only the buffer was mis-scaled) |
| 12 | zai compaction tuning, cache warming, TTL settings | Disqualified: spec out-of-scope list, not a chosen alternative; nothing was decided |
| 13 | `shipper` and `inventree` agent pins | Disqualified: spec out-of-scope list (short-lived roles, no burn evidence) |
| 14 | The hermes-console daemon bundle | Disqualified: spec out-of-scope list (separate opencode v1 surface) |
| 15 | Re-measurement after the next full flow | Disqualified: follow-up, not a decision; recorded under Unverified items |
| 16 | Config insertion made without comment lines (the plan claimed they existed) | Disqualified: mechanical file-state adaptation; constrains nothing |
| 17 | Changelog entry at the top of the already-existing `### Fixed` section | Disqualified: the plan's Step 7 specified both branches; the existing-section branch applied itself |
| 18 | The 25 EXTRA graphify lines in `sync --check` left alone | Disqualified: pre-existing, out-of-scope sync noise; nothing was chosen |
| 19 | Branch `fix/agent-token-burn` cut from `main` | Disqualified: mechanical application of the already-recorded conventional-branch standard |
| 20 | Spec and plan committed as the first `docs:` commit on the branch | Disqualified: standing orchestrator bootstrap behavior, already encoded in `agents/orchestrator.md` step 1 |
| 21 | Wave 1 = Tasks 1 and 2 (disjoint file sets), Wave 2 = Task 3 | Disqualified: plan-mandated dependency scheduling; constrains nothing beyond this run |
| 22 | Pre-existing untracked `.claude/` directory left untouched | Disqualified: no decision made; pre-existing working-tree state belongs to the user |
| 23 | Install-doc agent-validation command corrected to `opencode debug agents` | Disqualified: mechanical application of the already-recorded 2026-12-01-opencode-debug-agents decision; no new decision record |

Records written: the 6 files above under `docs/artifacts/choices/`, each with a row in `docs/artifacts/choices/index.md`, status active.

## Handoff

Nothing is pushed. `fix/agent-token-burn` sits local, unpushed, ahead of `main` (base `f4dc635`), carrying the bootstrap, the guardrail fix, the install-doc fix, the close-out pair, and the report refreshes. The shipper tail (PR, merge question, tag, release) is the planner's follow-up per the run brief; this run writes no PR description and cuts no release. **Opencode must be restarted before the synced agent definitions and the new compaction buffer take effect** (config loads once at startup). The pre-existing untracked `.claude/` directory was left untouched, never staged.

## Versioning

No bump. The repo is unversioned on purpose: `AGENTS.md` declares no `### Versioning` section and no canonical version source, so the close-out ship-bump step skips ("unversioned/no bump"), no tag, no release notes. The `CHANGELOG.md` `[Unreleased]` entry from Task 2 is the only version-surface record of this change; the property itself is recorded as a choice (candidate 8) so future close-outs do not re-litigate the bump question.

## Spec/plan not modified

The design spec and plan are untouched since `242688d` committed them. The one known wording defect (Task 1's claim that the config already had comment lines) is recorded in this report, not by editing the frozen plan. This report plus the 6 choices records are the only close-out artifacts in `docs/artifacts/` for this feature.

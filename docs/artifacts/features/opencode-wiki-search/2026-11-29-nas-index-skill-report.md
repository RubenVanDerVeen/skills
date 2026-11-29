# Opencode Wiki Search via nas-index: Execution Report

Date: 2026-11-29
Plan: `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-plan.md`
Spec: `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-design.md`
Branch: `main` (base `5f68564`), direct commit per explicit user instruction for this run; no feature branch, no PR

## Summary

Every opencode session in any project can now answer "what do I know about X" questions against the personal knowledge vault. The mechanism is a new global skill, `skills/nas-index/SKILL.md`, that teaches agents to invoke the existing `nas-index` CLI (SQLite/FTS5, bm25 plus backlink boost) over vault notes (wiki, research, journal), agent session summaries, and workspace artifacts. No new tool code was written. The skill text is public-safe and path-agnostic; the one personal absolute path lives in a private, unversioned wrapper (`~/.local/bin/nas-index`) on the user PATH, and the skill documents the `NAS_INDEX_*` env-var overrides for non-standard layouts. Deployment ran `bin/skillctl sync --agent opencode` (installed skill count 25 -> 26, byte-identical copy). The private homelab repo records the capability in its `AGENTS.md` Key Facts and its `CHANGELOG.md`. One feature commit per repo: `7cf31df` here (6 files, +420), `77e245d` in the homelab repo (2 files, +3), plus this close-out docs commit. NEITHER remote was pushed; both wait on the user's censor review (see Handoff). This repo declares no canonical version source, so no version bump and no tag apply (see Versioning).

## Branch and commits

| Repo | Hash | Task | Subject | Stats |
|---|---|---|---|---|
| skills | `7cf31df` | 1 | feat(skills): add nas-index vault-search skill | 6 files, +420 |
| homelab | `8bfe688` -> `77e245d` | 4 | docs(agents): record nas-index wiki-search skill in agent context | 2 files, +3 (amend: changelog entry placement only, message byte-identical) |
| (unversioned) | none | 2 | `~/.local/bin/nas-index` wrapper | 2 lines, mode 755, never committed by design |
| (generated) | none | 3 | `bin/skillctl sync --agent opencode` | installed copy, no repo change |
| skills | (this pass) | close-out | docs: execution report, 5 choices records, changelog bullet | 8 files |

Push state: skills repo `main...origin/main [ahead 1]` before this close-out commit (nothing pushed); homelab repo `main...origin/main [ahead 7]` (pre-existing ahead 6 plus `77e245d`, nothing pushed). The homelab commit `8bfe688` was amended to `77e245d` inside Task 4 (see Deviations); only the final hash exists in history.

## Files changed

Feature commit `7cf31df` (skills repo, `5f68564..7cf31df`):

- `skills/nas-index/SKILL.md` (+41): the deliverable. Frontmatter exactly `name` + `description` (well under the 1024-byte limit); body opens with `## Overview`, no em-dashes.
- `README.md` (+1): `nas-index` row in the `## Skills` table.
- `AGENTS.md` (+1): `nas-index` row in the `## Current skills` table (both catalogs mandatory for a new skill, pre-commit P6 / skillctl C6).
- `CHANGELOG.md` (+1): `[Unreleased]` -> Added bullet.
- `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-design.md` (+104) and `...-plan.md` (+272): the approved artifact pair, committed with the feature.

Homelab commit `77e245d` (private repo, 2 files, +3, 0 deletions):

- `AGENTS.md` (+1): one Key Facts bullet (wiki/vault search via the global skill; index DB read-only on that box; wrapper path).
- `CHANGELOG.md` (+2): `[Unreleased]` -> Added entry, appended at the bottom of the existing Added group.

This close-out pass (skills repo): this report, 5 decision records under `docs/artifacts/choices/`, 5 rows in `docs/artifacts/choices/index.md`, 1 `CHANGELOG.md` bullet.

## Task outcomes and verification

**Task 1: public-safe skill in this repo (+ catalogs, one commit).** Created `skills/nas-index/SKILL.md` with the plan's exact content, added both catalog rows and the changelog bullet, and committed the already-written spec + plan in the same commit (`7cf31df`). Verification:

```
bin/skillctl check                  -> checks: 0 fail, 4 warn
censor gate on SKILL.md             -> 0 hits
em-dash count in SKILL.md           -> 0
frontmatter                         -> exactly name + description, under the 1024-byte limit
```

The 4 warnings are the pre-existing C7 set (four command files not referenced by any SKILL.md); no new violations. The documented interface was verified against the real CLI before commit: `--help` lists `--corpus {session,notes,artifacts}`; `hits[]` fields are `corpus, path, title, date, score, snippet, backlinks, tags`; ranking is bm25 plus a backlink boost; the OR fallback exists; exit codes are 1 for failure and 2 for usage. The skill text matched the CLI, so no correction was needed.

**Task 2: private wrapper (unversioned).** Created `~/.local/bin/nas-index` (2 lines, mode 755), the single place holding the one personal absolute path. Verification:

```
nas-index search "homelab" --corpus notes --limit 3 -> exit 0, JSON hits on stdout
nas-index recent --days 7                            -> exit 0
command -v nas-index                                 -> ~/.local/bin/nas-index
```

`~/.local/bin` was already on PATH, so no fallback directory was needed. No commit: the wrapper is unversioned by design.

**Task 3: deployment.** `bin/skillctl sync --agent opencode` -> exit 0, `sync: 56 synced` (the CLI also mirrors commands, agents, and the caveman plugin; that is its documented behavior). Verification: the installed file is a regular copy (not a symlink), byte-identical to the repo copy (identical md5 and sha256, 2761 bytes); installed skill count 25 -> 26; no repo file was modified by the sync; no collateral deletions (the pre-existing external `graphify` skill survived). No commit.

**Task 4: homelab repo agent-context docs (+ one commit).** One Key Facts bullet in `AGENTS.md` and one `[Unreleased]` -> Added entry in `CHANGELOG.md`. Commit `77e245d` (2 files, 3 insertions, 0 deletions). The `--no-verify` bypass was used there because that repo's GitButler hook blocks direct commits to `main`; the plan explicitly sanctions it. The repo carried pre-existing uncommitted MCP-registration work: only the nas-index hunk was staged, the MCP hunks remain unstaged in the worktree, and the other dirty files were left byte-identical. Verification:

```
git show 77e245d --stat -> AGENTS.md +1, CHANGELOG.md +2
git diff --cached       -> empty after the commit
git diff CHANGELOG.md   -> only the pre-existing MCP hunks; 0 nas-index lines (re-verified at close-out)
git diff AGENTS.md      -> empty
git status -sb          -> ## main...origin/main [ahead 7] (pre-existing ahead 6 plus this commit)
```

## Deviations from the plan

1. **Homelab changelog entry placement corrected by amend.** The first version of the Task 4 commit placed the entry at the top of the first `### Added` group; the reviewer flagged that the plan requires appending after the last existing entry of that group (chronological order). The commit was amended (`8bfe688` -> `77e245d`); the entry now sits at the bottom of that group, after the newest pre-existing entry and before the following `### Changed` heading. The commit message stayed byte-identical.
2. **The plan file was not edited to add a versioning line.** The doc-standardizer noted the plan has no explicit versioning statement; the approved plan stays untouched, and the versioning status is stated in this report's Versioning section instead.
3. **Direct-to-main commit overrides this repo's feature-branch rule.** The general rule says a change carrying a spec or a plan takes a feature branch plus the shipper tail. For this run the user explicitly instructed direct Conventional Commits on `main` in both repos, no branch, no PR, push user-gated. Recorded as a scoped decision record (see Choices, candidate 3) so the commit is not read as silent precedent.
4. **Attribution trailers differ between the two feature commits.** `7cf31df` (skills repo) carries `Co-Authored-By: minimax/MiniMax-M3.1-Flash` and `Agent-Role: executor` per this repo's `STANDARDS.md`; `77e245d` (homelab repo) carries none, because that repo has no trailer rule.

## Standardization review

Three read-only standardizer runs after the task loop.

**doc-standardizer on the skills repo diff: FAIL, mechanical gaps only.** All four findings are closed by this close-out pass:

1. Missing execution report -> this report.
2. Missing decision records in `docs/artifacts/choices/` plus `index.md` rows -> 5 records written, 5 rows added.
3. The plan file has no explicit versioning line -> handled as one report line (Deviations 2 and Versioning); the approved plan file is deliberately left untouched.
4. Recommendation that the direct-to-`main` commit sits against the repo's feature-branch rule -> resolved by the user-approved override decision record (Choices candidate 3) and the Handoff note, since the user explicitly instructed direct commits on `main` for this run.

**doc-standardizer on the homelab diff: PASS, zero findings.** Catalog coverage confirmed: no homelab catalog enumerates opencode skills as a set, so no further catalog edit was owed there.

**code-standardizer on both diffs: PASS, zero findings.** Both diffs are markdown-only. The one new executable, the private wrapper, was checked for shell correctness: shebang, `exec`, quoted `"$@"`, mode 755, no non-stdlib dependencies.

**What remains:** nothing branch-caused. Pre-existing and out of scope: the four C7 warnings from `bin/skillctl check`.

## Documentation updates

Feature-commit side (Task 1): `README.md` and `AGENTS.md` catalog rows, `CHANGELOG.md` Added bullet, spec + plan committed with the skill. Homelab side (Task 4): `AGENTS.md` Key Facts bullet, `CHANGELOG.md` Added entry.

Close-out (this documenter pass):

- This execution report.
- `docs/artifacts/choices/`: 5 new decision records plus 5 `index.md` rows (see Choices).
- `CHANGELOG.md`: one `[Unreleased]` -> Added bullet for the close-out artifacts, in the file's existing style (mirrors the vendor-external-packs close-out bullet).

**README freshness check (re-read against the branch diff):** accurate. The `## Skills` table carries the `nas-index` row in correct alphabetical position and in the exact house format; the install quick-start command (`bin/skillctl sync --agent opencode`) matches `opencode-install.md` and is the command this run actually executed (Task 3); the layout tree needed no change (no command file was added); the Agents paragraph is untouched by this feature. No stale path, command, or description was found; nothing needed fixing.

## Final verification

Plan section "Final verification", all re-run at close-out:

| # | Check | Result | Output |
|---|---|---|---|
| 1 | `nas-index search "wiki" --corpus notes --limit 3` | PASS | exit 0, stderr empty; JSON: `query "wiki"`, 3 hits (all corpus `notes`), `fallback: null`; titles include `Topics to wiki extraction - 2026-11-25` (date 2026-11-25, score 3.88). Raw JSON elided from the quote: hit paths can carry a user name. |
| 2 | Installed skill present | PASS | `~/.config/opencode/skills/nas-index/SKILL.md`, 2761 bytes, regular file, byte-identical to the repo copy |
| 3 | One new commit per repo, nothing pushed | PASS | skills: `## main...origin/main [ahead 1]`; homelab: `## main...origin/main [ahead 7]` (pre-existing ahead 6 plus this feature's commit) |
| 4 | Censor gate on the committed skill file | PASS | `git show HEAD:skills/nas-index/SKILL.md | grep -cE 'rub[e]n|/hom[e]/|192\.168\.|rvdv-la[b]'` -> 0 |
| 5 | `bin/skillctl check` | PASS | `checks: 0 fail, 4 warn` |

The same two gates (censor regex and em-dash scan) were re-run by the documenter over every file in this close-out commit before staging: zero hits on both.

## Skills loaded

- `brainstorming`: the spec's decision forks (mechanism, scope, index handling, placement) with rejected alternatives.
- `writing-plans`: the four-task plan with exact file contents, `Depends:` lines, and verification commands.
- `verification-before-completion`: the per-task CLI verification batteries and the close-out re-runs above.
- `ponytail`: the mechanism is itself the lazy call: reuse the existing CLI through a skill instead of building an MCP server.
- `project-standardization` (artifacts convention): report and choices placement, default-write candidate ledger.
- `pr-description`, `release-description`: not loaded; no PR and no release in scope (direct-to-main run, push user-gated).
- `using-git-worktrees`: not loaded; this run commits directly on `main` per user instruction.

## ponytail: deferrals

- Nothing in the feature was deferred; the feature is itself a maximal-reuse play (zero new tool code, a 2-line wrapper, one skill file).
- Outline (team wiki) integration is deliberately deferred to a future feature; recorded in the choices registry (candidate 5).
- The four C7 warnings (`bin/skillctl check`) are pre-existing and out of scope.
- The nas-index local copy's drift versus its upstream source of truth is pre-existing and explicitly out of scope per the spec.

## Unverified items

- **Live agent-trigger behavior was not exercised.** Verification covered the CLI contract, the skill file's byte-identity and presence in the installed skills directory, and the installed skill count (26). The first real "what do I know about X" question in a fresh opencode session is the behavioral confirmation that the description triggers the skill load.
- The OR-fallback path and the stale-cache-with-stderr-warning path (index host unreachable) were not exercised in this run; all queries ran against a fresh local cache.
- Remote state: not verified beyond the `ahead` counters, because nothing is pushed by design.
- The private wrapper's behavior on a machine without `~/.local/bin` on PATH: untested (this box already had it on PATH); the skill documents the env-var alternative for such machines.

## Dispatch Log

- Task 1 (public skill + catalogs + artifact pair): executor, then reviewer. PASS. Commit `7cf31df` (trailers: `Co-Authored-By: minimax/MiniMax-M3.1-Flash`, `Agent-Role: executor`).
- Task 2 (private wrapper): executor, then reviewer. PASS. No commit (unversioned by design).
- Task 3 (deployment via skillctl sync): executor, then reviewer. PASS. No commit.
- Task 4 (homelab docs): executor, reviewer found 1 issue (changelog entry placement), commit amended (`8bfe688` -> `77e245d`), reviewer re-check: PASS. Commit `77e245d` (no trailers; that repo has no trailer rule).
- Structure review: doc-standardizer (skills repo diff), doc-standardizer (homelab diff), code-standardizer (both diffs), dispatched read-only.
- Close-out: documenter (this pass).
- No oracle dispatch: no task failed verification twice.

## Choices

Candidate ledger: 7 candidates enumerated from the run material (the orchestrator's list of 6 plus the spec's run-local placement decisions). 5 recorded as cross-feature decision records; 2 disqualified by name below. No choices-registry entry is superseded by this run (Supersedes: none).

| # | Candidate | Record |
|---|---|---|
| 1 | Mechanism: a global opencode skill invoking the existing CLI, instead of an MCP server or a new tool wrapper (Hermes parity, zero new tool code, no venv or registration) | 2026-11-29-cli-capabilities-via-skill-not-mcp-decision.md |
| 2 | Public-safe skill text plus a private unversioned PATH wrapper holding the only personal absolute path | 2026-11-29-public-skill-private-path-wrapper-decision.md |
| 3 | Direct Conventional Commit on `main` for this run (no branch, no PR) despite the repo's spec-or-plan feature-branch default; user-instructed, push user-gated | 2026-11-29-user-directed-direct-to-main-decision.md |
| 4 | Read-only index usage on the workstation (search, recent, route); `index` and `doctor` never run there | 2026-11-29-nas-index-read-only-workstation-decision.md |
| 5 | Scope limited to the personal vault index; team-wiki (Outline) integration explicitly deferred to a future feature | 2026-11-29-nas-index-personal-vault-scope-decision.md |
| 6 | No version bump, no tag, no release | Disqualified: nothing was chosen; the repo declares no canonical version source, so the versioning policy applied itself (see Versioning) |
| 7 | Spec-local placement decisions: artifact pair canonical in the skills repo (user instruction), private specifics recorded in the homelab `AGENTS.md`, repo-canonical symlink rejected | Disqualified: run-local placement already recorded in the spec's Decisions table; constrains no future work beyond this feature's own files (the symlink rejection is captured as a rejected alternative in candidate 2's record) |

Records written: the 5 files listed above under `docs/artifacts/choices/`, each with a row appended to `docs/artifacts/choices/index.md`.

## Handoff

Nothing is pushed. The user reviews censoring in this public repo and then pushes both remotes manually:

- skills repo `main`: `7cf31df` (feature) plus this close-out docs commit; `origin/main` behind by both.
- homelab repo `main`: `77e245d` on top of the pre-existing ahead-6; the unrelated dirty MCP work stays uncommitted in the worktree, untouched by this feature.

Every file in this close-out commit passed the censor gate (zero hits on the personal-path, username, IP, and domain patterns) and the em-dash scan before staging. No branch, no PR, no tag, no release was created.

## Versioning

This repo declares no canonical version source (`AGENTS.md` has no `### Versioning` section; the CHANGELOG groups content milestones, not semantic versions), so no version bump, no `[X.Y.Z]` finalization, and no tag apply to this run. The homelab repo likewise declares no semantic versions. Pushing and any release cut remain user-invoked.

## Spec/plan not modified

The design spec and plan are untouched since commit `7cf31df` first added them. Deviations are recorded above and in the choices records, not by editing the approved documents. This report plus the 5 choices records are the only new artifacts in `docs/artifacts/` for this feature.

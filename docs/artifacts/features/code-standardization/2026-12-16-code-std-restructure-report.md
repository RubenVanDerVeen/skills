# Code-standardization restructure: Execution Report

- Date: 2026-12-16
- Spec: `docs/artifacts/features/code-standardization/2026-12-16-code-std-restructure-design.md` (frozen)
- Plan: `docs/artifacts/features/code-standardization/2026-12-16-code-std-restructure-plan.md` (frozen)
- Branch: `feat/code-std-restructure` from `main`
- Result: all 7 tasks reviewer-passed (4 after one fix round); structure review closed; unversioned repo, no PR, no bump, no tag

## Summary

The two-part feature shipped as planned.

Part 1, the loading mechanism: plans can now cite exact skill reference parts. The optional `**Load:**` block landed in the `writing-plans` task template (plan-format home), the runtime read rule landed in `agents/executor.md` (runtime home, first-match resolution against `.opencode/skills/`, repo-root `skills/`, then `~/.config/opencode/skills/`), and the `## What to load when` scenario load map (11 rows) replaced the per-language dispatch table in `code-standardization/SKILL.md` (self-selection home). `agents/executor.md` stayed at 44 lines, under the 55-line ceiling.

Part 2, the skill content: four new references (ordering, comments policy, naming vocabulary, Rust API guidelines) took the reference count from 7 to 11; the contradictory zero-comment greps in all five language files were replaced by the whitelist policy; tooling drift was harmonized (Biome row, goimports, Rust import sorter, complexity ceilings); c-cpp.md gained its "what the tools do not enforce" subsection; every new and edited section carries an `Authority:` line with a live-verified upstream URL. SKILL.md grew from 792 to 965 words with the frontmatter `description` byte-identical.

Verification held the baseline throughout: `bin/skillctl check` reports `0 fail, 4 warn` with exactly the pre-existing C7 set. No PR was requested for this run; the branch is left committed and unmerged.

## Branch and commits

13 commits on `feat/code-std-restructure`, oldest first:

| Commit | Subject |
|---|---|
| b943e66 | docs(code-standardization): add restructure spec and plan |
| 4811a20 | feat(skills): add cross-language declaration and member ordering reference |
| 626f9c8 | feat(skills): add naming vocabulary reference for concept-to-word consistency |
| 7b28d84 | feat(flow): plan tasks cite skill reference parts to load |
| e3cdeb4 | fix(skills): replace zero-comment greps with whitelist comment policy |
| 1a16aaa | fix(skills): correct naming research citation |
| 4c060fd | fix(skills): drop invented ordering rules from reference |
| b8caf71 | feat(skills): add Rust API guidelines reference and align rust import sorting |
| 315b34b | fix(skills): harmonize tooling drift and complete c-cpp tool section |
| c8acc47 | fix(skills): correct Rust API guideline examples |
| c17a993 | fix(skills): align import sorter list with tooling table |
| 4a5a6b3 | feat(skills): wire new references into code-standardization load map |
| e1005e9 | fix(skills): address structure review findings in code-standardization references |

## Files changed

18 files changed, 1863 insertions(+), 27 deletions(-) versus `main`.

| File | Lines | Role |
|---|---|---|
| `skills/writing-plans/SKILL.md` | +14 | `**Load:**` block in the task template plus `## Skill Part Loading` (plan-format home) |
| `agents/executor.md` | 2 (net 0) | runtime read rule appended inside the existing task-slice paragraph (runtime home) |
| `skills/code-standardization/SKILL.md` | 32 | `## What to load when` load map (11 rows), Cross-language references list, check 3 ordering pointer, Overview coverage sentence |
| `skills/code-standardization/references/ordering.md` | +213 (new) | cross-language file-level declaration order, member order, test order |
| `skills/code-standardization/references/comments-policy.md` | +319 (new) | whitelist comment policy, density heuristic, TODO ownership |
| `skills/code-standardization/references/naming-vocabulary.md` | +202 (new) | concept-to-word consistency, convergence table, rename discipline |
| `skills/code-standardization/references/rust-api-guidelines.md` | +174 (new) | Rust API design rules (C-NEWTYPE through C-EXAMPLE) |
| `skills/code-standardization/references/python.md` | 6 | whitelist-aware `## Comments` check line, authority, policy pointer |
| `skills/code-standardization/references/typescript-javascript.md` | 6 | same |
| `skills/code-standardization/references/c-cpp.md` | 17 | same, plus `### What clang-format and clang-tidy do not enforce` |
| `skills/code-standardization/references/go.md` | 6 | whitelist-aware check line (godoc named as passing) |
| `skills/code-standardization/references/rust.md` | 18 | check line, rustfmt.toml block, import-order wording, `## Naming` authority and pointer |
| `skills/code-standardization/references/tooling.md` | 12 | TS row, Rust row, goimports check line, `## Complexity ceilings` section |
| `README.md` | 2 | catalog row gains the new coverage phrase |
| `AGENTS.md` | 2 | catalog row gains the new coverage phrase |
| `CHANGELOG.md` | +10 | `[Unreleased]` Added (6) and Fixed (4) entries |
| `docs/artifacts/features/code-standardization/2026-12-16-code-std-restructure-design.md` | +192 (new) | spec |
| `docs/artifacts/features/code-standardization/2026-12-16-code-std-restructure-plan.md` | +663 (new) | plan |

## Standardization review

Both audits ran after Task 7, dispatched concurrently.

**doc-standardizer: PASS, zero findings.** Catalog rows, changelog, artifact layout, commit hygiene, and paths all conformed.

**code-standardizer: 6 quick-fix findings.** Four fixed in e1005e9 (one batched executor pass, reviewer re-check PASS):

1. Malformed `Authority:` line in ordering.md (an unnamed URL); rewritten as named source plus URL.
2. Duplicated `.clang-format`/`.clang-tidy` existence clause in c-cpp.md (the check line repeated the Toolchain intro); duplicate dropped.
3. Two tagged findings quoted inside one code block in comments-policy.md (markup glitch); reworded so each stands alone.
4. Hard-wrapped paragraph in tooling.md (the `## Complexity ceilings` intro); joined into single source lines.

Two findings deliberately excluded, with reasons:

- Missing trailing newline in c-cpp.md, go.md, python.md: verified pre-existing on `main` (confirmed again at close-out via `git show main:... | tail` byte checks); not branch-introduced, so out of this run's diff.
- `bin/skillctl sync --check` reporting STALE: a post-merge deployment step on the user's global opencode config, not a branch file change; the global config lives outside git per the 2026-12-01-agent-config-outside-git decision.

Nothing remains as an open recommendation from either audit.

## Documentation updates

- This report: `docs/artifacts/features/code-standardization/2026-12-16-code-std-restructure-report.md`.
- Choices entry: `docs/artifacts/choices/2026-12-16-code-standardization-single-skill-loading-decision.md` per spec section 9, plus its `index.md` row. No existing entry is superseded.
- `CHANGELOG.md`: Task 7's `[Unreleased]` entries verified accurate against the commit list. Added at close-out: one Added line for the report plus choices record, and five Fixed lines covering the per-task fix commits (naming citation, invented ordering rules, Rust example corrections, import-sorter list alignment) and the structure-review quick-fix pass, none of which were previously in the changelog.
- `README.md` and `AGENTS.md` code-standardization rows: updated in Task 7; verified correct, consistent with each other, and carrying the required phrase unchanged. No duplication attempted.
- `README.md` and `AGENTS.md` writing-plans rows (freshness fix): both rows now mention the `**Load:**` block, the one user-facing feature of this branch that had no catalog mention.
- README freshness check: all path references exist; `bin/skillctl sync --agent opencode` is a valid invocation (checked against the CLI usage string); the "9-step bootstrap" claim matches opencode-install.md's nine numbered steps; the Layout block and Agents/External-skills sections are unaffected by this branch and accurate.
- `opencode-install.md`, `external-skills.md`, `commands/standardize-code.md`: checked, no change needed. The install doc's Verify section names only brainstorming, caveman, stop-slop, ponytail, drawio-pro; external-skills.md catalogs external packs only; the command still points at the skill's four checks, whose names did not change.
- `agents/README.md`: the code-standardizer roster row now under-describes the audit scope (it predates the new ordering, comment-policy, naming-vocabulary, and Rust API coverage). Left untouched: this phase's scope limits forbid edits under `agents/`. Noted here as a follow-up recommendation for the next executor pass.

## Verifier output

Final state; items marked (re-run) were re-executed by the documenter at close-out and matched.

- `bin/skillctl check` -> `checks: 0 fail, 4 warn` (re-run). The 4 warnings are exactly the pre-existing baseline C7 set (finish.md, full-cycle.md, goal.md, iterate-skill.md). `PASS C6 all skills present in both catalogs`, `PASS C1 no em-dashes in tracked markdown`, `PASS C8 no forbidden paths`.
- `ls skills/code-standardization/references/ | wc -l` -> 11 (re-run). Was 7 on `main`.
- `wc -l agents/executor.md` -> 44 (re-run); ceiling 55.
- `opencode debug agents 2>&1 | grep -i executor` -> executor agent present, parses with no validation error (re-run).
- SKILL.md word count: 792 on `main`, 965 after (re-run). Frontmatter `description` byte-identical: `git diff main -- skills/code-standardization/SKILL.md | grep -c "^[+-]description:"` -> 0 (re-run).
- Per-task greps, final state: ordering.md has 10 `###` subsections and 11 `Authority:` lines (re-run; the 11th is the `## Test order` authority pointing at the per-language `## Testing` sections). The old zero-comment greps (`grep -rn 'grep -vE "ponytail:|TODO' skills/code-standardization/references/`) return 0 hits, was 5 (re-run). `grep -rn "Full policy, density heuristic"` -> 5 (re-run). `grep -rn "TODO[^(]"` -> 33 (re-run). rust.md: `rust-api-guidelines` 1 hit, `nightly` 2, `reorder_imports = true` 2. tooling.md: `goimports -l` 1, `Biome` 1, `reorder_imports = true` 1. c-cpp.md: `What clang-format and clang-tidy do not enforce` 1. SKILL.md: `What to load when` exactly 1.
- Trailing-newline pre-existence re-verified: `main`'s c-cpp.md, go.md, and python.md all end without a final newline (byte-level check on `git show main:<file>`), confirming the excluded finding predates the branch.

## Skills loaded

- `code-standardization`: every content task worked from its cited reference slices; Tasks 5 and 6 exercised the new `**Load:**` convention (rust.md and python.md respectively).
- `writing-plans`: Task 1 edited its task template, the format home of the `**Load:**` block.
- `rubens-project-standardization`: its `references/artifacts.md` supplied the report and choices layout for this close-out.
- `verification-before-completion`: the discipline behind every task gate and this close-out's re-run checks.
- Deliberately not loaded: `pr-description` (no PR requested for this run), `release-description` (unversioned repo, no release).

## ponytail: deferrals

- The quick-fix path gets no Load block: a quick fix is one obvious fix; YAGNI (spec 3.4).
- No enforcement tooling for the new ordering and comment rules: they stay agent checks; the repo stays markdown-only (spec non-goal).
- Missing trailing newlines in c-cpp.md, go.md, python.md left as-is: pre-existing on `main`, not this branch's diff.
- `bin/skillctl sync --check` STALE left to the user's post-merge deployment step: global config, outside git.
- No version bump, no tag, no release, no PR: unversioned repo and no PR requested.

## Unverified items

- The Rust code examples in rust-api-guidelines.md are illustrative snippets, never compiled: this repo has no Rust toolchain, and the rules are agent checks, not linters.
- The upstream authority URLs were live-verified by the dossier on 2026-12-15, before the spec froze; they were not re-fetched during execution or close-out.
- The `skillctl sync --check` STALE state is reported from the code-standardizer audit output and was not re-run at close-out (deployment step, outside this run's scope).

## Dispatch Log

- Wave 1 (parallel, disjoint files): Task 1 (writing-plans SKILL.md plus agents/executor.md), Task 2 (ordering.md), Task 3 (comments-policy.md plus five language check lines), Task 4 (naming-vocabulary.md). One executor plus one reviewer each. Tasks 2 and 4 each needed one fix round: executor re-dispatch, reviewer re-check (4c060fd, 1a16aaa).
- Wave 2 (parallel): Task 5 (rust-api-guidelines.md plus rust.md), Task 6 (tooling.md plus c-cpp.md). Both needed one fix round (c8acc47, c17a993).
- Wave 3: Task 7 (SKILL.md load map, catalog rows, changelog). PASS on first review.
- Structure review: doc-standardizer and code-standardizer dispatched concurrently after Task 7. doc PASS; code returned 6 quick-fix findings; one executor quick-fix pass (e1005e9); reviewer re-check PASS.
- Close-out: this documenter (report, choices entry, index row, changelog and catalog updates).
- Defaults taken during tasks: Task 2's `## Test order` carries an 11th `Authority:` line (the plan asked for 10 or more). Task 5's closing Verification section is a `###` subsection of Overview, giving 9 `##` headings exactly as the plan's step 2 lists. Task 6's tooling.md Rust row uses rust.md's fuller wording rather than the plan's compressed literal, because the task interface required the two files to match. Task 7's catalog rows read "Also declaration and member ordering, comments policy, naming vocabulary, Rust API guidelines." with the "Also " prefix and final period for readability; the required phrase is intact. Fix commits landed as separate follow-ups rather than amends, keeping history linear and each reviewer pass auditable.

## Choices

Candidate ledger, all 20 candidates from the run material, each with a disposition. One consolidated entry was written per the spec's section 9 instruction (the run's choices are one interlocking decision cluster; splitting them across files would separate the loading mechanism from the content decisions that motivated it): `docs/artifacts/choices/2026-12-16-code-standardization-single-skill-loading-decision.md`.

| # | Candidate | Disposition |
|---|---|---|
| 1 | code-standardization stays one skill, no per-language split | recorded (entry, Choice) |
| 2 | Plan-cited optional `**Load:**` block as the primary skill-part loading channel | recorded (entry, Choice) |
| 3 | Split ownership: format rule in writing-plans, runtime rule in executor.md, self-selection map in SKILL.md | recorded (entry, Choice) |
| 4 | Runtime resolution first-match: `.opencode/skills/`, repo-root `skills/`, `~/.config/opencode/skills/` | recorded (entry, Choice) |
| 5 | One cross-language ordering.md with per-language subsections | recorded (entry, Sub-decisions) |
| 6 | Separate rust-api-guidelines.md; rust.md keeps the naming subset | recorded (entry, Sub-decisions) |
| 7 | Authority-line convention (source plus URL) on new and edited sections | recorded (entry, Sub-decisions) |
| 8 | Whitelist comment policy replacing the zero-comment greps | recorded (entry, Sub-decisions) |
| 9 | Density heuristic: one quick-fix finding per file, not per comment | recorded (entry, folded into the whitelist sub-decision) |
| 10 | Naming project override at `.agents/naming.md` with an AGENTS.md `## Naming` fallback | recorded (entry, Sub-decisions) |
| 11 | Rename discipline: one commit, grep-verified, no half-renames | recorded (entry, Sub-decisions) |
| 12 | Complexity ceilings: cyclomatic 10 shared, clang-tidy cognitive 30 as C/C++ secondary | recorded (entry, Sub-decisions) |
| 13 | Tooling prescription: Prettier plus ESLint (Biome named once), goimports, rustfmt `reorder_imports` | recorded (entry, Sub-decisions) |
| 14 | Scenario load map `## What to load when` (11 rows) replacing the dispatch table | recorded (entry, Choice) |
| 15 | Unversioned repo: no bump, no tag, no release | already recorded: 2026-12-01-skills-repo-unversioned-decision.md (active) |
| 16 | Dropped the Microsoft TypeScript wiki note | disqualified: the citation never existed in the skill; dropping a non-existent correction constrains nothing |
| 17 | Structure-review findings fixed in one batched commit, two excluded | disqualified: run-local review handling, fully recorded in this report's Standardization review section; constrains no future work |
| 18 | Fabricated "The Philosophy of Program Naming" citation replaced with the real Feitelson et al. paper | recorded (entry, folded into the authority-line sub-decision) |
| 19 | Spec 3.3's "nine rows" superseded by the plan's 11-row table | disqualified: arithmetic slip in the spec, corrected by the plan's explicit table; supersession noted in Spec/plan not modified below, no durable constraint |
| 20 | Per-task verification gate (skillctl baseline plus task greps, `opencode debug agents` after the executor edit) | disqualified: plan-local verification discipline already stated in the plan header and this report's Verifier output; the debug-agents part is already recorded in 2026-12-01-opencode-debug-agents-decision.md |

## Handoff

Branch `feat/code-std-restructure` is committed, not merged, no PR opened (none requested). Merging, and the post-merge `bin/skillctl sync` deployment step, remain user-invoked.

## Versioning

Unversioned repo (2026-12-01-skills-repo-unversioned-decision.md): no version bump, no tag, no release description. The `CHANGELOG.md` `[Unreleased]` section is the only version-surface record.

## Spec/plan not modified

The spec and plan stayed frozen through execution and close-out. The one supersession, spec 3.3's "nine rows" wording versus the plan's explicit 11-row load-map table, is recorded here and in the ledger above, not edited into the frozen files.

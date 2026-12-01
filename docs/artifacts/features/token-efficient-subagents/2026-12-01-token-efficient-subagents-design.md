# Token-efficient subagent flows (design)

Date: 2026-12-01
Status: approved (frozen at dispatch)
Scope repo: /home/ruben/projects/Tools/skills, plus one docs-only edit in /home/ruben/projects/Tools/matrium

## Problem

Measured token waste in the matrium "ODE events slice" full flow (Nov 29, MiniMax-M3.1-Flash, from `~/.local/share/opencode/opencode.db`):

- Orchestrator ended at 144k context (76 min wall). Executor Task 2 ended at 188k context, 77 assistant turns, 9.9M billed tokens.
- Whole plan file (37.5kB) re-read in 4 separate sessions (orchestrator + 3 executors): ~150kB of identical content billed 4 times.
- Executor Task 1 burned 142kB on reads, mostly re-reading files after editing them.
- Executor Task 2 ran 75 shell calls producing 172kB of output (build/test cycles, full output each time).
- The Task 2 dispatch prompt alone was 27kB: the orchestrator pasted plan content the executor then re-read from the plan file anyway. Double billing.

None of this buys quality: it is duplication, not information.

## Goals

1. Cut duplicated context in orchestrator/executor subagent sessions without removing information the agents act on.
2. Land every lever at its natural source of truth: plan format in `skills/writing-plans`, runtime behavior in `agents/executor.md` and `agents/orchestrator.md`, project commands in the target project's AGENTS.md.
3. Keep agent definitions thin: additions must be net-positive (roughly 1-2kB of added prompt text vs 30-150kB saved per full flow).
4. Executor.md stays under ~55 lines, orchestrator.md under ~65 (currently 40 and 54).

## Non-goals (deferred to a later speed run, measured against the new baseline)

- Model routing per subagent (faster/cheaper model for mechanical executors).
- Parallel review waves (reviewer while next executor runs).
- Reviewer skipping for trivial task classes.
- Reasoning-effort tuning (quality risk; belongs with model routing).
- Changes to reviewer, documenter, explore, or lazy-dev agent definitions (only orchestrator and executor were measured; extend later if re-measurement justifies).
- opencode configuration changes (compaction, output truncation settings).
- A measurement harness: re-measure manually after the next full flow using the same session-DB queries.

## Approaches

1. **All rules in the agent definitions.** Put every hygiene rule into executor.md and orchestrator.md. Pro: one place. Con: two defs grow, rules about plan structure live far from the plan skill that defines the structure, and per-project command hygiene cannot be expressed at all.
2. **Split ownership (recommended).** Plan-format convention in `skills/writing-plans/SKILL.md`; runtime context rules in the two agent defs; quiet verification commands in the target project's AGENTS.md. Each file teaches the part it owns; agent defs stay thin.
3. **Structural: per-task brief files.** Plans emit one brief file per task; executors get only a path. Strongest guarantee, but duplicates plan content on disk, complicates plan writing and review, and lever 1+2 already remove the duplication that this would prevent. Overkill.

Recommendation: approach 2. It is the minimal change that removes the measured duplication.

## Design

### Lever 1: task-section reads (writing-plans + executor)

`skills/writing-plans/SKILL.md` gains a short "Task isolation" subsection in the Task Structure area stating: every `### Task N` block must be self-contained (Files, Depends, Interfaces, Steps, commit message), because an executor sees only its own task block. It already mostly holds; the skill makes it an explicit rule.

`agents/executor.md` gains the read pattern: locate your task with `grep -n "^### Task " <plan>`, then `read` the plan with `offset`/`limit` for exactly your task's line range. Never read the whole plan or spec; read only sections a task's steps explicitly cite. Files named in the task's `Files:` block are read in full as needed.

Heading pattern is `^### Task ` (trailing space) so code-block false positives like `#[allow(...)]` or `## [0.23.0]` inside task bodies do not match.

### Lever 2: dispatch prompts point, do not paste (orchestrator)

`agents/orchestrator.md` step 3 gains: a dispatch prompt carries the plan path, the task number, one line of acceptance criteria, and the verification command pointer. Never paste plan or spec content into the prompt; the executor reads its own task section. Cap prompts at roughly 30 lines.

### Lever 3: executor context hygiene (executor)

`agents/executor.md` bullet list gains, as compact additions to existing bullets rather than a new section:

- No full-file re-read after an edit: the edit output already shows the changed region; verify anchors with `grep`.
- Batch verification: one combined command per check cycle, not one command per assertion.
- Keep tool output quiet: `cmd 2>&1 | tee /tmp/opencode/<slug>.log | tail -n 30` (full log stays on disk; widen with grep on the log when something fails). Test/build commands copied from the project's AGENTS.md get the same treatment.

### Lever 4: quiet verification commands (matrium AGENTS.md)

The `## Commands` section of `/home/ruben/projects/Tools/matrium/AGENTS.md` gets quiet forms for the default build/test lines: `cargo build --workspace --exclude matrium-slicot-sys 2>&1 | tee /tmp/opencode/build.log | tail -n 20` and the same pattern for the default test line, with one sentence noting full logs land in the tee target and agents should tail, not stream. The control/ODE suite lines stay as-is (executor task scope decides when they run); the rule in executor.md covers quieting them at call time.

Docs-only edit: lands directly on matrium `main` as a single `docs:` commit (allowed by its AGENTS.md "Small fixes and docs-only edits may land on the default branch"). No version bump (matrium is at 0.23.0 with a release tag dated 2026-11-29; a docs tweak is not a release).

### What already works (no changes)

Per-task fresh executor sessions; explore subagent keeping recon out of the main thread; cache behavior (cache-read dominant, cache-write 0); the Interfaces block in the plan template (it is how a task-isolated executor learns neighboring task names, so isolation does not lose cross-task knowledge).

## Constraints

- No em-dashes in any tracked markdown (repo rule C1, pre-commit hook).
- No catalog changes: no new skills, commands, or agents; existing rows already describe these files at the right altitude.
- skills repo keeps CHANGELOG.md with `## [Unreleased]`: each task adds its entry line in its own commit.
- skills repo AGENTS.md has no `### Versioning` section: unversioned, no bump.
- Spec and plan are frozen at dispatch (choice 2026-10-21): executors treat them as immutable inputs.
- matrium CHANGELOG currently has no `[Unreleased]` section; the matrium task adds one with a single Changed line rather than leaving the section absent while touching repo conventions.
- `bin/skillctl sync` must run after the agent def changes, or the repo changes have no effect on actual subagent behavior (active copies live in `~/.config/opencode/agents/`). Post-sync, opencode needs a restart to reload agents; report this to the user, do not attempt it.

## Verification

1. `bin/skillctl check` in the skills repo: 0 fail; the 4 pre-existing C7 warnings may remain; no new warnings.
2. `opencode agent list` parses and `opencode debug agent executor` / `opencode debug agent orchestrator` resolve (agents/README.md maintenance rule).
3. Section addressing proof on a real plan: `grep -n "^### Task " /home/ruben/projects/Tools/matrium/docs/artifacts/features/ode-suite-slice-2/2026-11-29-ode-suite-slice-2-plan.md` returns exactly the task headings, and a `read` with offset/limit over one returned range yields exactly that task.
4. `bin/skillctl sync --check` reports drift before sync, and after `bin/skillctl sync` the repo `agents/executor.md` and `agents/orchestrator.md` are byte-identical to `~/.config/opencode/agents/` copies.
5. matrium: exactly one `docs:` commit on `main`, tree clean, `git show --stat` names only AGENTS.md and CHANGELOG.md.

## Risks and mitigations

- Tail truncation hides failure detail: full output always tees to disk first; on failure, widen by grepping the log. Information is never destroyed, only not streamed.
- Executor skips context a task genuinely needs: the Interfaces block carries cross-task names; task steps cite spec sections explicitly; the rule reads "read sections the task cites", not "read nothing".
- New rules ignored in practice: keep each rule one imperative sentence inside the bullet list the executor already follows; re-measure after the next full flow and tighten if the numbers do not move.
- Agent def growth eats the savings: hard line ceilings in Goals item 4; the lazy-dev gate checks this.

## Future work

Re-measure orchestrator/executor end-context and billed tokens after the next full flow in any project (same session-DB method). Then the speed run: model routing per subagent, parallel review waves, reviewer skipping for trivial task classes, reasoning-effort tuning.

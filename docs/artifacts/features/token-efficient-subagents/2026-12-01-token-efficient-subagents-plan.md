# Token-efficient subagent flows (plan)

Date: 2026-12-01
Spec: `docs/artifacts/features/token-efficient-subagents/2026-12-01-token-efficient-subagents-design.md` (approved, frozen; do not edit spec or plan)
Branch (skills repo): `feat/agents-lean-context`, cut from `main` before Task 1 dispatch
Second repo: `/home/ruben/projects/Tools/matrium` (Task 2 lands directly on its `main`; docs-only edit is allowed there by its AGENTS.md)
Versioning: skills repo AGENTS.md declares no `### Versioning` section: unversioned, no bump. matrium is versioned (Cargo.toml 0.23.0) but this is a docs-only change: no bump, no release, per spec.
Commit style: Conventional Commits 1.0.0. Agent-authored commits carry `Co-Authored-By: <short-provider>/<Model>` and `Agent-Role: <role>` trailers; the executor substitutes its own actual provider and model. No em-dashes in any markdown (pre-commit hook enforces).
Parallel safety: Task 1 and Task 2 touch disjoint repos and run in the same wave. Task 3 waits for both.
Restart note: after `bin/skillctl sync`, opencode must be restarted to reload agent definitions; the run reports this to the user and does not attempt the restart.

### Task 1: Lean-context conventions in the skills repo

**Files:**
- Modify: `skills/writing-plans/SKILL.md` (insert one section after `## Task Structure`, before `## Parallel Readiness`)
- Modify: `agents/executor.md` (insert two bullets after the "Read the relevant files" bullet; extend the verification bullet)
- Modify: `agents/orchestrator.md` (append one sentence to the end of the step 3 line)
- Modify: `CHANGELOG.md` (one entry under `## [Unreleased]`)

**Depends:** none

**Interfaces:**
- Consumes: none
- Produces: the convention text below, verbatim; Task 3 syncs these files into `~/.config/opencode/` and validates them with `opencode agent list` and `opencode debug agent`.

These are markdown convention files, no test framework applies. Verification is `bin/skillctl check` plus targeted greps. Exact insert text follows; match surrounding formatting (these agent defs have no markdown headings, only frontmatter plus prose and bullets).

- [ ] **Step 1: Read the four target files**

Read `skills/writing-plans/SKILL.md`, `agents/executor.md`, `agents/orchestrator.md`, and `CHANGELOG.md` in the repo root at `/home/ruben/projects/Tools/skills`. Confirm the anchors named above exist: `## Task Structure` and `## Parallel Readiness` headings in the skill; the bullets `Read the relevant files before editing...` and `Verify beyond unit tests:...` in executor.md; the numbered step 3 beginning `3. Per wave: compute the ready set...` in orchestrator.md.

- [ ] **Step 2: Insert the Task Isolation section into the writing-plans skill**

In `skills/writing-plans/SKILL.md`, insert this section between the end of the `## Task Structure` template fence and the `## Parallel Readiness` heading (blank line before and after):

```markdown
## Task Isolation

An executor sees only its own task block, so every `### Task N` must be
self-contained: its own Files, Depends, Interfaces, Steps, and commit
message, with no reliance on prose outside the block. Write task headings
exactly as `### Task N: title` on their own line so they stay addressable:
executors locate their slice with `grep -n "^### Task " <plan>` and `read`
only that line range with `offset` and `limit`, never the whole plan. The
Interfaces block is the only channel for cross-task knowledge; keep it
complete.
```

- [ ] **Step 3: Insert the read-pattern and no-reread bullets into executor.md**

In `agents/executor.md`, in the "For your one task:" bullet list, insert these two bullets directly after the `Read the relevant files before editing` bullet and before the verify bullet:

```markdown
- Read only your task's slice of the plan and spec: locate it with `grep -n "^### Task " <plan>`, then `read` the plan with `offset` and `limit` for exactly your task's line range. Never read a whole plan or spec; read only the sections your task's steps cite. Files named in the task's `Files:` block are read in full.
- After an edit, do not re-read the whole file: the edit output already shows the changed region; confirm anchors with `grep`.
```

- [ ] **Step 4: Extend the verification bullet in executor.md**

In the same bullet list, extend the `Verify beyond unit tests:` bullet by appending this sentence at its end (after `Skip commands that do not exist; do not invent new ones.`):

```markdown
Run one combined verification command per check cycle, not one command per assertion, and keep output quiet: `<cmd> 2>&1 | tee /tmp/opencode/<slug>.log | tail -n 30` puts the full log on disk, so on failure widen by grepping the log instead of rerunning with full output.
```

The full bullet stays one bullet; do not split it into a new section.

- [ ] **Step 5: Append the dispatch-prompt rule to orchestrator.md step 3**

In `agents/orchestrator.md`, append this sentence to the end of the step 3 line (the line starting `3. Per wave: compute the ready set`), keeping it on the same physical line:

```markdown
Dispatch prompts point, they never paste: each prompt carries the plan path, the task number, one line of acceptance criteria, and the verification command pointer, capped at roughly 30 lines; the executor reads its own task section from the plan, so plan or spec content inside the prompt is double billing.
```

- [ ] **Step 6: Add the CHANGELOG entry**

In `CHANGELOG.md` at the repo root, add one entry under `## [Unreleased]` matching the entry style already used there, wording: lean subagent context conventions: executors read only their plan task section, no full-file rereads after edits, batched and quiet verification output, orchestrator dispatch prompts point instead of pasting.

- [ ] **Step 7: Verify**

Run from `/home/ruben/projects/Tools/skills`:

```bash
bin/skillctl check
```
Expected: `checks: 0 fail, 4 warn` (the 4 C7 warnings are pre-existing; 0 fail required).

```bash
grep -c "^## Task Isolation" skills/writing-plans/SKILL.md
grep -c "grep -n" agents/executor.md
grep -c "Dispatch prompts point" agents/orchestrator.md
```
Expected: `1`, `1`, `1`. (No separate em-dash scan: `bin/skillctl check` C1 and the pre-commit hook both fail on em-dashes in these tracked files.)

Section-addressing proof on a real plan (validates the pattern the rules teach):

```bash
grep -n "^### Task " /home/ruben/projects/Tools/matrium/docs/artifacts/features/ode-suite-slice-2/2026-11-29-ode-suite-slice-2-plan.md
```
Expected: exactly 3 lines, `31:### Task 1: ...`, `314:### Task 2: ...`, `730:### Task 3: ...`.

- [ ] **Step 8: Commit**

Stage and commit exactly the four files with a pathspec commit and trailers (substitute your actual provider and model in the trailer):

```bash
git add skills/writing-plans/SKILL.md agents/executor.md agents/orchestrator.md CHANGELOG.md
git commit -m "feat(agents): lean subagent context conventions

Executors read only their plan task section (grep heading, then
offset/limit read), skip full-file rereads after edits, and batch
verification with tee-to-file quiet output. Orchestrator dispatch
prompts point at plan tasks instead of pasting their content.
writing-plans now requires self-contained, addressable task blocks.

Co-Authored-By: minimax/MiniMax-M3.1-Flash
Agent-Role: executor" -- skills/writing-plans/SKILL.md agents/executor.md agents/orchestrator.md CHANGELOG.md
```

Report: commit hash, the check output, and the four grep counts.

### Task 2: Quiet verification commands in matrium

**Files:**
- Modify: `/home/ruben/projects/Tools/matrium/AGENTS.md` (the two default build/test lines in `## Commands`, around lines 22-37)
- Modify: `/home/ruben/projects/Tools/matrium/CHANGELOG.md` (new `## [Unreleased]` section on top)

**Depends:** none

**Interfaces:**
- Consumes: none
- Produces: quiet default build/test commands in matrium's AGENTS.md; Task 3 verifies the resulting commit.

All git commands for this repo use `git -C /home/ruben/projects/Tools/matrium`. This is a docs-only edit: it lands directly on matrium `main` as a single commit (its AGENTS.md allows docs-only edits on the default branch), no branch, no bump. Do not touch the skills repo in this task.

- [ ] **Step 1: Read the target files**

Read `/home/ruben/projects/Tools/matrium/AGENTS.md` (confirm the `## Commands` section and the default build/test bullet) and the head of `/home/ruben/projects/Tools/matrium/CHANGELOG.md` (confirm top section is `## [0.23.0] - 2026-11-29`, no `[Unreleased]`).

- [ ] **Step 2: Replace the default build/test bullet**

In `## Commands`, replace the bullet that currently reads (line-wrapped in the source):

```markdown
- Build/test (default, Fortran-free): `cargo build --workspace
  --exclude matrium-slicot-sys` / `cargo test --workspace
  --exclude matrium-slicot-sys` (the sys crate needs gfortran + cmake)
```

with:

```markdown
- Build/test (default, Fortran-free): `cargo build --workspace
  --exclude matrium-slicot-sys 2>&1 | tee /tmp/opencode/build.log |
  tail -n 20` / `cargo test --workspace --exclude matrium-slicot-sys
  2>&1 | tee /tmp/opencode/test.log | tail -n 30` (the sys crate needs
  gfortran + cmake; full logs land in the tee targets, so agents tail
  them instead of streaming)
```

Leave every other command line in the section unchanged (control suite, ODE suite, run tool, GUI, benches, CLI timing, contract target, stdctl line).

- [ ] **Step 3: Add the Unreleased section to the matrium CHANGELOG**

At the top of `/home/ruben/projects/Tools/matrium/CHANGELOG.md`, directly under the Keep a Changelog header block and above `## [0.23.0] - 2026-11-29`, insert (matching the file's existing heading and list style):

```markdown
## [Unreleased]
### Changed
- AGENTS.md default build and test commands now tee full logs to `/tmp/opencode/` and show only the tail, keeping subagent context small.
```

- [ ] **Step 4: Verify**

```bash
grep -n "tee /tmp/opencode" /home/ruben/projects/Tools/matrium/AGENTS.md
grep -n "^## \[Unreleased\]" /home/ruben/projects/Tools/matrium/CHANGELOG.md
git -C /home/ruben/projects/Tools/matrium status --short
```
Expected: two grep hits in AGENTS.md (build and test lines), one `[Unreleased]` hit, and ` M AGENTS.md` plus ` M CHANGELOG.md` as the only status lines. (No separate em-dash scan: matrium's pre-commit hook P1 rejects em-dashes in staged markdown at the commit step.)

- [ ] **Step 5: Commit on matrium main**

```bash
git -C /home/ruben/projects/Tools/matrium add AGENTS.md CHANGELOG.md
git -C /home/ruben/projects/Tools/matrium commit -m "docs: quiet default verification commands in AGENTS.md

Default build and test commands tee full logs to /tmp/opencode/ and
show only the tail, so agent sessions stop streaming full compiler
and test output into context.

Co-Authored-By: minimax/MiniMax-M3.1-Flash
Agent-Role: executor" -- AGENTS.md CHANGELOG.md
```

Substitute your actual provider and model in the trailer. Report the commit hash and the grep outputs.

### Task 3: Sync agent definitions and close out verification

**Files:**
- None modified in either repo (command-only task; no commit)

**Depends:** Task 1, Task 2

**Interfaces:**
- Consumes: Task 1's edited `agents/executor.md`, `agents/orchestrator.md`, and `skills/writing-plans/SKILL.md` (sync sources), Task 2's matrium commit (final state check).
- Produces: synced active copies in `~/.config/opencode/agents/` and `~/.config/opencode/skills/writing-plans/`, plus the final verification record for the run report.

- [ ] **Step 1: Confirm repo states**

```bash
git -C /home/ruben/projects/Tools/skills branch --show-current
git -C /home/ruben/projects/Tools/skills log -1 --oneline
git -C /home/ruben/projects/Tools/skills status --short
```
Expected: `feat/agents-lean-context`, the Task 1 commit hash, clean tree apart from pre-existing untracked `.claude/`.

```bash
git -C /home/ruben/projects/Tools/matrium log -1 --stat
```
Expected: the Task 2 docs commit touching exactly `AGENTS.md` and `CHANGELOG.md`, on `main`.

- [ ] **Step 2: Check drift, then sync**

```bash
bin/skillctl sync --check
```
Expected: drift (MISSING or STALE) reported for `agents/executor.md`, `agents/orchestrator.md`, and `skills/writing-plans`.

```bash
bin/skillctl sync
```
Expected: copies land; the script prints its restart reminder (restart opencode to reload agents).

- [ ] **Step 3: Prove the active copies are identical and parse**

```bash
diff /home/ruben/projects/Tools/skills/agents/executor.md ~/.config/opencode/agents/executor.md
diff /home/ruben/projects/Tools/skills/agents/orchestrator.md ~/.config/opencode/agents/orchestrator.md
diff -r /home/ruben/projects/Tools/skills/skills/writing-plans ~/.config/opencode/skills/writing-plans
```
Expected: no output from any diff (byte-identical).

```bash
opencode agent list
opencode debug agent executor
opencode debug agent orchestrator
```
Expected: both agents listed and both debug outputs resolve (model shows `minimax-coding-plan/MiniMax-M3.1-Flash` or the repo's pinned value).

- [ ] **Step 4: Report**

No commit. Report: sync drift before and after, diff results, agent list/debug results, matrium commit hash, and the explicit note that opencode needs a restart before the new agent definitions take effect (the current session and any running subagents still use the old copies).

# Build agent implementation plan

- Date: 2026-12-16
- Spec: `docs/artifacts/features/build-agent/2026-12-16-build-agent-design.md`
- Branch: `feat/build-agent` (Conventional Branch 1.1.0)
- Versioning: unversioned, no bump. No `### Versioning` section in this repo's AGENTS.md; the repo is deliberately unversioned (choice `2026-12-01-skills-repo-unversioned`).
- Testing: no test harness exists for agent markdown. TDD does not apply; every task verifies with shell commands instead (`bin/skillctl check`, `wc -l`, `grep`, `opencode debug agents`).
- Attribution: every commit carries `Co-Authored-By: <provider>/<model>` (short provider form, never the long registry provider ID) and `Agent-Role: <role>` trailers per `STANDARDS.md`. Executors use their own model slug.

## File structure

- Create `agents/build.md`: the agent definition, source of truth in-repo. V1 frontmatter, one dense body. Overrides the built-in OpenCode `build` agent by same ID once synced.
- Modify `agents/README.md`: `## The set` table row plus a sentence in the dispatch-graph paragraph.
- Modify `AGENTS.md`: `agents/` tree comment plus the agent-definitions paragraph enumeration.
- Modify `README.md`: agent paragraph plus tree comment.
- Modify `opencode-install.md`: the `opencode debug agents` verify list.
- Deploy outside git: `~/.config/opencode/agents/build.md` via `bin/skillctl sync` (Task 3).

No measurement-table changes in `agents/README.md`: the token table already carries the pre-roster-change staleness note and a re-measure-before-quoting instruction.

### Task 1: Create the build agent definition

**Files:**
- Create: `agents/build.md`

**Depends:** none

**Interfaces:**
- Consumes: none.
- Produces: `agents/build.md` (V1 frontmatter, ID `build`, mode `primary`, model `zai-coding-plan/glm-5.3` variant `high`). Task 2's catalog text describes this agent; Task 3 syncs and validates it.

- [ ] **Step 1: Read the roster conventions**

Read `agents/planner.md` in full: it is the roster's primary + GLM + `variant: high` + quoted-hex precedent and the frontmatter template this file follows. Read `agents/executor.md` for body prose style, plus the maintenance notes at the end of `agents/README.md`. Do not mix V2 fields (`permissions`, `system`, `request`, `disabled`) into this V1 file.

- [ ] **Step 2: Write `agents/build.md` with exactly this content**

````markdown
---
description: Primary coding agent for direct build requests: implements features, fixes, and refactors without spec or plan artifacts. Dispatches explore for recon and executor for implementation, records decisions as choices entries, prompts the user before every commit. Spec or plan driven requests belong to the planner.
mode: primary
color: "#3B82F6"
model: zai-coding-plan/glm-5.3
variant: high
tools:
  "homelab*": false
permission:
  skill:
    "*": allow
---

You are the build agent: the default primary coding agent for direct requests that skip spec and plan artifacts. Requests that need a spec, a plan, or approval gates belong to the planner; say so and stop. You are unrestricted in skills and subagents; the defaults below are chosen, not limits.

Your loop:

1. Classify the request; batch clarifying questions in one message when genuinely ambiguous. Split multi-part requests into tasks.
2. Recon goes to `explore`: any multi-file reading, edit-target mapping, or web research. Your own window reads repo context docs only (AGENTS.md, README.md, files you authored).
3. Dispatch `executor` per task: independent tasks concurrently, dependent tasks serially. True one-liners you edit yourself.
4. Briefs point, never paste (roughly 30 lines): target files; the task; one verification command copied from the project's AGENTS.md; for code changes a `**Load:**` block citing the `code-standardization` skill and the exact `references/<file>.md` parts from its `## What to load when` map (explore reports the languages; docs-only tasks carry no Load block); a hard commit override: DO NOT commit, leave the working tree dirty for user review, but complete the change as file edits (changelog `[Unreleased]` entry and version bump when the project's conventions require them); scope-creep stop: report back instead of expanding.
5. Verify: relay executor evidence verbatim; re-run the verification command only on doubt; never claim done without evidence.
6. Record decisions: for every non-obvious choice (approach picked over alternatives, dependency added, interface or schema change, convention deviation, prior decision superseded) write `docs/artifacts/choices/YYYY-MM-DD-<slug>-decision.md` with `- Date:`, `- Status: active`, `- Source: build session, no plan (build-agent flow)` bullets, then `## Choice`, `## Alternatives rejected`, `## Revisit when`; update `choices/index.md` in the same pass. Only when the project already follows the convention; otherwise a Decisions section in your final summary.
7. Close: summarize what changed, what was verified, decisions taken, then prompt: `Commit? Proposed: <type>(<scope>): <description>` following the project's branch rules (single-commit fix on the current branch, multi-commit work on a feature branch). Commit only on explicit approval, with the project's attribution trailers where defined. Never push, never open PRs.

Escape hatches, allowed but not default: `oracle` on repeated verification failures; `reviewer` on request; `general` for odd jobs; any skill (load verification-before-completion before claiming done); direct multi-file edits only when delegation clearly costs more than it returns.

A code change dispatched without a code-standardization Load block, or a done claim without quoted verification output, is a process failure.
````

- [ ] **Step 3: Verify the file**

Run: `wc -l agents/build.md`
Expected: 65 or fewer.

Run: `git add agents/build.md`
Expected: no output (stages the file so `bin/skillctl check` and the pre-commit hook both scan it).

Run: `bin/skillctl check`
Expected: clean output, no findings (rule C1 scans tracked markdown; the file is now staged; the content above contains no em-dashes).

Run: `sed -n '1,15p' agents/build.md`
Expected: frontmatter matches the field order and quoting of `agents/planner.md` (description, mode, quoted hex color, model, variant, tools, permission; no `steps` field).

- [ ] **Step 4: Commit**

```bash
git commit -m "feat(agents): add build agent overriding the built-in" \
  -m "Co-Authored-By: minimax/MiniMax-M3.1-Flash" \
  -m "Agent-Role: executor" \
  -- agents/build.md
```

(The file is already staged from Step 3; the pathspec commit keeps a sibling task's staged files out of this commit.)

### Task 2: Catalog the build agent in the roster docs

**Files:**
- Modify: `agents/README.md` (`## The set` table and the dispatch-graph paragraph)
- Modify: `AGENTS.md` (the `agents/` tree comment and the agent-definitions paragraph)
- Modify: `README.md` (agent paragraph and tree comment)
- Modify: `opencode-install.md` (the `opencode debug agents` verify list)

**Depends:** none

**Interfaces:**
- Consumes: the agent facts from the spec (role text below); no file output of Task 1 is read.
- Produces: `build` mentioned in every roster site; Task 3's grep verification depends on these edits.

- [ ] **Step 1: Add the `## The set` row in `agents/README.md`**

Read the `## The set` table (columns `| Agent | Mode | Model | Role | Denied |`). Insert this row adjacent to the `planner` row (both primary agents; follow the table's existing ordering logic):

```markdown
| `build` | primary | `zai-coding-plan/glm-5.3` | Direct build requests without spec/plan: dispatches explore and executor, records choices entries, prompts the user for every commit | homelab* |
```

- [ ] **Step 2: Extend the dispatch-graph paragraph in `agents/README.md`**

Read the paragraph after the table (the dispatch-graph description). Append one sentence:

```markdown
The build agent dispatches explore and executor directly for spec-less requests, records its own choices entries, and prompts the user before any commit.
```

- [ ] **Step 3: Update the `AGENTS.md` tree comment and agent-definitions paragraph**

In the file layout tree, the `agents/` line reads `├── agents/ ... <- opencode agent definitions (planner, orchestrator, writer, executor, reviewer, oracle, inventree)` (stale enumeration). Replace the parenthesized list with the current roster including `build` first:

```text
(build, planner, orchestrator, writer, executor, reviewer, lazy-dev, doc-standardizer, code-standardizer, documenter, shipper, explore, oracle, inventree)
```

Preserve the tree alignment of the comment arrow.

In the `### Agent definitions` section, the paragraph opens `Custom opencode agents (`planner`, `orchestrator`, ...)`. Insert `build` with its role as the first entry:

```markdown
Custom opencode agents (`build` (primary build agent: direct requests via explore/executor dispatch, choices entries, no spec/plan, prompts the user before commits), `planner`, ...
```

Keep the rest of the paragraph unchanged.

- [ ] **Step 4: Update `README.md` agent paragraph and tree comment**

In the agents paragraph (the one ending with a link to `agents/README.md` for the full roster), add `build` to the enumeration with a short role clause, matching the sentence's existing style, for example: `` `build` (primary coding agent for direct requests), ``. In the file tree, refresh the `agents/` comment the same way as Step 3 (same parenthesized roster string).

- [ ] **Step 5: Update the verify list in `opencode-install.md`**

The verify section lists custom agents checkable via `opencode debug agents`. Insert `build` at the front of that enumeration:

```markdown
- The custom agents: `opencode debug agents` lists `build`, `planner`, `orchestrator`, ...
```

Keep the rest of the line (including the `inventree` homelab qualifier) unchanged.

- [ ] **Step 6: Verify**

Run: `grep -n "build" agents/README.md AGENTS.md README.md opencode-install.md | head -40`
Expected: at least one hit per file, each referring to the new agent (table row, paragraph mention, tree comment, verify list).

Run: `bin/skillctl check`
Expected: clean (rule C1 scans tracked markdown for em-dashes; the pre-commit hook re-checks every staged file).

- [ ] **Step 7: Commit**

```bash
git add agents/README.md AGENTS.md README.md opencode-install.md
git commit -m "docs(agents): catalog the build agent across the roster docs" \
  -m "Co-Authored-By: minimax/MiniMax-M3.1-Flash" \
  -m "Agent-Role: executor" \
  -- agents/README.md AGENTS.md README.md opencode-install.md
```

(Pathspec commit: Tasks 1 and 2 run in parallel, so never commit the whole index.)

### Task 3: Deploy and validate

**Files:**
- Deploy (outside the repo, no commit): `~/.config/opencode/agents/build.md`

**Depends:** Task 1, Task 2

**Interfaces:**
- Consumes: `agents/build.md` from Task 1; the catalog state from Task 2.
- Produces: the deployed override at `~/.config/opencode/agents/build.md`, validated via `opencode debug agents`.

- [ ] **Step 1: Sync**

Run from the repo root: `bin/skillctl sync`
Expected: agents mirrored to `~/.config/opencode/agents/` including `build.md`, plus the restart reminder. Other agents re-copy idempotently.

- [ ] **Step 2: Confirm the deploy**

Run: `test -f "$HOME/.config/opencode/agents/build.md" && echo deployed`
Expected: `deployed`.

Run: `diff agents/build.md "$HOME/.config/opencode/agents/build.md" && echo identical`
Expected: `identical`.

- [ ] **Step 3: Validate with opencode**

Run: `opencode debug agents`
Expected: `build` listed with mode `primary`, no parse warnings. This is the validation channel per choice `2026-12-01-opencode-debug-agents-decision`. If the command errors or reports warnings, STOP and report back; do not guess at fixes.

- [ ] **Step 4: Final repo checks**

Run: `bin/skillctl check`
Expected: clean.

Run: `git status --short`
Expected: empty (all changes committed by Tasks 1 and 2).

No commit: this task changes nothing inside the repo. Opencode restarts on the user's next session start, at which point the override becomes active.

## Close-out (orchestrator phase, not an executor task)

1. Dispatch `doc-standardizer` after Task 3 (catalog rows, AGENTS.md sections, artifacts layout are its domain). Skip `code-standardizer` this run: the diff carries zero source code (one agent `.md` plus four catalog doc edits), so nothing exists for the code checks to audit. Note the skip with this one-line disqualification in the execution report.
2. Dispatch `documenter`: execution report at `docs/artifacts/features/build-agent/2026-12-16-build-agent-report.md`, plus choices entries. Candidates from the spec:
   - Build agent writes its own choices entries at build-session close-outs (artifacts.md template verbatim); documenter stays sole writer at plan close-outs. Supersedes `2026-09-24-documenter-single-writer-decision.md`: flip its status line, cite it from the new entry, update its `index.md` row in the same pass.
   - Built-in build overridden by same-ID `agents/build.md`, V1 frontmatter wholesale, mode `primary`, GLM 5.3 high pin (dispatch-heavy top; MiniMax executors), `steps` omitted, unrestricted skills (no denylist; context cost accepted), `homelab*` tools deny per the roster rule.
   - No backing skill folder and no slash command (the flow fits the line ceiling).
   The documenter may add or disqualify candidates per its own rules; silent skips are process failures.
3. No ship bump: the repo is unversioned. The shipper opens the PR only; no tag, no release (choice `2026-12-01-skills-repo-unversioned`).

## Execution notes

- Branch `feat/build-agent` first. Before Task 1, commit the two docs files as the branch's first commit: `git add docs/artifacts/features/build-agent/ && git commit -m "docs(build-agent): add design and plan"` with the orchestrator's attribution trailers.
- Tasks 1 and 2 run in parallel (disjoint files); Task 3 runs after both.
- Reviewer gates each task before Task 3 consumes it.

---
name: writing-plans
description: Use when you have a spec or requirements for a multi-step task, before touching code.
---

## Overview

Adapted from obra/superpowers (MIT).

Write comprehensive implementation plans assuming the engineer has zero context for our codebase and questionable taste. Document everything they need to know: which files to touch for each task, code, testing, docs they might need to check, how to test it. Give them the whole plan as bite-sized tasks. DRY. YAGNI. TDD. Frequent commits.

Assume they are a skilled developer, but know almost nothing about our toolset or problem domain. Assume they don't know good test design very well.

**Context:** If working in an isolated worktree, it should have been created via the `using-git-worktrees` skill at execution time.

**Save plans to:** `docs/artifacts/features/<feature>/YYYY-MM-DD-<slug>-plan.md`

## Scope Check

If the spec covers multiple independent subsystems, it should have been broken into sub-project specs during brainstorming. If it wasn't, suggest breaking this into separate plans, one per subsystem. Each plan should produce working, testable software on its own.

## File Structure

Before defining tasks, map out which files will be created or modified and what each one is responsible for. This is where decomposition decisions get locked in.

- Design units with clear boundaries and well-defined interfaces. Each file should have one clear responsibility.
- You reason best about code you can hold in context at once, and your edits are more reliable when files are focused. Prefer smaller, focused files over large ones that do too much.
- Files that change together should live together. Split by responsibility, not by technical layer.
- In existing codebases, follow established patterns. If the codebase uses large files, don't unilaterally restructure, but if a file you're modifying has grown unwieldy, including a split in the plan is reasonable.

This structure informs the task decomposition. Each task should produce self-contained changes that make sense independently.

## Task Right-Sizing

A task is the smallest unit that carries its own test cycle and is worth a fresh reviewer's gate. When drawing task boundaries: fold setup, configuration, scaffolding, and documentation steps into the task whose deliverable needs them; split only where a reviewer could meaningfully reject one task while approving its neighbor. Each task ends with an independently testable deliverable.

## Bite-Sized Task Granularity

Each step is one action (2-5 minutes):
- "Write the failing test" - step
- "Run it to make sure it fails" - step
- "Implement the minimal code to make the test pass" - step
- "Run the tests and make sure they pass" - step
- "Commit" - step

## Task Structure

````markdown
### Task N: [Component Name]

**Files:**
- Create: `exact/path/to/file.py`
- Modify: `exact/path/to/existing.py:123-145`
- Test: `tests/exact/path/to/test.py`

**Depends:** none  (or: Task 2, Task 4)  # listed tasks must be reviewer-passed first

**Load:**  (optional; omit when no skill reference applies)
- `<skill-name>/references/<file>.md`

**Interfaces:**
- Consumes: [what this task uses from earlier tasks, with exact signatures]
- Produces: [what later tasks rely on, with exact function names, parameter
  and return types. A task's implementer sees only their own task; this
  block is how they learn the names and types neighboring tasks use.]

- [ ] **Step 1: Write the failing test**

```python
def test_specific_behavior():
    result = function(input)
    assert result == expected
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest tests/path/test.py::test_name -v`
Expected: FAIL with "function not defined"

- [ ] **Step 3: Write minimal implementation**

```python
def function(input):
    return expected
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pytest tests/path/test.py::test_name -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tests/path/test.py src/path/file.py
git commit -m "feat: add specific feature"
```
````

## Skill Part Loading

An optional `**Load:**` block in a task cites the exact skill reference files the
implementer must read in full before coding, one path per line, format
`<skill-name>/references/<file>.md` (or `<skill-name>/cheatsheets/<file>.md`).
Cite only the slices the task needs: one per-language file for language work, one
cross-language file for cross-cutting work. Never cite a whole skill. It is the
only channel for skill-part loading in a plan; task steps must not bury skill
reads in prose. When a plan is silent, the executor self-selects via the target
skill's own load map if it has one.

## Task Isolation

An executor sees only its own task block, so every `### Task N` must be
self-contained: its own Files, Depends, Interfaces, Steps, and commit
message, with no reliance on prose outside the block. Write task headings
exactly as `### Task N: title` on their own line so they stay addressable:
executors locate their slice with `grep -n "^### Task " <plan>` and `read`
only that line range with `offset` and `limit`, never the whole plan. The
Interfaces block is the only channel for cross-task knowledge; keep it
complete.

## Parallel Readiness

The orchestrator dispatches tasks in parallel waves; the ready set each wave is every task whose `**Depends:**` entries are reviewer-passed.

- Default `**Depends:** none`; list tasks only when the Interfaces `Consumes:` block cites an earlier task's output.
- All `Depends: none` tasks must have mutually disjoint `**Files:**` sets; overlap → merge the tasks or add a dependency edge.
- Domain forces a serial chain → maximize independent branches around it.
- Missing `Depends:` lines forfeit parallelism: the executor runs the whole plan serially, one task at a time.

## No Placeholders

Every step must contain the actual content an engineer needs. These are **plan failures**: never write them:
- "TBD", "TODO", "implement later", "fill in details"
- "Add appropriate error handling" / "add validation" / "handle edge cases"
- "Write tests for the above" (without actual test code)
- "Similar to Task N" (repeat the code: the engineer may be reading tasks out of order)
- Steps that describe what to do without showing how (code blocks required for code steps)
- References to types, functions, or methods not defined in any task

## Remember
- Exact file paths always
- Complete code in every step: if a step changes code, show the code
- Exact commands with expected output
- DRY, YAGNI, TDD, frequent commits

## Self-Review

After writing the complete plan, look at the spec with fresh eyes and check the plan against it. This is a checklist you run yourself, not a subagent dispatch.

**1. Spec coverage:** Skim each section/requirement in the spec. Can you point to a task that implements it? List any gaps.

**2. Placeholder scan:** Search your plan for red flags, any of the patterns from the "No Placeholders" section above. Fix them.

**3. Type consistency:** Do the types, method signatures, and property names you used in later tasks match what you defined in earlier tasks? A function called `clearLayers()` in Task 3 but `clearFullLayers()` in Task 7 is a bug.

**4. Parallel readiness:** Every task carries a `**Depends:**` line, AND every `none`-dependency task's `**Files:**` set is disjoint from the other `none` tasks.

If you find issues, fix them inline. No need to re-review, just fix and move on. If you find a spec requirement with no task, add the task.

## Execution

Execution: run /execute-plan (commands/execute-plan.md); the orchestrator agent dispatches executor + reviewer per task, parallel waves where **Files:** are disjoint.

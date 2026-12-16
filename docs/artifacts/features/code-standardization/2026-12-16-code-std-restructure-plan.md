# Plan: code-standardization restructure and plan-cited skill loading

- Spec: `docs/artifacts/features/code-standardization/2026-12-16-code-std-restructure-design.md` (executors read only the spec sections their task cites, never the whole spec)
- Branch: `feat/code-std-restructure` from `main`. First commit on the branch: this spec and this plan, message `docs(code-standardization): add restructure spec and plan`
- Repo: markdown-only, no build, no test suite. Verification per task is `bin/skillctl check` plus the greps each task specifies. TDD does not apply: tasks write markdown content, not code
- Baseline: `bin/skillctl check` currently reports `0 fail, 4 warn` (C7 warns for `finish.md`, `full-cycle.md`, `goal.md`, `iterate-skill.md`). Every task must keep 0 fail and exactly those 4 warns
- Unversioned repo: no version bump at ship
- Commits: Conventional Commits, agent trailers per repo AGENTS.md and STANDARDS.md
- All markdown is em-dash-free (C1 enforces)
- Working directory for all commands: repo root `/home/ruben/projects/Tools/skills`

## File map

| File | Role |
|---|---|
| `skills/writing-plans/SKILL.md` | task template gains the optional `**Load:**` block (plan format home) |
| `agents/executor.md` | gains the runtime read rule for `**Load:**` entries (runtime home) |
| `skills/code-standardization/references/ordering.md` | NEW: file-level declaration order plus member order, five languages |
| `skills/code-standardization/references/comments-policy.md` | NEW: whitelist comment policy |
| `skills/code-standardization/references/naming-vocabulary.md` | NEW: concept-to-word consistency |
| `skills/code-standardization/references/rust-api-guidelines.md` | NEW: Rust API design rules |
| `skills/code-standardization/references/python.md`, `typescript-javascript.md`, `c-cpp.md`, `go.md`, `rust.md` | `## Comments` check lines rewritten (Task 3); rust.md also gets import-sorter rewording plus a naming authority line and pointer (Task 5) |
| `skills/code-standardization/references/tooling.md` | drift harmonization (Task 6) |
| `skills/code-standardization/SKILL.md` | scenario load map replaces the dispatch table (Task 7) |
| `README.md`, `AGENTS.md` | catalog rows updated (Task 7) |
| `CHANGELOG.md` | `[Unreleased]` entries (Task 7) |

## Waves

- Wave 1 (parallel, disjoint files): Task 1, Task 2, Task 3, Task 4
- Wave 2 (parallel): Task 5, Task 6
- Wave 3: Task 7

### Task 1: Plan-cited skill loading lands in writing-plans and executor

**Files:**
- Modify: `skills/writing-plans/SKILL.md` (task template plus one new short section)
- Modify: `agents/executor.md:36` (task-slice read rule)

**Depends:** none

**Interfaces:**
- Consumes: none
- Produces: the `**Load:**` task-block convention, format `<skill-name>/references/<file>.md` (or `<skill-name>/cheatsheets/<file>.md`), optional, one path per line; and the executor runtime rule resolving `<skill>/<path>` first-match against `.opencode/skills/`, repo-root `skills/`, then `~/.config/opencode/skills/`. Tasks 5 and 6 of this plan exercise it.

- [ ] **Step 1: Read the spec sections**

Read spec sections 3.1 and 3.2 only (design doc, `## 3. Part 1` through end of `### 3.2`).

- [ ] **Step 2: Edit the task template in `skills/writing-plans/SKILL.md`**

Inside the existing 4-backtick task-template block, directly after the `**Depends:**` line, insert:

```markdown
**Load:**  (optional; omit when no skill reference applies)
- `<skill-name>/references/<file>.md`
```

- [ ] **Step 3: Add a short `## Skill Part Loading` section to `skills/writing-plans/SKILL.md`**

Place it directly after the `## Task Structure` section. Content (em-dash-free):

```markdown
## Skill Part Loading

An optional `**Load:**` block in a task cites the exact skill reference files the
implementer must read in full before coding, one path per line, format
`<skill-name>/references/<file>.md` (or `<skill-name>/cheatsheets/<file>.md`).
Cite only the slices the task needs: one per-language file for language work, one
cross-language file for cross-cutting work. Never cite a whole skill. It is the
only channel for skill-part loading in a plan; task steps must not bury skill
reads in prose. When a plan is silent, the executor self-selects via the target
skill's own load map if it has one.
```

- [ ] **Step 4: Extend the task-slice rule in `agents/executor.md`**

In the body paragraph containing "Files named in the task's `**Files:**` block are read in full.", append one sentence to that same paragraph:

```markdown
Skill reference files named in the task's `**Load:**` block are read in full too:
resolve `<skill>/<path>`, first match wins, against `.opencode/skills/`, the
repo-root `skills/` directory, then `~/.config/opencode/skills/`.
```

Line ceiling: executor.md must stay at or under 55 lines (it is 44 now; this edit may add at most 2 physical lines by staying inside the existing paragraph).

- [ ] **Step 5: Verify**

Run: `bin/skillctl check`
Expected: `checks: 0 fail, 4 warn`, same 4 C7 warnings as baseline, C2-C5 PASS for writing-plans.

Run: `opencode debug agents 2>&1 | grep -i executor`
Expected: the executor agent parses with no validation error.

Run: `wc -l agents/executor.md`
Expected: at most 55.

- [ ] **Step 6: Commit**

```bash
git add skills/writing-plans/SKILL.md agents/executor.md
git commit -m "feat(flow): plan tasks cite skill reference parts to load"
```

### Task 2: Cross-language ordering reference

**Files:**
- Create: `skills/code-standardization/references/ordering.md` (content-bounded by the spec tables; natural range 200-350 lines, no padding)

**Depends:** none

**Interfaces:**
- Consumes: none
- Produces: `references/ordering.md` with heading structure `## File-level declaration order` (five `###` language subsections), `## Member order inside class / struct / impl` (five `###` language subsections), `## Test order`. Task 6's c-cpp.md subsection cites this file by path; Task 7's load map lists it.

- [ ] **Step 1: Read the spec section**

Read spec section 4.1 only (both order tables with authorities, the PEP 8 dunder note, the test-order scope, the intro requirements).

- [ ] **Step 2: Write `references/ordering.md`**

Structure exactly:

```markdown
# Ordering (cross-language)

## Overview

[2-3 sentences: readers find items by position; ordering is cross-language so it
loads once for any language; the frozen 8-section per-language template is
untouched, this file is the ordering authority]

## File-level declaration order

### Python
[numbered skeleton from spec table: module docstring; from __future__; module
dunders (__all__); imports (3 blocks); module constants; type aliases; classes;
functions. One rationale line. Authority: PEP 8, https://peps.python.org/pep-0008/ ;
Google pyguide, https://google.github.io/styleguide/pyguide.html]

### TypeScript / JavaScript
[skeleton: copyright header; @fileoverview; imports (4 blocks); implementation;
exactly one blank line between sections. Authority: Google tsguide (normative),
https://google.github.io/styleguide/tsguide.html]

### Go
[skeleton: package doc; package clause; imports (3 blocks); const block; var
block; types; funcs. Authority: Effective Go, https://go.dev/doc/effective_go ;
Google Go guide, https://google.github.io/styleguide/go/guide ; Go Code Review
Comments, https://go.dev/wiki/CodeReviewComments]

### Rust
[skeleton: extern crate (rare, alphabetical) where present; use statements
(3 blocks, self/super first); mod declarations; other items. Authority: Rust
Style Guide item order, https://doc.rust-lang.org/style-guide/]

### C / C++
[skeleton: include guard; includes (5 blocks, alphabetical within groups);
forward declarations; types; constants; functions. Authority: Google cppguide,
https://google.github.io/styleguide/cppguide.html]

## Member order inside class / struct / impl

### C++
[public, then protected, then private; within a visibility band: types,
constants, constructors, destructor, copy/move, methods, data members.
Authority: Core Guidelines NL.16,
https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines]

### Python
[public API first; _private last within the same visibility band. Authority:
Google pyguide, PEP 8]

### TypeScript / JavaScript
[static fields; instance fields; constructor; static methods; instance methods;
getters/setters. Authority: Google tsguide, Airbnb, https://github.com/airbnb/javascript]

### Go
[methods grouped by receiver; constants and vars in const()/var() blocks.
Authority: Effective Go; Uber Go guide,
https://github.com/uber-go/guide/blob/master/style.md]

### Rust
[pub items first; new() and constructors first inside an impl; trait impls
after inherent impls; #[derive] at the top of the struct definition. Authority:
Rust API Guidelines, https://rust-lang.github.io/api-guidelines/]

## Test order

[imports; fixtures and helpers; tests ordered general to specific; one behavior
per test; pointer that per-language test-structure detail stays in each
language file's ## Testing section]
```

Every `###` subsection carries its own `Authority:` line. Use the exact skeletons from the spec tables; the PEP 8 note applies (module dunders after the docstring, before imports). No em-dashes.

- [ ] **Step 3: Verify**

Run: `bin/skillctl check`
Expected: `0 fail, 4 warn`.

Run: `grep -c "Authority:" skills/code-standardization/references/ordering.md`
Expected: 10 or more.

Run: `grep -c "^### " skills/code-standardization/references/ordering.md`
Expected: 10 (five per order family).

- [ ] **Step 4: Commit**

```bash
git add skills/code-standardization/references/ordering.md
git commit -m "feat(skills): add cross-language declaration and member ordering reference"
```

### Task 3: Whitelist comment policy plus language-file check-line fix

**Files:**
- Create: `skills/code-standardization/references/comments-policy.md` (content-bounded: natural range 250-400 lines, no padding)
- Modify: `skills/code-standardization/references/python.md:254` (`## Comments` closing check line)
- Modify: `skills/code-standardization/references/typescript-javascript.md:287` (`## Comments` closing check line)
- Modify: `skills/code-standardization/references/c-cpp.md:310` (`## Comments` closing check line)
- Modify: `skills/code-standardization/references/go.md:344` (`## Comments` closing check line)
- Modify: `skills/code-standardization/references/rust.md:329` (`## Comments` closing check line)

**Depends:** none

**Interfaces:**
- Consumes: none
- Produces: `references/comments-policy.md` (the whitelist policy); each language file's `## Comments` closing check line replaced with a whitelist-aware version, each section gaining an `Authority:` line and a pointer to `references/comments-policy.md`. The five bullets of every `## Comments` section stay untouched (they already state the whitelist). Task 7's load map lists the file.

- [ ] **Step 1: Read the spec section**

Read spec section 4.2 only (whitelist categories, flagged findings, density heuristic, module-doc consistency, TODO ownership, authority URLs, the language-file integration rule).

- [ ] **Step 2: Write `references/comments-policy.md`**

Structure: `# Comments policy (cross-language)`, `## Overview` (why whitelist: the old `code-standardizer check:` greps returned every non-`ponytail:`/`TODO(owner):` comment as a finding, flagging exactly the why-comments the sections' own bullets required), `## The whitelist` (allowed: why-comments with rationale, constraints, decision links; markers `ponytail:` and `TODO(owner)` with a named owner; module docstrings and doc comments per the language file's `## Documentation` section), `## Flagged findings` (comments restating the next line; commented-out code, git is the archive; stale references to renamed symbols; bare `TODO` without owner), `## Density heuristic` (more than half the comments in a file are restatements: one quick-fix finding for the file, not per comment), `## Module doc consistency` (one-line module doc or none by explicit project convention; mixed states are a finding), `## TODO ownership` (owner required; unowned TODOs older than one release cycle are a finding), `## Language file integration` (each language file's `## Comments` section keeps its bullets, swaps its check line for the whitelist-aware one, and points here). Authority lines: PEP 257, https://peps.python.org/pep-0257/ ; Google pyguide, https://google.github.io/styleguide/pyguide.html ; Rust API Guidelines C-CRATE-DOC and C-EXAMPLE, https://rust-lang.github.io/api-guidelines/ ; Google cppguide, https://google.github.io/styleguide/cppguide.html . No em-dashes.

- [ ] **Step 3: Replace the closing check line in each of the five language files**

The five bullets above the check line stay byte-identical. In each file, replace only the final `code-standardizer check:` line with the three-line block below (adapted per language: include flags, authority, and the rust tail). Then verify no other line of the section changed.

`python.md` line 254, current:

```markdown
code-standardizer check: `grep -rEn "^\s*#" --include="*.py" . | grep -vE "ponytail:|TODO\([a-zA-Z0-9_-]+\):"` returns zero findings on new files; `grep -rEn "TODO[^(]" --include="*.py" .` (anonymous TODOs without an owner) returns empty.
```

replaced by:

```markdown
Authority: PEP 257, https://peps.python.org/pep-0257/ ; Google pyguide, https://google.github.io/styleguide/pyguide.html

Full policy, density heuristic, module-doc consistency: `references/comments-policy.md`.

code-standardizer check: `grep -rEn "TODO[^(]" --include="*.py" .` (anonymous TODOs without an owner) returns empty. All other comment judgment follows the whitelist in `references/comments-policy.md`: why-comments, `ponytail:` markers, and `TODO(owner):` pass; restatement comments, commented-out code, and bare TODOs are findings.
```

`typescript-javascript.md` line 287, current:

```markdown
code-standardizer check: `grep -rEn "^\s*//" --include="*.ts" --include="*.tsx" . | grep -vE "ponytail:|TODO\([a-zA-Z0-9_-]+\):"` returns zero findings on new files; `grep -rEn "TODO[^(]" --include="*.ts" --include="*.tsx" .` (anonymous TODOs without an owner) returns empty.
```

replaced by the same three-line block with: include flags `--include="*.ts" --include="*.tsx"` in the TODO grep; `Authority: Google tsguide, https://google.github.io/styleguide/tsguide.html ; Airbnb, https://github.com/airbnb/javascript`.

`c-cpp.md` line 310, current:

```markdown
code-standardizer check: `grep -rEn "^\s*(//|/\*)" --include="*.c" --include="*.cpp" --include="*.h" --include="*.hpp" . | grep -vE "ponytail:|TODO\([a-zA-Z0-9_-]+\):"` returns zero findings on new files; `grep -rEn "TODO[^(]" --include="*.c" --include="*.cpp" .` (anonymous TODOs without an owner) returns empty.
```

replaced by the same three-line block with: include flags `--include="*.c" --include="*.cpp"` in the TODO grep; `Authority: Google cppguide, https://google.github.io/styleguide/cppguide.html`.

`go.md` line 344, current:

```markdown
code-standardizer check: `grep -rEn "^\s*//" --include="*.go" . | grep -vE "ponytail:|TODO\([a-zA-Z0-9_-]+\):|^//.*\.$|^// Package"` (the loose pattern matches non-template comments; tighten per project) returns zero findings on new files beyond the expected godoc and `ponytail:` lines; `grep -rEn "TODO[^(]" --include="*.go" .` (anonymous TODOs without an owner) returns empty.
```

replaced by the same three-line block with: include flag `--include="*.go"` in the TODO grep; `Authority: Effective Go, https://go.dev/doc/effective_go ; Google Go guide, https://google.github.io/styleguide/go/guide`; and the whitelist sentence names godoc comments as passing (doc comments are whitelist items).

`rust.md` line 329, current:

```markdown
code-standardizer check: `grep -rEn "^\s*//" --include="*.rs" . | grep -vE "ponytail:|TODO\([a-zA-Z0-9_-]+\):"` returns zero findings on new files (plain comments other than `ponytail:` and `TODO(owner):` need justification); `grep -rEn "TODO[^(]" --include="*.rs" .` (anonymous TODOs without an owner) returns empty; no `// xxx` commented-out code blocks larger than one line remain in source.
```

replaced by the same three-line block with: include flag `--include="*.rs"` in the TODO grep; the commented-out-code tail kept (`no // xxx commented-out code blocks larger than one line remain in source`); `Authority: Rust API Guidelines C-CRATE-DOC and C-EXAMPLE, https://rust-lang.github.io/api-guidelines/`.

The rust.md `## Comments` bullet block also keeps its extra `Doc-comments vs. line comments` bullet (line 327) untouched.

- [ ] **Step 4: Verify**

Run: `bin/skillctl check`
Expected: `0 fail, 4 warn`.

Run: `grep -rn 'grep -vE "ponytail:|TODO' skills/code-standardization/references/ | wc -l`
Expected: 0 (5 before this task).

Run: `grep -rn "Full policy, density heuristic" skills/code-standardization/references/ | wc -l`
Expected: 5 (one pointer line per language file).

Run: `grep -rn "TODO[^(]" skills/code-standardization/references/*.md | wc -l`
Expected: 5 or more (every rewritten check line keeps the anonymous-TODO grep).

- [ ] **Step 5: Commit**

```bash
git add skills/code-standardization/references/comments-policy.md skills/code-standardization/references/python.md skills/code-standardization/references/typescript-javascript.md skills/code-standardization/references/c-cpp.md skills/code-standardization/references/go.md skills/code-standardization/references/rust.md
git commit -m "fix(skills): replace zero-comment greps with whitelist comment policy"
```

### Task 4: Naming vocabulary reference

**Files:**
- Create: `skills/code-standardization/references/naming-vocabulary.md` (content-bounded: natural range 200-350 lines, no padding)

**Depends:** none

**Interfaces:**
- Consumes: none
- Produces: `references/naming-vocabulary.md`. Task 7's load map lists it.

- [ ] **Step 1: Read the spec section**

Read spec section 4.3 only (the model, convergence table, project override point, rename discipline).

- [ ] **Step 2: Write `references/naming-vocabulary.md`**

Structure: `# Naming vocabulary (cross-language)`, `## Overview` (one word per concept, one concept per word, codebase-wide; two words for one concept such as fetch/get/retrieve is a finding), `## The model` (concept-to-word consistency, grounded in naming research: same concept, same word in every file), `## Convergence table` (a concept-by-language table with at least these rows: count/len/size, id/identifier, create/new/make, remove/delete/drop; each row picks one word per language following the language's native convention and records the mapping), `## Project override` (`.agents/naming.md` at the repo root, or an `## Naming` section in AGENTS.md; the skill checks new code against it; same pattern as `.agents/architecture.md`), `## Rename discipline` (a concept's word changes in one commit renaming all uses, grep-verified, no half-renames), `## Authority` (the per-language `## Naming` sections and their already-cited sources). No em-dashes.

- [ ] **Step 3: Verify**

Run: `bin/skillctl check`
Expected: `0 fail, 4 warn`.

Run: `grep -c "count\|len\|size" skills/code-standardization/references/naming-vocabulary.md`
Expected: 1 or more (the convergence row exists).

- [ ] **Step 4: Commit**

```bash
git add skills/code-standardization/references/naming-vocabulary.md
git commit -m "feat(skills): add naming vocabulary reference for concept-to-word consistency"
```

### Task 5: Rust API guidelines reference plus rust.md import-sorter rewording

**Files:**
- Create: `skills/code-standardization/references/rust-api-guidelines.md` (content-bounded: natural range 100-180 lines, no padding)
- Modify: `skills/code-standardization/references/rust.md:28-29` (rustfmt.toml block)
- Modify: `skills/code-standardization/references/rust.md:142` (import-order section)
- Modify: `skills/code-standardization/references/rust.md:156` (module-organization check line)
- Modify: `skills/code-standardization/references/rust.md` (`## Naming` section: one authority line, one pointer line)

**Depends:** Task 3 (rust.md is modified there first)

**Load:**
- `code-standardization/references/rust.md`

**Interfaces:**
- Consumes: rust.md as left by Task 3 (its `## Comments` check line already rewritten; this task touches lines 28, 142, 156 and the `## Naming` section only). Uses the Task 1 `**Load:**` convention to read it.
- Produces: `references/rust-api-guidelines.md`; rust.md import-sorter wording that Task 6's tooling.md row must match verbatim: import sorting is rustfmt with `reorder_imports = true` (stable, on by default); `imports_granularity = "Crate"` is nightly-only (nightly rustfmt) and optional.

- [ ] **Step 1: Read the spec sections**

Read spec sections 4.4 and 4.5 only (the Rust rule table, the citation additions).

- [ ] **Step 2: Write `references/rust-api-guidelines.md`**

Structure: `# Rust API design guidelines`, `## Overview` (loadable independently of rust.md; the naming subset C-CASE and conversion prefixes stays in rust.md `## Naming`), one `##` section per rule from the spec table: C-NEWTYPE (newtypes over raw types when ambiguous, `Meters`, `UserId`), C-CUSTOM-TYPE (no bare `bool` arguments when the meaning is unclear; enum or newtype), C-STRUCT-PRIVATE (fields private, public constructors, access via methods), C-SEALED (traits not meant downstream: sealed via private supertrait or doc note), C-BUILDER (many-argument constructors: builder, not positional arguments), C-COMMON-TRAITS (`Debug` always, `Clone` where cheap, `Default` where sensible), C-GETTER and C-ITER (getters without `get_` prefix; iterators named after the yielded item), C-CRATE-DOC and C-EXAMPLE (crate-level rustdoc; public items show a runnable example). Each rule section: statement, one tiny Rust code example, `Authority: Rust API Guidelines, https://rust-lang.github.io/api-guidelines/` (with the per-rule anchor where one exists). No em-dashes.

- [ ] **Step 3: Edit `references/rust.md`**

Lines 28-29, current:

```toml
imports_granularity = "Crate"
reorder_imports = true
```

replaced by:

```toml
reorder_imports = true  # stable, on by default
# imports_granularity = "Crate"  # nightly rustfmt only, optional
```

Line 142, current:

```markdown
Three blocks, separated by blank lines, enforced by `rustfmt` with `imports_granularity = "Crate"` and `reorder_imports = true`:
```

replaced by:

```markdown
Three blocks, separated by blank lines, enforced by `rustfmt` with `reorder_imports = true` (stable, on by default). `imports_granularity = "Crate"` (nightly rustfmt only, optional) collapses each block to one `use` per crate when enabled; the block structure is the rule, not the granularity.
```

Line 156, current:

```markdown
code-standardizer check: `rustfmt` `imports_granularity = "Crate"` is set; `wc -l` per `src/**/*.rs` file under 400 (one exception per repo for legitimate generated code); `cargo clippy --all-targets --all-features -- -D warnings` reports zero findings on import and module rules.
```

replaced by:

```markdown
code-standardizer check: `rustfmt.toml` exists and `reorder_imports` is not disabled; `wc -l` per `src/**/*.rs` file under 400 (one exception per repo for legitimate generated code); `cargo clippy --all-targets --all-features -- -D warnings` reports zero findings on import and module rules.
```

In `## Naming`, add these two lines at the end of the section's intro paragraph area (before its first table or list):

```markdown
Authority: RFC 430, https://rust-lang.github.io/rfcs/0430-finalizing-naming-conventions.html ; Rust API Guidelines naming chapter, https://rust-lang.github.io/api-guidelines/naming.html

Rust-specific API design rules (newtypes, sealed traits, builders, no bare bool arguments): `references/rust-api-guidelines.md`.
```

- [ ] **Step 4: Verify**

Run: `bin/skillctl check`
Expected: `0 fail, 4 warn`.

Run: `grep -c "rust-api-guidelines" skills/code-standardization/references/rust.md`
Expected: 1 or more.

Run: `grep -c "nightly" skills/code-standardization/references/rust.md`
Expected: 2 or more (toml comment plus import-order section).

Run: `grep -n "reorder_imports = true" skills/code-standardization/references/rust.md`
Expected: 1 or more hits.

- [ ] **Step 5: Commit**

```bash
git add skills/code-standardization/references/rust-api-guidelines.md skills/code-standardization/references/rust.md
git commit -m "feat(skills): add Rust API guidelines reference and align rust import sorting"
```

### Task 6: Tooling harmonization plus c-cpp completion

**Files:**
- Modify: `skills/code-standardization/references/tooling.md:22` (TS row)
- Modify: `skills/code-standardization/references/tooling.md:25` (Rust row)
- Modify: `skills/code-standardization/references/tooling.md:82` (Go check-mode line)
- Modify: `skills/code-standardization/references/tooling.md` (new short `## Complexity ceilings` section after the config-discovery table)
- Modify: `skills/code-standardization/references/c-cpp.md` (add one subsection to `## Toolchain`)

**Depends:** Task 2 (c-cpp.md's new subsection cites ordering.md by name), Task 3 (c-cpp.md is modified there first)

**Load:**
- `code-standardization/references/python.md`

**Interfaces:**
- Consumes: `references/ordering.md` from Task 2 (cited by path in the new c-cpp subsection); `references/comments-policy.md` from Task 3 (cited by path there too); `references/python.md` as the structural pattern for the missing subsection (read via the Task 1 `**Load:**` convention, not modified); the rust.md import-sorter wording from Task 5 (tooling.md's Rust row must match it: rustfmt `reorder_imports = true` stable, `imports_granularity` nightly-only optional).
- Produces: harmonized tooling.md; the c-cpp.md `### What clang-format and clang-tidy do not enforce` subsection.

- [ ] **Step 1: Read the spec sections**

Read spec sections 4.6 and 4.7 only (tooling harmonization, the c-cpp subsection).

- [ ] **Step 2: Edit `references/tooling.md`**

Line 22 (TS row), current:

```markdown
| TypeScript / JavaScript | Prettier (`.prettierrc*`) or Biome (`biome.json`) | `eslint.config.js` (or legacy `.eslintrc.*`) | Biome or `eslint --fix` with `import/order` |
```

replaced by:

```markdown
| TypeScript / JavaScript | Prettier (`.prettierrc*`) | `eslint.config.js` (or legacy `.eslintrc.*`) | `eslint --fix` with `import/order` (Biome is the all-in-one alternative: formatter, linter, sorter in one `biome.json`) |
```

Line 25 (Rust row), current:

```markdown
| Rust | `rustfmt.toml` (or defaults) | `[lints]` in `Cargo.toml` (clippy table) | `rustfmt` (edition-based) |
```

replaced by:

```markdown
| Rust | `rustfmt.toml` (or defaults) | `[lints]` in `Cargo.toml` (clippy table) | `rustfmt` `reorder_imports = true` (stable; `imports_granularity` nightly-only) |
```

Line 82 (Go check-mode line), current:

```markdown
command -v gofmt && gofmt -l .
```

replaced by:

```markdown
command -v goimports && goimports -l .
```

New section directly after the config-discovery table (after its closing lines, before the next `## ` heading):

```markdown
## Complexity ceilings

Cyclomatic 10 is the shared target (Python, Go, TS/JS); C/C++ adds clang-tidy
cognitive complexity 30 as its secondary check. Per-language thresholds and tool
wiring stay in the language files; this is the harmonizing rule.
```

- [ ] **Step 3: Add the missing subsection to `references/c-cpp.md`**

In `## Toolchain`, after its existing subsections and before the `## Naming` heading, add (mirroring the sibling pattern in python.md, which you read via the Load block):

```markdown
### What clang-format and clang-tidy do not enforce

clang-format and clang-tidy cover formatting, style, and many bug classes. The code-standardizer, not the tools, owns the items below; if the project skips these, neither tool will catch it:

- **Identifier casing**: clang-tidy's `readability-identifier-naming` checks are opt-in and rarely fully configured. Casing stays an agent check per the Naming section above.
- **Include order within groups**: clang-format's `SortIncludes` sorts within a group but does not enforce the 5-block grouping. Block structure is an agent check.
- **Member order**: no tool rule for public-before-private or the NL.16 band order. See `references/ordering.md`.
- **Comment policy**: no tool owns restatement or commented-out-code findings. See `references/comments-policy.md`.

code-standardizer check: `clang-format --dry-run --Werror` and `clang-tidy` exit zero; `.clang-format` and `.clang-tidy` exist at the repo root; include blocks and member order spot-checked per `references/ordering.md`.
```

- [ ] **Step 4: Verify**

Run: `bin/skillctl check`
Expected: `0 fail, 4 warn`.

Run: `grep -n "goimports -l" skills/code-standardization/references/tooling.md`
Expected: exactly 1 hit.

Run: `grep -c "What clang-format and clang-tidy do not enforce" skills/code-standardization/references/c-cpp.md`
Expected: 1.

Run: `grep -c "reorder_imports = true" skills/code-standardization/references/tooling.md`
Expected: 1 (the Rust row matches Task 5's rust.md wording).

- [ ] **Step 5: Commit**

```bash
git add skills/code-standardization/references/tooling.md skills/code-standardization/references/c-cpp.md
git commit -m "fix(skills): harmonize tooling drift and complete c-cpp tool section"
```

### Task 7: Load map in SKILL.md plus catalogs and changelog

**Files:**
- Modify: `skills/code-standardization/SKILL.md:23-34` (`## The per-language guides` section)
- Modify: `skills/code-standardization/SKILL.md:18` (check 3, Consistency)
- Modify: `skills/code-standardization/SKILL.md` (`## Cross-language references` list, `## Overview`)
- Modify: `README.md` (one row in the `## Skills` table)
- Modify: `AGENTS.md` (one row in the `## Current skills` table)
- Modify: `CHANGELOG.md` (`[Unreleased]` section)

**Depends:** Task 1, Task 2, Task 3, Task 4, Task 5, Task 6

**Interfaces:**
- Consumes: the four new reference paths from Tasks 2, 3, 4, 5 (the load-map rows cite them); the `**Load:**` convention from Task 1 (one changelog line describes it); the comments-policy and ordering pointers already landed in the language files.
- Produces: the `## What to load when` scenario table in SKILL.md; updated catalog rows; the `[Unreleased]` changelog block.

- [ ] **Step 1: Read the spec sections**

Read spec sections 3.3 and 5 only (load map rows, the 4-checks change, catalog and changelog requirements).

- [ ] **Step 2: Replace lines 23-34 of `skills/code-standardization/SKILL.md`**

Current section (`## The per-language guides` with its intro line and 5-row table) replaced by:

```markdown
## What to load when

Each language has a per-language reference with the same eight sections (toolchain, naming, module/file organization, architecture, documentation, testing, error handling, comments). Route by scenario; load only the rows you need:

| When | Read |
|---|---|
| Writing or reviewing Python | `references/python.md` |
| Writing or reviewing TypeScript / JavaScript | `references/typescript-javascript.md` |
| Writing or reviewing C / C++ | `references/c-cpp.md` |
| Writing or reviewing Go | `references/go.md` |
| Writing or reviewing Rust | `references/rust.md` |
| Rust public API design (newtypes, sealed traits, builders) | `references/rust-api-guidelines.md` |
| Declaration or member ordering, any language | `references/ordering.md` |
| Comment policy, density, TODO hygiene | `references/comments-policy.md` |
| Naming vocabulary, concept-to-word consistency | `references/naming-vocabulary.md` |
| Tooling setup, hooks, pinning | `references/tooling.md` |
| Architecture boundaries, layering | `references/architecture.md` |
```

In `## Cross-language references`, add the four new files (ordering, comments-policy, naming-vocabulary, rust-api-guidelines) alongside tooling and architecture, each with a one-line description.

- [ ] **Step 3: Update check 3 and the Overview in `skills/code-standardization/SKILL.md`**

Line 18, current:

```markdown
3. **Consistency**: does new code match neighbors? Naming, module layout, error-handling pattern, comment style. Spot-check three files per directory.
```

replaced by:

```markdown
3. **Consistency**: does new code match neighbors? Naming, module layout, error-handling pattern, comment style, declaration and member ordering (`references/ordering.md`). Spot-check three files per directory.
```

In `## Overview`, add one sentence: coverage now includes declaration and member ordering, comment policy, naming vocabulary and Rust API guidelines. The frontmatter `description` stays byte-identical.

- [ ] **Step 4: Update the catalog rows**

README.md `## Skills` row for code-standardization and AGENTS.md `## Current skills` row: append to the description column: `declaration and member ordering, comments policy, naming vocabulary, Rust API guidelines`. Both rows in this same commit.

- [ ] **Step 5: Add the `[Unreleased]` changelog block**

CHANGELOG.md, under `[Unreleased]`, grouped Added / Fixed:

```markdown
### Added
- `code-standardization`: references/ordering.md (declaration and member order, five languages)
- `code-standardization`: references/comments-policy.md (whitelist comment policy)
- `code-standardization`: references/naming-vocabulary.md (concept-to-word consistency)
- `code-standardization`: references/rust-api-guidelines.md (Rust API design rules)
- `code-standardization`: scenario load map (`## What to load when`) in SKILL.md
- `writing-plans`: optional `**Load:**` block so plan tasks cite skill reference parts; executor reads them in full

### Fixed
- `code-standardization`: the five `## Comments` check-line greps flagged every non-`ponytail:`/`TODO(owner):` comment, contradicting the why-comment rules above them; replaced by the whitelist policy
- `code-standardization`: tooling drift (Biome row, gofmt vs goimports check block, Rust import sorter wording, complexity ceiling harmonization)
- `code-standardization`: c-cpp.md missing "What the tool does not enforce" subsection
- `code-standardization`: rust.md prescribed nightly-only `imports_granularity = "Crate"` as the stable default
```

- [ ] **Step 6: Verify**

Run: `bin/skillctl check`
Expected: `0 fail, 4 warn`, C6 PASS (rows still present in both catalogs).

Run: `ls skills/code-standardization/references/ | wc -l`
Expected: 11.

Run: `grep -n "What to load when" skills/code-standardization/SKILL.md`
Expected: exactly 1 hit.

Run: `git diff main -- skills/code-standardization/SKILL.md | grep -c "^[+-]description:"`
Expected: 0 (frontmatter description byte-identical; reviewer double-checks by eye).

- [ ] **Step 7: Commit**

```bash
git add skills/code-standardization/SKILL.md README.md AGENTS.md CHANGELOG.md
git commit -m "feat(skills): wire new references into code-standardization load map"
```

## Close-out reminders (orchestrator and documenter)

- The documenter writes `docs/artifacts/choices/2026-12-16-code-standardization-single-skill-loading-decision.md` per spec section 9 at close-out.
- Report should include: reference count (11), SKILL.md word count before and after, executor.md line count, and the wave structure actually run.
- Unversioned repo: no version bump, no tag.

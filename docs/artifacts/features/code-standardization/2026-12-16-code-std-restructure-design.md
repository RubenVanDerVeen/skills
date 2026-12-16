# Design: code-standardization restructure and plan-cited skill loading

- Date: 2026-12-16
- Status: approved (brainstorm answers locked 2026-12-16)
- Feature folder: `docs/artifacts/features/code-standardization/`
- Research input: `/home/ruben/projects/Share/dossier.md` (2026-12-15 language-conventions audit, upstream URLs live-verified 2026-12-15)
- Predecessor: `2026-08-04-*` files in this folder (original multi-plan build)

## 1. Problem

Two problems, one feature:

1. **Skill content gaps (verified by the dossier).** The skill covers naming, directory layout, import ordering, error handling and tooling well, but has zero coverage of file-level declaration ordering (all five languages) and member ordering inside class/struct/impl; it lacks Rust API design rules (newtypes, sealed traits, no bare `bool` arguments) and a cross-language naming-vocabulary model. It carries a live contradiction: each of the five language files' `## Comments` section ends with a `code-standardizer check:` grep that returns every comment which is not `ponytail:`/`TODO(owner):` as a finding, which flags exactly the why-comments the section's own bullets require. And the reference files cite no upstream authorities at all (verified during plan review: no external style-guide URLs exist in the skill today), so the dossier's URL corrections have nothing to replace; the fix is to add live-verified authority citations wherever this feature adds or edits content, including the corrected Rust Style Guide location `doc.rust-lang.org/style-guide/` (formatting-only by its own statement, never a naming authority) and Go Code Review Comments at `go.dev/wiki/CodeReviewComments`.
2. **Flow gap.** No mechanism exists anywhere in the repo for a written plan to tell an executor which part of a skill to load. Skill loading is whole-skill by description match; reference files are read on agent initiative only.

## 2. Decision (locked with the user, 2026-12-16)

| Fork | Locked answer |
|---|---|
| Skill organization | Single skill, no split. Selective loading via a plan-cited `**Load:**` block (primary) plus a scenario load map in SKILL.md (self-selection fallback). |
| Content scope | Full dossier section-6 patch plan (all seven items). |
| Ordering material | One cross-language `references/ordering.md` with per-language subsections. |
| Rust API material | Separate `references/rust-api-guidelines.md`; rust.md only gets citation fixes. |
| Authority + comments | Authority lines (source + URL) on new and edited sections; comment contradiction fixed by a whitelist policy. |

Rationale for single skill over a per-language split: every additional skill frontmatter description bills every session's startup context in every project (skill descriptions are already roughly 5k of 17k startup tokens across 37 registered skills); cross-language references (tooling, architecture, ordering, comments, naming vocabulary) have no natural home in a per-language split; the repo's established pattern for selective loading is reference files with when-to-read tables (project-standardization tiers, note-syntax cheatsheets); the code-standardizer agent would need N skill loads to audit a multi-language diff.

## 3. Part 1: the loading mechanism

Three homes, one rule per home, per the split-ownership constraint (2026-12-01-lean-context-split-ownership-decision: plan-format rules live in writing-plans, runtime rules in the agent definitions, each rule in exactly one home).

### 3.1 `skills/writing-plans/SKILL.md` (plan format home)

The task template gains an optional block directly after `**Depends:**`:

```markdown
**Load:**
- `code-standardization/references/rust.md`
```

Prose rules next to the template:

- The block is optional; omit it when no skill reference applies.
- One path per line, format `<skill-name>/references/<file>.md` (or `<skill-name>/cheatsheets/<file>.md` for skills using that layout): exact files, never whole skills.
- Cite only the slices the task needs: one per-language file for language work, one cross-language file for cross-cutting work.
- `**Load:**` is the only channel for skill-part loading in a plan; task steps must not bury skill reads in prose.
- When a plan is silent, the executor self-selects via the target skill's own load map (if the skill has one).

The template's example task shows one Load line so the pattern is copyable.

### 3.2 `agents/executor.md` (runtime home)

One line added to the task-slice read rule (executor.md is currently 44 lines, ceiling roughly 55): skill reference files named in the task's `**Load:**` block are read in full, resolved as `<skill>/<path>`, first match wins: the project skills directory (`.opencode/skills/`), the repo-root `skills/` directory (this monorepo's own layout, so in-repo runs read current files instead of the stale synced global copy), then the global one (`~/.config/opencode/skills/`).

### 3.3 `skills/code-standardization/SKILL.md` (self-selection home and dispatch)

- The `## The per-language guides` dispatch table is replaced by a `## What to load when` scenario table covering every reference file (nine rows after this feature): one row per language (writing or reviewing that language: read its reference), plus rows for declaration and member ordering (any language: `references/ordering.md`), Rust public API design (`references/rust-api-guidelines.md`), comment policy and TODO hygiene (`references/comments-policy.md`), naming vocabulary (`references/naming-vocabulary.md`), tooling setup and hooks (`references/tooling.md`), architecture boundaries (`references/architecture.md`).
- The 4 agent checks, check 3 (Consistency), gains declaration and member ordering per `references/ordering.md`.
- The Overview gains one sentence listing the new coverage.
- The frontmatter `description` stays byte-identical (description stability: changing it is a breaking change for description-match loading).

### 3.4 What does not change

- The quick-fix path: no Load block in inline briefs (a quick fix is one obvious fix; YAGNI).
- The orchestrator dispatch wording in `agents/planner.md` and `commands/full-cycle.md` (word-identical parallel sources; untouched).
- `agents/code-standardizer.md` (already loads this skill and follows its checks).

## 4. Part 2: skill content (dossier section 6, all items)

All new and edited sections carry a one-line authority citation: `Authority: <name>, <URL>` using the dossier's live-verified URLs.

### 4.1 New `references/ordering.md` (content-bounded: natural range 200-350 lines, no padding)

Cross-language, two rule families plus test order, per-language subsections.

File-level declaration order (skeleton per language):

| Language | Order (top to bottom) | Authority |
|---|---|---|
| Python | module docstring; `from __future__`; module dunders (`__all__`); imports (3 blocks); module constants; type aliases; classes; functions | PEP 8, https://peps.python.org/pep-0008/ ; Google pyguide, https://google.github.io/styleguide/pyguide.html |
| TS/JS | copyright header; `@fileoverview`; imports (4 blocks); implementation; exactly one blank line between sections | Google tsguide (normative), https://google.github.io/styleguide/tsguide.html |
| Go | package doc; package clause; imports (3 blocks); `const` block; `var` block; types; funcs | Effective Go, https://go.dev/doc/effective_go ; Google Go guide, https://google.github.io/styleguide/go/guide ; Go Code Review Comments, https://go.dev/wiki/CodeReviewComments |
| Rust | `extern crate` (rare, alphabetical) where present; `use` statements (3 blocks, self/super first); `mod` declarations; other items | Rust Style Guide item order, https://doc.rust-lang.org/style-guide/ |
| C/C++ | include guard; includes (5 blocks, alphabetical within groups); forward declarations; types; constants; functions | Google cppguide, https://google.github.io/styleguide/cppguide.html |

Note: PEP 8 places module dunders after the docstring and before imports; the dossier's section 3.1 arrow order is loose, section 2 is authoritative.

Member order inside class/struct/impl:

| Language | Order | Authority |
|---|---|---|
| C++ | public, then protected, then private; within a visibility band: types, constants, constructors, destructor, copy/move, methods, data members | Core Guidelines NL.16, https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines |
| Python | public API first; `_private` last within the same visibility band | Google pyguide, PEP 8 |
| TS/JS | static fields; instance fields; constructor; static methods; instance methods; getters/setters | Google tsguide, Airbnb, https://github.com/airbnb/javascript |
| Go | methods grouped by receiver; constants and vars in `const()`/`var()` blocks | Effective Go; Uber Go guide, https://github.com/uber-go/guide/blob/master/style.md |
| Rust | `pub` items first; `new()` and constructors first inside an impl; trait impls after inherent impls; `#[derive]` at the top of the struct definition | Rust API Guidelines, https://rust-lang.github.io/api-guidelines/ |

Test order (one short cross-language section): imports; fixtures and helpers; tests ordered general to specific; one behavior per test. Per-language test-structure detail stays in the language files' `## Testing` sections; ordering.md adds only the item order.

Short intro: why ordering matters (the reader finds items by position); the frozen 8-section per-language template is untouched; ordering is deliberately cross-language so it loads once for any language.

### 4.2 New `references/comments-policy.md` (content-bounded: natural range 250-400 lines, no padding)

Whitelist-based comment policy, cross-language. Replaces the contradictory zero-comment rule in the language files.

- Allowed (never flagged): why-comments (rationale, constraints, links to decisions); markers `ponytail:` and `TODO(owner)` where owner is a person or team; module docstrings and doc comments per the language file's `## Documentation` section.
- Flagged (quick-fix findings): comments that restate the next line; commented-out code (delete it, git is the archive); stale references to renamed symbols; bare `TODO` without an owner.
- Density heuristic: if more than half the comments in a file are restatements, one quick-fix finding for the file, not per comment.
- Module-doc consistency: every module has either a one-line module doc or none by explicit project convention; mixed states within one project are a finding.
- TODO ownership: every TODO carries an owner; unowned TODOs older than one release cycle are a finding.
- Language files' `## Comments` sections: the five bullets (why-not-what, `ponytail:` markers, TODO format, what needs no comment, no commented-out code) already state the whitelist and stay untouched. Only the closing `code-standardizer check:` line is the bug: it greps every comment and allows only `ponytail:`/`TODO(owner):`, flagging the why-comments the bullets require. Each file's check line is replaced with a whitelist-aware version (mechanical part kept: the anonymous-TODO grep returns empty; the rest is agent judgment per the policy), and each section gains an `Authority:` line plus a pointer to `references/comments-policy.md`.
- Authority lines: PEP 257, https://peps.python.org/pep-0257/ ; Google pyguide; Rust API Guidelines C-CRATE-DOC and C-EXAMPLE; Google cppguide.

### 4.3 New `references/naming-vocabulary.md` (content-bounded: natural range 200-350 lines, no padding)

Cross-language concept-to-word consistency:

- The model: one word per concept, one concept per word, codebase-wide (Feitelson et al., the philosophy of program naming). Same concept, same word in every file; two words for one concept (fetch/get/retrieve) is a finding.
- Convergence table: concept-to-word mapping across the five languages (for example count/len/size, id/identifier, create/new/make, remove/delete/drop): pick one word per concept per language following the language's native convention, and record the mapping.
- Project override point: `.agents/naming.md` (or an `## Naming` section in AGENTS.md) holds the project's concept-to-word table; the skill checks new code against it. Same pattern as `.agents/architecture.md`.
- Rename discipline: when a concept's word changes, one commit renames all uses (grep-verified), no half-renames.
- Authority: the per-language `## Naming` sections and the naming sources already cited there.

### 4.4 New `references/rust-api-guidelines.md` (content-bounded: natural range 100-180 lines, no padding)

Rust-specific API design rules, loadable independently of rust.md:

| Rule | Requirement |
|---|---|
| C-NEWTYPE | newtypes over raw types when the raw type is ambiguous (`Meters`, `UserId`) |
| C-CUSTOM-TYPE | no bare `bool` arguments when the meaning is unclear; use an enum or newtype |
| C-STRUCT-PRIVATE | struct fields private; public constructors; field access via methods |
| C-SEALED | traits not meant for downstream implementation: sealed (private supertrait or doc note) |
| C-BUILDER | many-argument constructors: builder, not positional arguments |
| C-COMMON-TRAITS | public types implement `Debug`, `Clone` where cheap, `Default` where sensible |
| C-GETTER / C-ITER | getters without `get_` prefix; iterators named after the yielded item |
| C-CRATE-DOC / C-EXAMPLE | crate-level rustdoc; public items show a runnable example |

Authority: Rust API Guidelines, https://rust-lang.github.io/api-guidelines/ (with per-rule anchors). rust.md's `## Naming` keeps the naming subset (C-CASE, conversion prefixes); rust.md gains one pointer line to this file.

### 4.5 Citation additions (rescoped during plan review)

Plan review verified the reference files carry no external citations today; there was nothing stale to replace. The dossier's corrected URLs land as deliberate additions:

- `references/rust.md` `## Naming`: add one authority line: RFC 430, https://rust-lang.github.io/rfcs/0430-finalizing-naming-conventions.html ; Rust API Guidelines naming chapter, https://rust-lang.github.io/api-guidelines/naming.html . The Rust Style Guide (cited by the new ordering.md) is formatting-only and is never cited as naming authority.
- The corrected Go Code Review Comments URL (https://go.dev/wiki/CodeReviewComments) lands in ordering.md's Go authority line.
- Dropped: the Microsoft TypeScript wiki contributor-internal note (the skill never cites the wiki; nothing to correct).

### 4.6 `references/tooling.md` harmonization

- Complexity ceilings: one harmonized rule: cyclomatic 10 is the shared target (Python, Go, TS/JS); C/C++ adds clang-tidy cognitive complexity 30 as its secondary check. Per-language thresholds stay in the language files; tooling.md carries the harmonizing sentence.
- TS row in the config-discovery table: Prettier + ESLint as the prescription (matching typescript-javascript.md), with Biome named once as the all-in-one alternative, removing the drift where tooling.md implies Biome and the language file never mentions it.
- Go check-mode block: `goimports -l .` (matching go.md's goimports mandate) instead of `gofmt -l .`.
- Rust import sorter wording: identical in tooling.md and rust.md: import sorting is rustfmt with `reorder_imports = true` (stable, on by default); `imports_granularity = "Crate"` is nightly-only (nightly rustfmt) and optional. rust.md's copy-pasteable rustfmt.toml block comments the nightly option out instead of prescribing it; rust.md's import-order section and its `code-standardizer check:` line drop the `imports_granularity` mandate.

### 4.7 `references/c-cpp.md` missing subsection

Add `### What the tool does not enforce` to the `## Toolchain` section, mirroring the four sibling files' pattern: the conventions clang-format and clang-tidy leave to the agent (casing, include order within groups, member order per ordering.md, comment policy). Pattern source: `references/python.md`.

## 5. SKILL.md, catalog and changelog

- SKILL.md: as in 3.3.
- README.md `## Skills` row and AGENTS.md `## Current skills` row for code-standardization: add to the description column: declaration and member ordering, comments policy, naming vocabulary, Rust API guidelines. Same commit as the SKILL.md change (C6 discipline).
- CHANGELOG.md: `[Unreleased]` entries for the new references, the comment-policy fix, and the loading mechanism.

## 6. Constraints honored (carried choices)

- Split ownership (2026-12-01): each loading rule in exactly one home; executor.md stays under roughly 55 lines; orchestrator.md untouched.
- Parallel behavior sources (2026-12-01): planner.md and full-cycle.md orchestrator wording untouched, word-identical pair preserved.
- Frozen spec and plan at dispatch (2026-10-21).
- Documenter is the sole choices writer (2026-09-24).
- Markdown-only repo, no new tooling or dependencies (2026-09-29, 2026-10-21).
- Catalog rows updated in the same commit (C6).
- Description stability: frontmatter `description` byte-identical.
- The frozen 8-section per-language template is not modified structurally; new content lands in cross-language files (dossier recommendation).
- Unversioned repo: no version bump at ship (2026-12-01 skills-repo-unversioned).

## 7. Verification

Per task: `bin/skillctl check` (expect 0 fail; the four pre-existing C7 warnings unchanged; no new warnings). After the executor.md edit: `opencode debug agents`. Link integrity: every reference file cited in SKILL.md exists on disk; `ls skills/code-standardization/references/` shows 11 files after this feature (7 existing plus ordering.md, comments-policy.md, naming-vocabulary.md, rust-api-guidelines.md). Grep checks: `grep -rn 'grep -vE "ponytail:|TODO' skills/code-standardization/references/` returns 0 hits after the comment-policy fix (5 hits before it); every new reference file contains at least one `Authority:` line; every rewritten `code-standardizer check:` line keeps the anonymous-TODO grep; no em-dash anywhere (C1).

## 8. Non-goals

- No per-language skill split, no new skill folders, no new commands, no skillctl changes.
- No changes to the quick-fix path, the orchestrator dispatch wording, or the code-standardizer agent.
- No enforcement tooling: the repo stays markdown-only; ordering and comment rules are agent checks, not linters.
- No restructure of the 8-section language template.
- The dossier is input, not a tracked artifact: it stays at its Share path; this spec carries the needed rules.

## 9. Close-out (documenter)

Write `docs/artifacts/choices/2026-12-16-code-standardization-single-skill-loading-decision.md`: code-standardization stays one skill; plans cite reference parts via the optional `**Load:**` block (writing-plans) with the runtime read rule in executor.md and the scenario load map in the skill's SKILL.md; rejected: per-language split (startup-context cost, no home for cross-language rules, N loads per multi-language audit). Also records: ordering.md as one cross-language file, separate rust-api-guidelines.md, the authority-line convention, the whitelist comment policy. Revisit when: a second skill needs part-loading and generalizes the mechanism differently, or executor line-ceiling pressure forces the runtime rule to move.

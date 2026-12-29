# Pre-publish source cleanup for `.typ` files

When a Typst document is built from staging-files authored during a multi-week project (especially a context-bundle + parallel-subagent + reviewer flow), the source accumulates **work-process attribution** that shouldn't end up in the published PDF or the GitHub-readable repo. This reference captures the 18-jun-2026 IDP Robotica pattern.

## When to use this

The user asks any of:

- *"filter [interview/session/subagent-tag] eruit"*
- *"docenten moeten dit niet zien"*
- *"this is leaking through to the source"*
- *"publish-prep"*, *"final-pass"*, *"verwijder alle TODO's die naar het proces verwijzen"*

If the user is doing a regular post-compile review (`render-error-checklist.md`), that's a different pass: does the file compile cleanly? This reference is about **what's in the source that compiles fine but shouldn't be there for the public-readability audience.**

## The 6 categories of pre-publish cleanup

Run `search_files` with appropriate patterns in this order. Each category has the typical pattern, the impact (comment-only vs. visible-text), and the replacement policy.

| # | Category | Pattern | Impact | Replacement policy |
|---|----------|---------|--------|---------------------|
| 1 | **Work-process attribution in comments** | `// (per )?interview [A-K][0-9]?`, `// INT [A-K]\d`, `// Aangevuld met interview X:`, `// Bron: interview X:` | comment-only (Typst strips `//`) | Replace with a *generic role label*. Mapping: `interview B1-B5` → `PvE-sessie sprint 1+2`; `interview C2-C11` → `ELT-sessie Cx`; `interview D1-D6` → `(Dx)` or `eindontwerp-sessie Dx`; `interview E1-E5` → `demo-sessie Ex`; `interview F1-F2` → `eindontwerp-sessie Fx`; `interview I1-I2` → `conclusie-sessie Ix` / `leerpunten-sessie Ix`; `interview H1-H2` → `bijlagen-sessie Hx`. |
| 2 | **Work-process attribution in body** | *"wordt volgens interview X gevoed"*, *"per interview E5 ..."*, *"Volgens interview C6 zijn deze schema's ..."* | **visible** in PDF | Rewrite to plain Dutch without the source qualifier. The qualifier is for the author, not the reader. |
| 3 | **Work-process attribution in figure captions** | `"Letterlijke passage uit interview E1"`, `"Demo-feedback per interview E3"` | **visible** in PDF | Drop the source qualifier. Keep the date and subject: `"Feedback design proposal 7 mei 2026"`, not `"Letterlijke passage uit interview E1. Feedback design proposal 7 mei 2026."` |
| 4 | **TODO subagent-tags** | `// TODO (Fase 6, Ruben)`, `// TODO (Fase 6, Ruben):`, `// TODO subagent-X` | comment-only | Either resolve (do the action) or replace with `[OPEN]` (already supported by the project's `[OPEN]` placeholder convention). Don't leave author-tracking tags. |
| 5 | **Cross-section process notes** | *"Aanvullende rijen (vraag was of er nog 2-3 ontbreken): interview F1 ..."*, *"Cross-references zijn per interview E5 ..."* | comment-only | Rewrite as plain editorial notes: *"Aanvullende rijen voor 2-3 ontbrekende afwijkingen"*, *"Cross-references per afspraak"*. The reader doesn't care who said what. |
| 6 | **Reviewer-audit trail** | `// [REVIEW-2026-06-14]`, `// AUDIT:`, `// BATCH1 finding:` | comment-only | Remove entirely. Reviewer notes are for the team, not the published doc. (Files in `_staging/` are sometimes checked in, that's fine, they're working documents; but the final `main.typ` shouldn't reference them.) |

**Skip these even though they look similar:** `// v(3) regel X-Y`, `// v(4) r918-986`, `// research-actuators.yp §3.2`. These are *external source* attributions (pointing to a Word doc or research paper the team has), not internal-process attributions. They're fine to keep.

## Workflow (worked 18-jun-2026, ~98 fixes across 6 files)

### 1. Inventory the matches

For each staging file in `subdocs/_staging/` that ends up in `main.typ` via `#include`:

```bash
search_files(
  path: ".../subdocs/_staging/",
  pattern: "interview [A-K][0-9]?|Per interview [A-K]|INT [A-K]|// .* per interview",
  target: "content",
  output_mode: "count",
)
```

That tells you how many files are affected. Then for each affected file, do a `search_files` with `output_mode: content` to see the exact matches and plan replacements.

### 2. Categorize each match

For each match, decide:
- Is it in `// `? → comment-only, replace with generic role label.
- Is it in a `caption: [..]` or body paragraph? → rewrite to remove the qualifier.
- Is it in `[OPEN]`-table-cell or similar editorial content? → keep but rewrite.

### 3. Patch with `replace_all: true` for repeated patterns

For each unique pattern across multiple files, do a single `patch(old_string=..., new_string=..., replace_all=true)` per file. Some patterns are file-specific (e.g. the IDP project had unique labels per staging file: B-serie in H4, C in H9, D in H8, etc.), so a single global find-replace is wrong; you need a per-pattern, per-file pass.

**Watch out for non-unique matches.** When a pattern appears more than once in a file with different surrounding context (e.g. `// Bron: interview B2` appears twice in `02-h4.typ` for different paragraphs), `patch` returns "Found N matches". Either:
- Add enough surrounding context to disambiguate.
- Use `replace_all: true` if the replacement should be identical.
- Skip and batch into a single `terminal(command="sed -i ...")` if you have many.

### 4. Verify after each file

After patching, run a follow-up `search_files` on the same pattern in the same file to confirm zero matches remain. Don't trust the patch success message: Typst files often have 80+ lines of `// ` and a missed occurrence is invisible until PDF compile.

### 5. Repeat for staging-internal-but-not-final files

Files like `_staging/00-context-bundle.md`, `REVIEW.md`, `REVIEW_BATCH1..4.md` are **internal audit documents** that should NOT be cleaned. They exist precisely to record who-said-what. Leave their `interview X` references alone. The user only cares about what ends up in the PDF (`main.typ` + its `#include`d staging files).

## Pitfalls

- **Don't replace-all across files.** "Interview C5" appears in both `05-h9-h11.typ` (the staging file) AND in `REVIEW.md` (audit trail) AND in `00-context-bundle.md` (working doc). The replacement "ELT-sessie C5" is correct for the staging file but WRONG for the audit trail (where "interview C5" is a meaningful handle). Always scope the `search_files` and `patch` to the specific file.

- **Don't strip `// v(3) regel X-Y` comments.** Those point to external source documents that are useful context for any future editor. The cleanup categories above explicitly exclude external-source attributions.

- **Don't replace the placeholder convention.** The `[OPEN]` literal is part of the project's review convention (a reviewer counts `[OPEN]` strings per file). Replacing `[OPEN]` with another marker (like `[TODO]` or `<OPEN>`) breaks the reviewer's tooling. The pre-publish pass changes the *label* explaining the `[OPEN]` (e.g. from "per interview F1" to "(eindontwerp-sessie F1)") but leaves the `[OPEN]` itself intact.

- **Beware of Unicode escapes.** Earlier in the same session, the `patch` tool sometimes wrote Unicode escape sequences as literal text (`\u2013`, `\u2014`, `\u00b7`) instead of the actual characters (en-dash, em-dash, middle dot). After each batch of edits, `search_files` for the pattern `\\u[0-9a-f]{4}` in the edited file. If found, run a follow-up `patch` with `replace_all: true` to convert the escape to the real character. (This is the same pitfall as in `render-error-checklist.md` cat 7a.)

- **`$\"` in anchors or new content breaks `patch` (escape-drift pitfall).** When the staging-file content you're editing has Typst math-mode quote escapes (common in tables with units like `$\"5 V\"$`, captions with quotes, or any `[content]`-bracket array), the `patch` tool fails with `"Escape-drift detected: old_string and new_string contain the literal sequence '\\\\"'`. The failure is deterministic: it triggers even when the `$\"` is in an untouched part of the string, even with `replace_all: true`, even with multiple lines of unique context. **Do not retry.** Switch to the canonical recovery: write a Python fix-script in `/tmp/` that does the anchor+replace operation directly on the file, and execute it via `terminal` with `python3 /tmp/<name>.py`. The `write_file` tool doesn't trip escape-drift because the entire file is one string with no anchor. See `render-error-checklist.md` cat 9 + the "Escape-drift pitfall" section for the full recovery procedure and the `execute_code` → `terminal` switch rule. **The 20-jun-2026 session spent 38 retry attempts in `execute_code` (which was policy-blocked) before stopping, don't repeat that.**

- **The user's preference overrules the convention.** Some projects (notably the IDP TOP, pinned to `@local/typst-tools:0.1.7`) explicitly want comments like `// Per Dn (interview): "Laat open"` to STAY in the source as a teaching artifact for future authors: Perijn had this on the staging files for §8.5, §8.9, §8.10, §8.11. Before doing the pre-publish sweep, **confirm with the user whether they want the audit trail removed or kept.** The 18-jun-2026 user request was explicit: "docenten moeten dit niet zien" → remove. If they say "keep it for the next group of students" → keep.

- **Per-discipline reviewers may want the audit trail back.** An assessor who reviews the TOP might ask "where did this number come from?" and the answer is "from session C5 of our weekly ELT review." If you've stripped all session references, you can't answer. Consider keeping a SHORT audit-trail section at the end of each chapter (e.g. a `=== Bronnen per subsessie` H3 with one line per source decision) instead of inlining it everywhere. The user can ask for this if they want.

## Worked example (18-jun-2026, IDP Robotica TOP)

| File | Categories applied | Fixes |
|------|--------------------|-------|
| `02-h4.typ` | 1, 2 | 12 |
| `04-h8.typ` | 1 | 10 |
| `05-h9-h11.typ` | 1, 2, 3 | 30 |
| `06-h12.typ` | 1 | 5 |
| `07-h13.typ` | 1, 3 | 15 |
| `08-h14-h17.typ` | 1 | 26 |
| **Total** | | **~98** |

Time: ~20 minutes wall-time for the full sweep, dominated by the disambiguation patches (where the same pattern appeared twice with different contexts). The user did not complain about the speed or the results; subsequent grep confirmed zero `interview X` references remained in staging files that render into `main.typ`.

# Render-error checklist for Typst-source post-compile review

When the user has successfully compiled `main.typ` to PDF and asks you to "check the PDF" or "fix any rendering issues", you CAN'T see the PDF directly. The workaround is to dispatch parallel review-batches that audit the Typst-source against a pre-canned pattern checklist.

**Limitation acknowledged:** You can't see what the PDF looks like. The 8 categories below are the patterns that, in the 15-jun-2026 IDP TOP run, caused actual compile-errors or visible render-bugs. This list is not exhaustive; new Typst versions and new project conventions add new patterns. The general technique (parallel N subagents doing source-code pattern audit) is what scales; the specific checklist is just a useful starting point.

## The 9 render-error categories (priority order)

### 1. Duplicate labels (compile-error)

`#figure(... <label>)` or `== ... <label>` declared twice in the same document. Typst compile-errors on second declaration.

**Detection:**
```bash
grep -n '<[a-z-]*>' docs/source/typst/_staging/*.typ | sort | uniq -c | sort -rn | head
```

**Fix:** Rename one of the duplicates. Or merge two `#figure(table(...))` blocks with the same label into a single table.

**Real example (15-jun-2026, 01-h1-h3.typ):** Twee aparte `#figure(table(...))` met label `<tbl-sprintplanning>`: Typst-error. Gefixt door samen te voegen tot één tabel.

### 2. Table column/cell mismatch (compile-error)

`columns: (auto, auto, auto)` (3 cols) with 4 cells per row. Typst compile-error on the offending row.

**Detection:** For each `#table(` block, count `columns:` length; for each row, count `[]` cells. Mismatches → flag.

**Fix:** Update `columns:` array to match actual cell count, or add/remove cells to match.

**Real example (15-jun-2026, 04-h8.typ):** Tabel 8.1 had `columns: (auto, auto, auto)` but 4 cells per row. Gefixt: `columns: (auto, auto, auto, 1fr)` + `align: (left, center, center, left)`.

### 3. `#bibliography()` commented out (silent empty section)

The `.bib` references won't render if the `#bibliography()` call is in `/* */` comments. H17 Bronnenlijst becomes a section with H17 heading + intro text + 0 citations.

**Detection:**
```bash
grep -n '#bibliography\|/\*#bibliography' docs/source/typst/_staging/*.typ
```

**Fix:** Activate the line, verify the path to the `.bib` file is absolute or correctly relative.

**Real example (15-jun-2026, 08-h14-h17.typ r391):** `#bibliography()` was in `/* */` comments. H17 had a heading + intro but no citations. Subagent activated it. **This was the most impactful fix of the run**, without it, the user would have submitted a TOP with a Bronnenlijst that listed no sources.

### 4. Markdown code-fences in Typst (silent failure)

JSON / code blocks between ```` ``` ```` (markdown-style triple backticks) don't render in Typst. The content is just displayed as plain text, and any `{}` or `[]` inside may break Typst's parser.

**Detection:**
```bash
grep -n '```' docs/source/typst/_staging/*.typ
```

**Fix:** Convert to Typst `raw` block:
```typst
#raw(
  block: true,
  lang: "json",
  ```json
  { "target_found": true, ... }
  ```,
)
```

Note the nested backticks inside `raw()`, use 5+ backticks for the outer fence, or escape the inner backticks.

**Real example (15-jun-2026, 05-h9-h11.typ r744-748):** 2 JSON-voorbeelden between markdown-fences. Subagent converted to `raw(block: true, lang: "json", ...)`.

### 5. Unactivated cross-references (compile-error)

`/*@sec-...*/` or `/*@<label>*/` left in `/* */` comments. Either the cross-reference is silent (PDF has no link, just the original `@sec-...` text) or the comment-syntax triggers a Typst parser error.

**Detection:**
```bash
grep -n '/\*@' docs/source/typst/_staging/*.typ
```

**Fix:** Activate the line. Verify the target label exists in another staging file (typically the cross-referenced section is in 06-h12.typ with `<sec-h12-validatie>` etc.).

**Real example (15-jun-2026, 07-h13.typ r349):** `/*@sec-h12-validatie*/` was commented out. Subagent activated it. Label exists in 06-h12.typ:207.

### 6. Unactivated acroniemen (silent garbled text)

`/*#acr("X")*/` left in `/* */` comments. PDF shows the literal `X` instead of the expanded form (e.g. "Pakket van Eisen" for `acr("PvE")`). Worse: if `X` is NOT in `acronyms_db`, the comment hides a compile-error.

**Detection:**
```bash
grep -n '/\*#acr\|#acr(' docs/source/typst/_staging/*.typ
```

**Fix:**
- If `"X"` IS in `acronyms_db`: activate the line.
- If `"X"` is NOT in `acronyms_db`: leave commented + add to a `acronyms_db`-expansion TODO for the user. The 15-jun run found `"MVP"` was referenced 3× across files but not in `acronyms_db`, flagged for `config-general.typ` extension.

**Real example (15-jun-2026, 07-h13.typ r381):** `/*#acr("PvE")*/` was commented out. Subagent activated. PvE is in `acronyms_db`.

### 7. Em-dashes in body (typst-pro rule violation)

` -- ` (double-hyphen) in body lines (not in `//` comments) violates the typst-pro "no em-dash as clause-separator" rule. Most renderings display as actual U+2014 (em-dash) which the user explicitly banned in this project.

**Detection:**
```bash
grep -n '^[^/].* -- ' docs/source/typst/_staging/*.typ
# (every line not starting with // and containing ' -- ' is a body em-dash)
```

**Fix:** Convert ` -- ` to `:` (for headings) or `,` / `.` (for list items or sentences). Batch with `patch` + `replace_all: true`.

**Real examples (15-jun-2026):**
- 04-h8.typ: 2× heading em-dashes (D1+D2 renames) → converted to `:`.
- 05-h9-h11.typ: 9× UC1-UC8 list-item em-dashes → converted to `:`.

### 8. Overtollige imports in staging files (silent no-op that violates project convention)

`#import "config/config-general.typ": *` in staging files. The parent already imports it via `imports.typ`, so the staging-file import is redundant. Doesn't break compile, but violates staging-file conventions and adds noise.

**Detection:**
```bash
grep -n '^#import' docs/source/typst/_staging/*.typ
# (should be empty)
```

**Fix:** Delete the line. The parent's import scope covers the staging file.

**Real example (15-jun-2026):** 8/8 staging files had an overtollige `#import "config/config-general.typ": *` left over from Round 1. Subagent 1 caught 3 of them, subagent 2 caught 2, subagent 3 caught 3, subagent 4 caught 1.

### 9. Unclosed `#figure(` wrapper (compile-error, cascading)

Adding a `#figure(` opener (e.g. to wrap an existing `#table(` with a `caption:` and `<label>`) without immediately closing it with `caption: [...], ) <label>` produces **hundreds or thousands of cascading compile-errors**. Every subsequent `#figure(...)`, `#raw(...)`, `#table(...)` in the same file gets parsed as an argument of the open `#figure(`, and every cell delimiter inside them (`]`, `)`, `,`) gets misparsed. This is the single worst pattern in this checklist because the failure surface is huge and the *first* error message usually points to a random unrelated location.

**Symptoms:**
- Typst error count explodes (e.g. 675 errors from a single missed `)`).
- First reported error has nothing to do with the actual cause (e.g. "expected comma in §10" while the real issue is in §9.10.3).
- After fixing the first reported error, more errors appear, then more: typical cascade pattern.

**Detection:** When the user reports "hundreds of compile errors" or "cascading errors", do NOT chase the first reported line. First, scan for unbalanced `#figure(` / `#table(` / `#raw(` openers by counting in each block. A fast heuristic:

```bash
# Find every #figure( and verify the next ~50 lines contain a matching
# caption: + ) <label> closer at the same indent level.
search_files(path="<staging-file>", pattern="^#figure\\(")
```

Then for each match, read 50 lines down and look for `caption: [` + `) <label>`.

**Fix:**
- **Don't** try to add the missing `caption:` + label via `patch` if the table content contains `$\"` (math-mode quote escapes), the patch tool's JSON-escape will fail with "Escape-drift detected". See pitfall **7b / escape-drift** below for the canonical recovery.
- The fastest recovery is to **revert the file to the last-known-good state** by undoing the partial `#figure(` addition. If you don't have a backup, replace `#figure(\n  table(` with `#table(` (one patch, no escape-drift because no `$\"` in those two opener lines).
- Then add the caption + label **after the table's closing `)`**, not before: the closing `)` of the table is a clean anchor that is unique when followed by the next prose paragraph.

**Real example (20-jun-2026, 05-h9-h11.typ §9.10.3):** Adding a `#figure(` wrapper to the 16-row stroommetingen-tabel with the intent of adding `caption: [...]` + `) <tbl-h9-stroommetingen>` later. The opener landed; the closer did not (8+ patch attempts failed on escape-drift). Result: 675 compile errors. Recovery: the assistant tried to revert by replacing `#figure(\n  table(` with `#table(`, but the patch anchor was too long (multi-line `]` `)` patterns) and over-matched, deleting the table rows and the `Uit de metingen blijkt` prose paragraph as well. The user was left with an uncompilable file and the assistant ended up in a 38-attempt `execute_code` loop before stopping. Lesson logged: **after a failed partial addition that leaves an open `#figure(`, stop patching immediately and fall back to `terminal` with `python3 <fix-script>.py` that does a deterministic anchor-based replacement.**

## Escape-drift pitfall (`$\"` in anchor or new content): applies to BOTH this checklist and `source-cleanup.md`

The `patch` and `write_file` tools serialise content through JSON, which interferes with the Typst math-mode quote-escape `$\"`. When the **anchor** or the **new string** contains `$\"`, the patch tool fails with:

```
Escape-drift detected: old_string and new_string contain the literal
sequence '\\"' but the matched region of the file does not. This is
almost always a tool-call serialization artifact where an apostrophe
or quote got prefixed with a spurious backslash.
```

This failure is **deterministic**: it triggers even when the `$\"` is in an untouched part of the string, even with `replace_all: true`, even with multiple lines of unique context. There is no anchor-shortening workaround: any anchor spanning the affected line will fail.

**Recovery procedure (use this the moment you see escape-drift, do not retry):**

1. **Stop using `patch`** for this content.
2. **Write the replacement content to a separate file** via `write_file` (which doesn't trip escape-drift because the entire file is one string with no anchor):
   ```python
   # /tmp/fix_xxx.py
   new_rows = [
       "  [Nullast],              [$\"1,15 mV\"$], [$\"2,3 mA\"$], ...\n",
       ...
   ]
   ```
3. **Execute the fix via `terminal`** with `python3 /tmp/fix_xxx.py`: the `terminal` tool has a separate execution path that bypasses the JSON-escape restriction that `patch` hits:
   ```bash
   python3 /tmp/fix_xxx.py
   ```
4. The script reads the target file, finds the unique anchor (e.g. a literal header string in the table), replaces the lines between header and next-paragraph, and writes back atomically.
5. Verify with `search_files` immediately after.

**When to apply this fallback (not just on escape-drift):** Any time you're patching Typst content that contains:
- `$\"` (math-mode string escape), common in tables with units like `$\"5 V\"$`
- `\\\"` (backslash-escape), rare in Typst but possible
- Math-mode `[]` inside a paragraph anchor: Typst parses `[a, b]` as content array
- Nested `[` and `]` inside table cells, especially in figures wrapped by `#figure(table(...))`

The pattern: write a Python script in `/tmp/` that does the anchor+replace operation directly on the file. The `terminal` tool can then run it with `python3 /tmp/<name>.py`. This is the **canonical recovery** for escape-drift situations; do not waste more than 1 retry attempt on `patch` once the error appears.

**Tool-usage corollary (specific to the `execute_code` trap):** when `execute_code` is unavailable in the current session (some sessions have a cron_mode approval policy that blocks it), **do not keep retrying it with different payloads**: switch to `terminal` immediately. A 38-attempt loop trying to coax `execute_code` into working is far worse than a single `terminal` call. `execute_code` and `terminal` are different tools; if one is blocked, the other is usually available.

## Pre-canned per-file scope checks

For each staging file, the reviewer subagent should have a per-file scope-checklist (built from the context-bundle / planning doc). Example for 04-h8.typ:

- 9 onderdelen in §8.3 (Nummer 1-9), elk als H3 of als paragraaf
- 4× `[OPEN]` placeholders per D4+D5+D6: §8.5, §8.9, §8.10, §8.11
- Heading renames per D1+D2: §8.2 en §8.6
- 5 sterkeberekeningen in §8.8 (gewicht, buigend moment, buigspanning, doorbuiging, dynamische belasting)
- 8.4 maten-tabel: 7 rijen, v(4) letterlijk, met [OPEN]-asterisk op D3-rij

If a finding contradicts a known interview decision, the reviewer MUST re-check the interview before patching. E.g. if the reviewer flags "Heading §8.5 doesn't match v(3) literal", the actual rule is "rename to Title Case per interview D1": the rename is correct, the v(3)-literal is wrong.

## The "review-batches" workflow (parallel N subagents)

This is the workflow that actually scales for the post-compile review of a multi-chapter Typst document. It is **distinct** from the Round-1 reviewer-subagent (which is 1 subagent reading all N staging files for cross-cutting consistency).

| Stage | Round 1 reviewer (existing) | Round 3 review-batches (this pattern) |
|---|---|---|
| Number of subagents | 1 | N (one per 2-3 staging files) |
| Reads | All N staging files | 2-3 staging files (assigned batch) |
| Focus | Cross-cutting consistency: did this staging file receive the right interview-content? Are eis-IDs spelled the same way everywhere? | Source-code render-error audit: does this staging file have compile-errors, unactivated refs, em-dash violations? |
| Output | `REVIEW.md` with consistency findings | `REVIEW_BATCH<N>.md` with per-file findings + fix-applied log |
| Tools | Mostly `read_file` and comparison | `read_file` + `search_files` + `patch` (direct fixes) |
| Timing | After Round 1 assembly, before compile | After compile, before final user PDF check |

Both stages are needed. Round 1 catches "interview E4 ended up in §13.10 instead of §12.6"; Round 3 catches "Tabel 8.1 column-mismatch prevents compile". Skipping either is a bug surface.

**Why parallel batches and not one big reviewer for Round 3 too?** The Round-1 reviewer reads all 8 staging files to do cross-cutting consistency (which is a global property by definition). The Round-3 review is per-file (8 categories of code patterns) and scales linearly: splitting it across 4 subagents of 2 files each finishes in ~7 minutes wall-time vs ~25 minutes for 1 subagent reading all 8. The tradeoff is the parent has to consolidate 4 `REVIEW_BATCH<N>.md` files; that's a 5-minute `write_file` call at the end.

**How to dispatch (worked prompt template):**

```python
delegate_task(
    goal="Review 03-h5-h7.typ and 04-h8.typ for render-errors",
    context="""
    Je werkt voor Ruben (NL/EU). Hij heeft net gecompileerd naar PDF.
    JOUW TAAK: systematische broncode-review op render-fouten.

    BESTANDEN: 03-h5-h7.typ, 04-h8.typ.

    CHECK VOOR (8 categorieën):
    1. Duplicate labels
    2. Table column/cell mismatch
    3. #bibliography() commented out
    4. Markdown code-fences in Typst
    5. Unactivated cross-references (/*@...*/)
    6. Unactivated acroniemen (/*#acr(...)*/)
    7. Em-dashes in body ( -- )
    8. Overtollige imports in staging files

    Plus per-file scope checks (uit context-bundle):
    03: Tabel 6 functieboom 10 rijen, Tabel 7 interfaces 6 rijen, Tabel 8 conceptvergelijking 9 criteria, 4 conceptschetsen
    04: 9 onderdelen §8.3, 4× [OPEN] per D4+D5+D6, heading-renames D1+D2, 5 sterkte-berekeningen

    FIX DIRECT TOEPASSEN met patch (geen fix-subagent dispatchen).
    NOTEER onzekerheden met // TODO.
    Schrijf REVIEW_BATCH2.md.

    Bij twijfel: NOTEER maar ga niet zelf verzinnen.
    """,
    toolsets=['file', 'web'],
)
```

## What this checklist is NOT

- Not a code-quality review (typst-pro doesn't have a code-quality dimension for prose docs).
- Not a content-correctness review (interview-answer letterlijk-check is Round 1's job).
- Not a visual-layout review (you can't see the PDF; the user does that themselves in the Typst WebUI).
- Not exhaustive. New Typst versions and new project conventions will add new patterns. If you find a new pattern that hit during your run, add it to this checklist + report the addition so future runs benefit.

## When the user can see the PDF themselves

If the user is actively in the Typst WebUI looking at the PDF and says "this paragraph has weird spacing" or "this table is overflowing the page", they're giving you a real visual signal. The 8-category checklist above doesn't cover visual layout (column breaks, figure placement, page-overflow): those are user-driven diagnoses, not source-code-pattern diagnoses. For those, ask the user to copy-paste the relevant Typst source for the page where the issue is, and reason from that.

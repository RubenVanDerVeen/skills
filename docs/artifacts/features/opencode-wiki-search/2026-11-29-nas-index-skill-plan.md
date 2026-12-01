# Opencode Wiki Search via nas-index - Implementation Plan

**Date:** 2026-11-29
**Spec:** `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-design.md` (this repo)
**Status:** ready for execution

## Context for the implementer (zero-context briefing)

- **Feature**: give every opencode session (any project) wiki/vault search via a global skill that invokes the existing `nas-index` CLI. No new tool code.
- **Repos**:
  - **This repo** (skills, PUBLIC on GitHub): `~/projects/Tools/skills`. Skills live at `skills/<name>/SKILL.md` with YAML frontmatter containing exactly `name` + `description`. Deployment: `bin/skillctl sync --agent opencode` copies to `~/.config/opencode/skills/` (copy, not symlink).
  - **homelab repo** (private): `~/projects/Hobby/Homelab`. Gets one AGENTS.md Key Facts bullet + one CHANGELOG entry, nothing else.
- **The CLI**: `python3 ~/projects/Tools/nas-index/nas_index.py` (local unversioned copy - never modify it). Verified working from this box: `search "homelab" --corpus notes --limit 3` → exit 0, ~0.25 s. Read-only usage only (`search`, `recent`, `route`). NEVER run `index`/`doctor` on this box - rebuild fails (`/mnt/nas/workspace` not mounted) and the DB is refreshed by another host.
- **Security constraint (public repo)**: the skill text must contain NO personal absolute paths (username-bearing), no IPs, no domains. Gate: grep must return zero hits. The one personal absolute path lives only in the private wrapper `~/.local/bin/nas-index`.
- **Commit rules**: single Conventional Commit per repo, directly on `main` (repo precedent: agent-driven single commits, no branch/PR). **NEVER PUSH** - the user confirms censoring and pushes manually. In the skills repo, `git add` ONLY the explicit files you changed (an untracked `.claude/` dir exists - leave it alone). In the homelab repo (GitButler hook), retry with `git commit --no-verify`; in this skills repo the pre-commit hook is a quality gate: fix the issue, never bypass.
- **User approval**: commits in both repos were explicitly approved by the user in the 2026-11-29 session (spec review); push was explicitly NOT approved.

## File map

| Path | Repo | Action |
|---|---|---|
| `skills/nas-index/SKILL.md` | skills (this repo) | create - the deliverable |
| `README.md` (+ other catalogs that list skills, found via this repo's AGENTS.md) | skills | modify - add skill to the listing |
| `CHANGELOG.md` | skills | modify - `[Unreleased]` Added |
| `docs/artifacts/features/opencode-wiki-search/*` | skills | commit (already written) with the feature |
| `~/.local/bin/nas-index` | (unversioned) | create - private wrapper |
| `~/.config/opencode/skills/nas-index/SKILL.md` | (generated) | created by `skillctl sync` |
| `AGENTS.md` | homelab | modify - Key Facts bullet |
| `CHANGELOG.md` | homelab | modify - `[Unreleased]` Added |

---

### Task 1: Public-safe nas-index skill in this repo (+ catalogs, one commit)

**Files:**
- Create: `skills/nas-index/SKILL.md`
- Modify: `README.md` (`## Skills` table row, same format as existing entries)
- Modify: `AGENTS.md` (`## Current skills` table row - pre-commit P6 and skillctl C6 require BOTH catalogs for a new skill)
- Modify: `CHANGELOG.md` (`[Unreleased]` → Added)
- Commit: also `git add docs/artifacts/features/opencode-wiki-search/`

**Depends:** none

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: `skills/nas-index/SKILL.md` (Task 3 syncs this exact file); a skills-repo commit on `main` (not pushed).

- [ ] **Step 1: Read this repo's conventions**

Run: `cat AGENTS.md` and `grep -n "ponytail" README.md CHANGELOG.md`
Expected: AGENTS.md documents catalog/commit conventions; README shows where/how skills are listed; CHANGELOG shows the `[Unreleased]` section format. If AGENTS.md contradicts this plan's commit rules, follow AGENTS.md but still NEVER push - note the deviation in your report.

- [ ] **Step 2: Write the skill file**

Create `skills/nas-index/SKILL.md` with exactly this content:

```markdown
---
name: nas-index
description: Use when the user asks about their wiki or personal knowledge base, wants vault/research/journal notes, prior agent sessions or workspace artifacts, says "what do I know about" something, wants background on their other projects, or mentions nas-index. Full-text search over a local FTS5 index. Not for team-wikis (e.g. Outline), web search, or file-tree walks.
---

# nas-index: personal vault retrieval

## Overview

Fast full-text search (SQLite/FTS5, bm25 + backlink boost) over a personal knowledge vault (markdown: wiki, research, journal) plus agent session summaries and workspace artifacts. Answers arrive as compact JSON on stdout; snippets are authoritative.

## Invocation

A `nas-index` wrapper is expected on PATH:

    nas-index search "<query>" --corpus notes --limit 5

Non-standard layout: run `python3 "$NAS_INDEX_HOME/nas_index.py" ...` and/or set `NAS_INDEX_NOTES_ROOT`, `NAS_INDEX_RESEARCH_ROOT`, `NAS_INDEX_ARTIFACTS_ROOT`, `NAS_INDEX_DB`.

## Commands

- `search "<query>" [--corpus C]... [--limit N] [--pretty]`: full-text query. `--corpus notes` searches the vault only: the recommended default for wiki/knowledge questions (no session noise). Omit `--corpus` to search everything: session summaries and workspace artifacts are the "what happened in my other projects" background.
- `recent [--days N]`: recently indexed documents.
- `route <intent>`: routing helper (see `--help` for valid intents).
- `index`, `doctor`: maintenance only. NEVER run unless the user explicitly asks for a rebuild; indexing requires every corpus root mounted and is owned by the host that refreshes the DB.

## Output contract

Compact JSON on stdout (`--pretty` for humans):

    {"query":"...","hits":[{"corpus":"notes","path":"…/wiki/entities/example.md","title":"...","date":"2026-07-11","score":5.9,"snippet":"...","backlinks":19,"tags":[...]}],"fallback":null}

- `hits[]` fields: `corpus`, `path`, `title`, `date`, `score`, `snippet`, `backlinks`, `tags`.
- Ranking: bm25 plus `0.5 * log1p(backlinks)`, so well-connected notes float up. If AND-matching finds nothing, the tool retries with OR and sets `"fallback":"OR"`.
- Errors go to stderr; exit 1 = failure, exit 2 = usage error. Responses stay under ~5 KB.

## Guidance

- Snippets are authoritative: hit `path`s may not exist on the local machine (mount layouts differ), so read the snippet and open the path only if it resolves.
- The first query copies the index DB to a local temp cache (can take a moment); later queries are fast. If the index host is unreachable, the tool falls back to a stale cache and warns on stderr; report that staleness to the user.
- Summarize hits for the user (title, date, relevance, snippet) instead of dumping raw JSON.
```

- [ ] **Step 3: Verify the documented interface against the real CLI**

Run:
```bash
python3 ~/projects/Tools/nas-index/nas_index.py search --help
python3 ~/projects/Tools/nas-index/nas_index.py search "opencode" --limit 5
python3 ~/projects/Tools/nas-index/nas_index.py recent --days 7
```
Expected: all exit 0; the `--help` output lists the valid `--corpus` choices; the unfiltered search shows the actual `corpus` values used in `hits[]` (expected: notes + session/artifact labels). If the corpus labels or flags in SKILL.md differ from reality, fix those lines in SKILL.md to match the CLI.

- [ ] **Step 4: Censoring gate (public repo)**

Run: `grep -nE 'rub[e]n|/hom[e]/|192\.168\.|rvdv-la[b]' skills/nas-index/SKILL.md`
Expected: no output (zero hits). Any hit = stop and rewrite the offending line.

- [ ] **Step 5: Frontmatter shape check**

Run: `head -5 skills/nas-index/SKILL.md` and `head -5 skills/ponytail/SKILL.md`
Expected: both have exactly `name:` + `description:` keys in the same shape.

- [ ] **Step 6: Update this repo's catalogs**

- `README.md`: add a `nas-index` row to the `## Skills` table in the exact format of existing rows.
- `AGENTS.md`: add a `nas-index` row to the `## Current skills` table in the exact format of existing rows (hook P6/skillctl C6: both catalogs are mandatory for a new skill).
- `CHANGELOG.md`: append under `[Unreleased]` → `Added`: `nas-index` skill: vault/session/artifact retrieval for AI agents (public-safe text; personal paths via local PATH wrapper).

- [ ] **Step 7: Repo quality gate**

Run: `bin/skillctl check`
Expected: 0 FAIL (repo AGENTS.md mandate; checks skill structure incl. `## Overview`, catalogs, frontmatter). Any FAIL = fix the reported issue in the files above; never bypass.

- [ ] **Step 8: Commit (this repo, main, no push)**

```bash
git add skills/nas-index/SKILL.md README.md AGENTS.md CHANGELOG.md docs/artifacts/features/opencode-wiki-search/
git commit -m "feat(skills): add nas-index vault-search skill" -m "New global skill teaching AI agents to query the nas-index FTS5 CLI (vault notes, session summaries, workspace artifacts). Public-safe: no personal paths - invocation via PATH wrapper or NAS_INDEX_* env vars; box-specific details stay in private repos. Installed to opencode via skillctl sync; catalogs and the feature artifact pair (spec + plan) updated in the same commit."
```
The pre-commit hook (P1-P6) is a quality gate, not an obstacle: the content above is already compliant (no em-dashes, `## Overview` present, both catalog rows). If it still rejects, fix the reported issue; NEVER bypass with `--no-verify`. Do NOT push. Leave the untracked `.claude/` dir untouched.

---

### Task 2: Private wrapper `~/.local/bin/nas-index`

**Files:**
- Create: `~/.local/bin/nas-index` (unversioned - never committed anywhere)

**Depends:** none

**Interfaces:**
- Consumes: nothing.
- Produces: `nas-index` command on PATH (used by every opencode session and by Task 3/4 verification).

- [ ] **Step 1: Check the user bin dir is on PATH**

Run: `echo "$PATH" | tr ':' '\n' | grep -x "$HOME/.local/bin"`
Expected: one line. If empty: check `echo "$PATH" | tr ':' '\n' | grep -x "$HOME/bin"`; if that matches, use `$HOME/bin/nas-index` for all remaining paths in this task; if neither, create `~/.local/bin` anyway (Ubuntu's default `~/.profile` adds it at next login) and verify via absolute path, noting the re-login caveat in your report.

- [ ] **Step 2: Write the wrapper**

Create `~/.local/bin/nas-index` (adjust path per Step 1) with exactly:

```bash
#!/usr/bin/env bash
exec python3 ~/projects/Tools/nas-index/nas_index.py "$@"
```

Then: `chmod 755 ~/.local/bin/nas-index`

- [ ] **Step 3: Verify via the wrapper**

Run:
```bash
~/.local/bin/nas-index search "homelab" --corpus notes --limit 3
~/.local/bin/nas-index recent --days 7
command -v nas-index
```
Expected: both commands exit 0 with JSON on stdout (first run may pause ~1 s while the 26.5 MB DB is copied to `/tmp/nas-index/`); `command -v` prints the wrapper path if it is on PATH in this shell.

- [ ] **Step 4: No commit**

The wrapper is unversioned by design (holds the only personal absolute path). Nothing to commit.

---

### Task 3: Install the skill via skillctl

**Files:**
- Generated: `~/.config/opencode/skills/nas-index/SKILL.md` (by `bin/skillctl`, not by hand)

**Depends:** Task 1

**Interfaces:**
- Consumes: `skills/nas-index/SKILL.md` from Task 1 (reviewer-passed).
- Produces: installed global skill visible to every new opencode session; 26 installed skills total.

- [ ] **Step 1: Sync**

Run (workdir `~/projects/Tools/skills`): `bin/skillctl sync --agent opencode`
Expected: completes without error; reports the skills mirrored.

- [ ] **Step 2: Verify the install**

Run:
```bash
diff ~/projects/Tools/skills/skills/nas-index/SKILL.md ~/.config/opencode/skills/nas-index/SKILL.md
ls ~/.config/opencode/skills/ | wc -l
```
Expected: diff silent (byte-identical); count = 26 (was 25).

- [ ] **Step 3: No commit**

`~/.config/opencode` is not a git repo; the canonical copy is already committed in Task 1.

---

### Task 4: Homelab repo agent-context docs (+ one commit)

**Files:**
- Modify: `~/projects/Hobby/Homelab/AGENTS.md` (Key Facts section)
- Modify: `~/projects/Hobby/Homelab/CHANGELOG.md` (`[Unreleased]` → Added)

**Depends:** Tasks 2, 3

**Interfaces:**
- Consumes: installed skill + wrapper from Tasks 1-3 (the bullet describes them as existing).
- Produces: homelab `main` commit (not pushed); future homelab sessions know the capability exists.

- [ ] **Step 1: Add the Key Facts bullet**

In `~/projects/Hobby/Homelab/AGENTS.md`, append this bullet to the end of the **Key Facts** bullet list (after the **Auto-updates** bullet):

```markdown
- **Wiki/vault search**: `nas-index` global opencode skill (source: `~/projects/Tools/skills`, installed via `skillctl sync --agent opencode`) queries the FTS5 index at `/mnt/nas/notes/research/.nas-index/index.db` (notes/summaries/artifacts corpora). DB refreshed on the indexing host - read-only on this box, never `index`/`doctor`. Wrapper: `~/.local/bin/nas-index`.
```

- [ ] **Step 2: Add the changelog entry**

In `~/projects/Hobby/Homelab/CHANGELOG.md`, under `[Unreleased]` → `Added`, insert in the file's existing bold-title entry format. Append after the LAST existing entry in the Added section (not newest-first) so the new line lands in its own git hunk; if it still merges with the dirty MCP hunk, use `s`/`e` in `git add -p` or the `git apply --cached` fallback from Step 3.

```markdown
- **Global opencode `nas-index` skill.** Wiki/vault + sessions/artifacts search for opencode sessions in any project (source: `skills` repo). Index DB read-only on this box; wrapper at `~/.local/bin/nas-index`.
```

- [ ] **Step 3: Commit (homelab, main, no push)**

Workdir `~/projects/Hobby/Homelab`. GitButler blocks direct commits to `main` via hooks - bypass:

```bash
git add AGENTS.md
git add -p CHANGELOG.md
git commit --no-verify -m "docs(agents): record nas-index wiki-search skill in agent context" -m "Key Facts bullet + changelog entry for the global nas-index opencode skill (canonical source: skills repo). Index DB at /mnt/nas/notes/research/.nas-index/index.db is read-only on this box; wrapper at ~/.local/bin/nas-index. Part of the opencode-wiki-search feature; spec + plan live in the skills repo."
```
IMPORTANT - dirty-file guard: `CHANGELOG.md` in this repo already carries unrelated uncommitted hunks (MCP-registration entries). Inspect `git diff CHANGELOG.md` FIRST. Then stage selectively: `git add AGENTS.md` (clean file, full add) and `git add -p CHANGELOG.md` answering `y` ONLY for the nas-index hunk (pipe answers non-interactively if needed, e.g. `printf 'n\ny\nq\n' | git add -p CHANGELOG.md` after confirming hunk order; or `git apply --cached` a hand-split patch). Verify with `git diff --cached CHANGELOG.md` that ONLY the nas-index entry is staged before committing. Do NOT push. Do not stage or revert the unrelated hunks - leave them in the worktree.

- [ ] **Step 4: Verify**

Run: `git log --oneline -2` and `git status --short AGENTS.md CHANGELOG.md`
Expected: new `docs(agents): ...` commit on top; AGENTS.md clean; CHANGELOG.md still shows ` M` containing ONLY the unrelated pre-existing MCP hunks (confirm `git diff CHANGELOG.md` has no nas-index lines).

---

## Final verification (after all tasks)

1. Fresh shell: `nas-index search "wiki" --corpus notes --limit 3` → exit 0, JSON `hits[]`.
2. `ls ~/.config/opencode/skills/nas-index/` → `SKILL.md` present.
3. Both repos: one new commit each on `main` atop the pre-task HEAD (`git log --oneline -2`), nothing pushed (`git status -sb`: skills repo ahead-by-1; homelab ahead count +1 vs its pre-existing ahead-6).
4. Censor gate re-run on the committed skill file: `git show HEAD:skills/nas-index/SKILL.md | grep -cE 'rub[e]n|/hom[e]/|192\.168\.|rvdv-la[b]'` → `0`.
5. `bin/skillctl check` (workdir skills repo) → 0 FAIL.

## What this plan deliberately does NOT do

No push to either remote (user confirms censoring + pushes manually); no PR; no changes to nas-index itself; no Outline integration; no MCP server; no index rebuild on this box.

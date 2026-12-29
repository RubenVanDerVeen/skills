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

## A zero-hit result is NOT evidence of absence (verified 2026-12-27)

`{"hits": []}` means **"this query matched nothing in this corpus"** -
nothing more. It does not mean the vault has no note on the topic. Three
things can each produce a false zero, and all three were live in the
verified case (a "is MusicBee trustworthy?" session where the topic
genuinely had no vault note, but that was established by three
independent checks, not by the empty result):

1. **Wrong corpus.** `--corpus notes` searches only the notes vault.
   Material filed under `research/dossiers/`, `research/brainstorms/`,
   or `research/notes/` may live outside it. Re-run without `--corpus`
   to search everything (vault + session summaries + workspace
   artifacts).
2. **Wrong term.** The FTS index matches tokens, and a product name
   written differently in the vault (`Music Bee`, `musicbee`, the
   vendor's full name like `Steven Mayall MusicBee`) will not match a
   camel-case query. Try the product name alone, the vendor's name
   alone, and the bare lowercase token.
3. **The vault genuinely has nothing.** This is a real and common
   outcome for a new topic - but establish it, do not assume it.

**The three-check negative-confirmation protocol.** Before telling a
user "there is nothing in your notes about X", run all three and say
which one you did:

```bash
# 1. all corpora, not just notes
nas-index search "<topic>" --limit 5
# 2. alternate spellings / vendor name
nas-index search "<lowercase token>" --corpus notes --limit 5
nas-index search "<vendor or author>" --corpus notes --limit 5
# 3. recent documents - is the index even populated?
nas-index recent --days 30
```

Check 3 matters most and is the one people skip: if `recent` returns
nothing either, the index is empty or the corpus root is not mounted,
and **your zero is a tooling artefact, not a finding about the user's
knowledge**. Never report "you have no notes on X" until `recent` has
demonstrated the index is live and populated.

Say it in the right shape too. "Nothing in the vault on MusicBee" is a
finding worth stating. "No hits" without noting that the corpus and
term were also varied reads as a failed search, and the user reasonably
asks what you actually checked.

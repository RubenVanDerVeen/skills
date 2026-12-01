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

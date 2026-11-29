# Opencode Wiki Search via nas-index - Design

**Date:** 2026-11-29
**Status:** accepted (2026-11-29, user-approved in session)
**Repos touched:** `RubenVanDerVeen/skills` (public, `~/projects/Tools/skills`) · `RubenVanDerVeen/homelab` (private, `~/projects/Hobby/Homelab`) · `~/.local/bin` (unversioned)

## Problem

Opencode sessions (in any project) cannot find information in the personal knowledge vault on the NAS. Hermes already solves this with the `nas-index` CLI (SQLite/FTS5 over `/mnt/nas/notes` + agent session summaries + workspace artifacts). Opencode has no wiring for it.

## Goal

Every opencode session can answer "what do I know about X" questions by querying the vault index through a global skill - Hermes-parity, zero new tool code.

## Verified facts (2026-11-29)

- **nas-index**: single-file Python 3 stdlib CLI. Local copy `~/projects/Tools/nas-index/nas_index.py` (source of truth is a Windows git repo; local copy is unversioned and possibly drifting). Subcommands: `search [--corpus C]... [--limit N]`, `route <intent>`, `recent [--days N]`, `index`, `doctor`. Contract: compact JSON on stdout, errors on stderr, exit 1 = failure, 2 = usage. Env overrides: `NAS_INDEX_ARTIFACTS_ROOT`, `NAS_INDEX_RESEARCH_ROOT`, `NAS_INDEX_NOTES_ROOT`, `NAS_INDEX_DB`.
- **Query path works from this box**: queries copy the 26.5 MB DB from NFS to `/tmp/nas-index/cache-*.db` and open it read-only/immutable. Verified end-to-end: `search "homelab" --corpus notes --limit 3` → exit 0, 0.25 s, hits in `wiki/entities/`.
- **Index content**: 910 notes docs (wiki/research/journal), 266 session summaries, 9 artifacts. DB at `/mnt/nas/notes/research/.nas-index/index.db`, mtime today - refreshed by a process on another host.
- **This box is read-only for the index**: `/mnt/nas/notes` is NFS-mounted; `/mnt/nas/workspace` is NOT mounted → `index`/`doctor` fail here. The repo's `bin/nas-index` wrapper is also dead here (points at unmounted `/mnt/nas/<user>-projects`).
- **Skills repo** `~/projects/Tools/skills` (public on GitHub as `RubenVanDerVeen/skills`): skills live at `skills/<name>/SKILL.md` with exactly `name` + `description` YAML frontmatter (trigger-rich description text). Deployment = `bin/skillctl sync --agent opencode`, which **copies** (not symlinks) to `~/.config/opencode/skills/`. Currently 24 repo skills installed + 1 external (graphify).

## Decisions

| Decision | Choice | Why |
|---|---|---|
| Mechanism | Global opencode **skill** invoking the CLI | Hermes parity; zero new code; user-selected over MCP wrapper and homelab-MCP extension |
| Scope | Vault wiki via nas-index only | nas-index does not index Outline (team wiki); that would be a separate future feature |
| Index handling | Read-only on this box | Rebuild impossible here (`/mnt/nas/workspace` unmounted); refresh stays on the indexing host |
| Skill placement | Public skills repo, **public-safe generic text** | User wants it in `Tools/skills`; repo is public, so personal paths must not appear |
| Personal paths | Private wrapper `~/.local/bin/nas-index` | Single 2-line unversioned script holds the one absolute path; skill stays generic |
| Private specifics | Homelab repo `AGENTS.md` Key Facts bullet | Private repo is the right home for DB path + read-only-here rule; mirrors homelab/homelab-public two-tier pattern |
| MCP | Rejected | New server + venv + registration for no agent-facing benefit over a skill |
| Repo-canonical via symlink | Rejected | `skillctl sync` copies; the repo already is the canonical source for all skills |
| Artifact location | Spec + plan canonical in the skills repo | User instruction (2026-11-29); homelab repo carries only its own doc updates |

## Security assessment (public repo)

- **No secrets**: nas-index holds no credentials; skill text needs no IPs, domains, or tokens.
- **Censoring rules applied** (per homelab `.agents/censoring.md` public-repo conventions): no username-bearing home paths (wrapper-on-PATH + env vars eliminate them), no IPs, no `rvdv-la[b].nl`. Verification gate: grep the new SKILL.md for `rub[e]n|/hom[e]/|192\.168\.|rvdv-la[b]` → **zero hits** before commit.
- **Accepted disclosures (low)**: existence and corpus structure of a personal NAS knowledge vault, generic mount naming. Recon metadata only - nothing actionable without LAN access or code execution on the user's box.
- **Real vector - indirect prompt injection**: the skill teaches agents to ingest vault content as retrieved context. Publication advertises (does not create) this vector; the vault ingests only user-controlled sources (Nextcloud on the user's NAS). Unchanged by this decision.
- **Push gate**: no push to the public repo until the user confirms censoring (existing repo rule).

## Components

### 1. `skills/nas-index/SKILL.md` (skills repo, public-safe)

Frontmatter: `name: nas-index`, description with triggers (wiki, vault, personal knowledge base, "what do I know about X", research notes, prior sessions/artifacts, nas-index; explicitly not for team-wiki/web-wiki lookups).

Body (all path-agnostic):
- **Invocation**: `nas-index <subcommand> [options]` (wrapper on PATH) - or `python3 "$NAS_INDEX_HOME/nas_index.py"` / env-var overrides `NAS_INDEX_NOTES_ROOT`/`NAS_INDEX_DB` etc. for non-standard layouts.
- **Subcommands**: `search "<query>"` with `--corpus notes` (vault only - recommended default for wiki questions), `--corpus` omitted = all corpora (adds session summaries + workspace artifacts - the cross-project background corpus), `--limit N`; `recent --days N`; `route <intent>`. `index`/`doctor` are maintenance - never run unless the user explicitly asks and all corpora roots are mounted.
- **Output contract**: compact JSON on stdout; `hits[]` with `corpus, path, title, date, score, snippet, backlinks, tags`; errors → stderr; exit 1 failure / 2 usage.
- **Guidance**: snippets in the JSON are authoritative - hit paths may not exist on the local machine depending on mount layout, so read the snippet (and open the path only if it resolves). Ranking = bm25 + backlink boost, so well-connected notes float up. First query copies the index DB to a local cache (can take a moment); if the index host is unreachable, a stale cache is used with a stderr warning.
- **Hook compliance**: the SKILL.md body opens with a `## Overview` heading and contains no em-dashes (skills-repo pre-commit P1/P5); content is verified hook-clean before commit.

### 2. `~/.local/bin/nas-index` (private, unversioned)

```bash
#!/usr/bin/env bash
exec python3 ~/projects/Tools/nas-index/nas_index.py "$@"
```

`chmod 755`. Create only if `~/.local/bin` is on PATH (verify; otherwise use the first PATH-listed user bin dir, e.g. `~/bin`). Holds the only personal absolute path in the whole design.

### 3. Deployment

`bin/skillctl sync --agent opencode` from the skills repo → installs `~/.config/opencode/skills/nas-index/SKILL.md` (copy). Skill becomes visible to every future opencode session in every project.

### 4. Homelab repo docs (private)

- `AGENTS.md` Key Facts bullet: wiki/vault search = global `nas-index` opencode skill; index DB at `/mnt/nas/notes/research/.nas-index/index.db` (refreshed on the indexing host); read-only on this box (no `index`/`doctor`); skill source in the skills repo; wrapper at `~/.local/bin/nas-index`.
- `CHANGELOG.md` `[Unreleased]` → Added entry.
- No other homelab catalog lists opencode skills, so no further catalog edits.

### 5. Skills repo catalogs

Per this repo's own conventions and pre-commit hook: a new skill lands with a row in BOTH `README.md` (`## Skills`) and `AGENTS.md` (`## Current skills`), plus this repo's `CHANGELOG.md` `[Unreleased]` Added entry - all in the same commit as the skill. `external-skills.md` lists external tools only and is NOT touched.

## Error handling

- **NAS unreachable**: existing tool behavior - stale local cache + stderr warning; skill documents it so the agent reports staleness rather than failing.
- **`index`/`doctor` misuse**: forbidden in skill text (maintenance-only, mount-dependent); homelab AGENTS.md records that rebuild is unsupported on this box.
- **Wrapper missing** (other machines): skill documents the env-var/`NAS_INDEX_HOME` alternative path.
- **Local copy drift**: nas-index local copy is unversioned vs Windows source of truth - out of scope.

## Verification

1. `nas-index search "homelab" --corpus notes --limit 3` (via PATH, fresh shell) → exit 0, JSON with `hits[]`.
2. `nas-index recent --days 7` → exit 0.
3. `bin/skillctl sync --agent opencode` → `~/.config/opencode/skills/nas-index/SKILL.md` exists and is byte-identical to the repo copy.
4. Censoring gate: `grep -nE 'rub[e]n|/hom[e]/|192\.168\.|rvdv-la[b]' skills/nas-index/SKILL.md` → zero hits.
5. Frontmatter = exactly `name` + `description` (matches existing skills, e.g. `ponytail`).
6. `bin/skillctl check` → 0 FAIL (repo AGENTS.md mandate).

## Commit plan

- **skills repo**: one Conventional Commit (`feat(skills): add nas-index vault-search skill`) including the skill, catalog updates, and this artifact pair; **no push** - user confirms censoring first.
- **homelab repo**: direct to `main`, plain git, `--no-verify` (GitButler hook bypass), no branch/PR/push - per repo convention and the hermes-profile choice record. User explicitly approved these commits in the 2026-11-29 session.

## Out of scope

Outline (team wiki) integration; MCP server; index rebuild on this box; mounting `/mnt/nas/workspace`; any change to nas-index itself; syncing the nas-index local copy with its Windows source of truth.

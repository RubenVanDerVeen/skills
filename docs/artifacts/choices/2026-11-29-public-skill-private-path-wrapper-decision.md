# Public skills stay path-agnostic; personal absolute paths live in private unversioned wrappers

- Date: 2026-11-29
- Status: active
- Source: `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-report.md` (spec: `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-design.md`)

## Choice
A skill shipped from this public repo contains no personal absolute paths, no usernames, no IPs, no domains. Machine-specific invocation detail lives in a private, unversioned wrapper on the user PATH (here `~/.local/bin/nas-index`, 2 lines, mode 755) that holds the one absolute path; the skill text documents the generic alternative (`python3 "$NAS_INDEX_HOME/nas_index.py"`, `NAS_INDEX_NOTES_ROOT`, `NAS_INDEX_DB` and sibling env vars) for non-standard layouts. The censor gate greps the committed skill file for personal-path, username, IP, and domain patterns before the commit is push-eligible.

## Alternatives rejected
- Hard-code the personal path in the skill text: leaks a username-bearing path into a public repo.
- Point the skill at a repo-canonical copy via a symlink: `skillctl sync` copies (never symlinks), and the repo is already the canonical source for every skill.
- Commit the wrapper into a private repo: gives version control to a 2-line file that must differ per machine anyway.

## Revisit when
A future skill needs per-machine configuration too rich for a PATH wrapper plus env vars (multi-file config, secrets), or the repo ever stops being public.

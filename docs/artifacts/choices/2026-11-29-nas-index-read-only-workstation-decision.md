# nas-index is used read-only on the workstation; `index` and `doctor` never run there

- Date: 2026-11-29
- Status: active
- Source: `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-report.md` (spec: `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-design.md`)

## Choice
Workstation usage of `nas-index` is limited to the read-only subcommands: `search`, `recent`, `route`. The `index` and `doctor` subcommands are maintenance owned by the host that refreshes the DB; on this box one corpus root is not mounted, so a rebuild run there would fail and the DB refresh authority stays with the indexing host. The skill text forbids running them unless the user explicitly asks and every corpus root is mounted, and the homelab `AGENTS.md` records the same rule.

## Alternatives rejected
- Run `doctor` or `index` from the workstation when results look stale: rebuild fails (unmounted corpus root) and refresh authority belongs to the indexing host; staleness is already handled by the tool's stale-cache fallback with a stderr warning.
- Mount the missing corpus root on this box: an infrastructure change out of scope, and refresh ownership would not move with it.

## Revisit when
The workstation mounts every corpus root and takes ownership of the refresh, or nas-index gains a rebuild path that is safe from a partially mounted host.

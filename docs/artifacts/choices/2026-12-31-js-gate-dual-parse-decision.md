# JavaScript gate stays dual-parse and dependency-free

- Date: 2026-12-31
- Status: active
- Source: `docs/artifacts/features/event-based-compaction/2026-12-30-event-based-compaction-report.md` (structure-review phase, commits `85f3e04` and `f61edf0`)

## Choice

The repo's JavaScript quality gate stays dependency-free. The pre-commit P8 check is the only JavaScript gate: no formatter, no linter, no `package.json`, no `node_modules`. P8 runs both a CommonJS parse (`node --input-type=commonjs --check` reading the staged file on stdin) and an ESM parse (`node --input-type=module --check`, also on stdin) unconditionally and rejects a staged file only when both fail, so neither parse relies on node module detection. This extends the 2026-10-21 node-check-over-eslint decision without superseding it: same gate, same no-tooling boundary, one closed hole (`node --check` on a `.js` file with no `package.json` scope exits 0 for broken ESM syntax, and both plugin `index.js` files are ESM `.js`). The `STANDARDS.md` Stack section states the gate and cites the 2026-10-21 decision. Surfaced by the post-plan structure-review phase of the event-based-compaction run: its code-standardizer findings (wire Prettier, wire ESLint) were declined against this boundary and dispositioned through this record, not silently skipped.

## Alternatives rejected

- Adding Prettier and ESLint wiring: contradicts the active 2026-10-21 node-check-over-eslint decision and the AGENTS.md and STANDARDS.md "no other tooling" rule; a dependency tree for a small JS surface.
- Rejecting a staged file when either parse fails: valid CommonJS-only syntax would be rejected, because a valid CommonJS file fails the ESM parse.
- Keeping node module detection (`node --check` on the file path): hides ESM syntax errors; this is the hole the dual parse closed.
- Adding a `package.json` with a test runner: introduces a runtime and lockfile the markdown-first repo rule avoids.

## Revisit when

The JavaScript surface grows into multiple importing modules or ships to other machines, or a dependency-free formatter or linter becomes available.

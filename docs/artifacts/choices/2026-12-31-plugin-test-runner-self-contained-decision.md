# Plugin test suites stay per-folder and self-contained

- Date: 2026-12-31
- Status: active
- Source: `docs/artifacts/features/attribution/2026-12-31-auto-attribution-report.md` (structure-review phase, code-standardizer quick-fix 2 declined; commit `d3e1544` for quick-fix 1)

## Choice

Every opencode plugin folder in this repo hand-rolls its own test runner inside the folder: `plugins/<name>/test.mjs` (and `test-hook.mjs` where a hook is covered) with a local `check`/pass-fail loop, node stdlib only, hermetic (no opencode, no network, no production state). No shared test-runner module across plugin folders and no switch to `node:test`. Reason: `bin/skillctl sync` mirrors `plugins/*/` wholesale, so a runner living outside a plugin folder would not be installed alongside the plugin; repo precedent is self-contained runners (`plugins/caveman/test.mjs`, `plugins/session-compact/test.mjs`); plans prescribe the test files and the verification commands (`node plugins/<name>/test.mjs`) verbatim; and two short runners in one folder are cheaper than a shared module (ponytail/YAGNI). The structure-review quick-fix that was applied, `d3e1544` (UPPER_SNAKE module constants in `plugins/attribution/test-hook.mjs`, rename-only), is the standing code-standardization constant-naming rule applied inside this boundary, not a move toward shared tooling. Findings that ask for shared test infrastructure are dispositioned through this record, not silently skipped.

## Alternatives rejected

- Extracting a shared test-runner module: would not be installed by `bin/skillctl sync` (it mirrors `plugins/*/` wholesale), breaking the self-contained folder rule the sync depends on.
- Switching to `node:test`: stdlib, but changes the plan-prescribed verification commands (`node plugins/<name>/test.mjs` output shape) and buys nothing over the hand-rolled loop at this size.
- A `package.json` test runner: introduces a runtime and lockfile the markdown-first repo rule avoids (2026-10-21-node-check-over-eslint boundary).

## Revisit when

A plugin test needs shared fixtures or helpers whose duplication cost exceeds the runner's size, or `bin/skillctl` grows per-file sync so out-of-folder support files could be installed alongside a plugin.

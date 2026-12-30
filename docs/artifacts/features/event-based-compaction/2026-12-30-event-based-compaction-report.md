# Event-based compaction: Execution Report

Date: 2026-12-30 (report update: 2026-12-31, folding in the post-plan structure-review phase; original close-out was commit `399b394`)
Plan: `docs/artifacts/features/event-based-compaction/2026-12-30-event-based-compaction-plan.md`
Spec: `docs/artifacts/features/event-based-compaction/2026-12-30-event-based-compaction-design.md`
Branch: `feat/event-based-compaction` (base `de75dbb`, the `main` tip; 7 commits ahead of `main` before this report-update commit: bootstrap, task loop, Task 4 close-out, and the two structure-review-phase commits `85f3e04` and `f61edf0`).

## Summary

The planner can now compact its own session at chosen boundaries instead of waiting for the size threshold to fire mid-exploration. One new minimal opencode v2 plugin, `plugins/session-compact/` (52-line `index.js`, bare default export, node stdlib only, fail-soft at every level, auto-discovered via `bin/skillctl sync`, no config entry so it never double-loads), registers exactly one model-callable tool, `compact_session`, which queues a steer-delivery compaction of the current session: it runs before the next model call, so post-plan planner turns run on summary plus tail instead of re-billing the full 150k-plus context. Four word-identical clause pairs landed in `commands/full-cycle.md` and `agents/planner.md` (2026-12-01-orchestrator-single-reply-discipline-decision precedent): distill every explore report into the spec draft on disk as it returns, call `compact_session` before the orchestrator dispatch, re-read state files and continue after any mid-run size-threshold compaction (never restart exploration), and call `compact_session` again before the shipper dispatch when the execution report exists on disk. The global compaction config is untouched; the 850000-token buffer stays absolute (2026-12-01-compaction-buffer-absolute-decision). The observed `SessionCompactInput` shape is the short form `{ sessionID }`; the documented fallback shape was not needed. One deviation from the frozen plan landed as commit `2bd03a5`: tool replies return as opencode v2 content objects (`{ content: "<text>" }`), not bare strings, because the v2.2.2 tool runner throws TypeError on a bare string; the three reply texts are byte-identical to the plan's. The live probe succeeded end to end. A post-plan structure-review phase (2026-12-31) then ran both standardizer audits after the plan's task loop: doc-standardizer PASS; code-standardizer raised two quick-fix findings (formatter not wired, linter unwired), not applied as proposed because the active 2026-10-21-node-check-over-eslint decision and the AGENTS.md no-tooling rule forbid that tooling. The phase instead hardened the repo's own gate: the pre-commit P8 stanza now runs a CommonJS parse and an ESM parse unconditionally and rejects a staged file only when both fail, closing a real hole where a broken ESM `.js` file passed ungated (`85f3e04`, `f61edf0`). No version bump, no tag: the repo is unversioned (2026-12-01-skills-repo-unversioned-decision).

## Branch and commits

| Repo | Hash | Task | Subject | Stats |
|---|---|---|---|---|
| skills | `88b6b34` | bootstrap | docs(event-based-compaction): spec and plan for boundary session compaction | 2 files, +500 |
| skills | `83ba11b` | 1 | feat(plugins): session-compact plugin with compact_session tool | 2 files, +107 |
| skills | `06fafde` | 2 | feat(planner): compact boundary rules in planner and full-cycle | 2 files, +4/-4 |
| skills | `2bd03a5` | 1 (deviation fix) | fix(plugins): return compact_session results as v2 content objects | 2 files, +20/-6 |
| skills | `399b394` | 4 | docs(event-based-compaction): execution report, choices entry, catalog rows | 9 files, +186/-6 |
| skills | `85f3e04` | structure review | chore(githooks): name both plugins in the P8 syntax-gate comment | 2 files, +4/-3 |
| skills | `f61edf0` | structure review | chore(hooks): reject staged JS only when both parses fail | 2 files, +16/-6 |
| skills | (this pass) | 4 (report update) | docs(event-based-compaction): fold structure-review phase into report | this report update, 1 decision record, 1 index row |

Trailer hygiene: every commit carries the `STANDARDS.md` trailer pair. `88b6b34`: `Co-Authored-By: minimax/MiniMax-M3.1-Flash`, `Agent-Role: orchestrator`. `83ba11b`, `06fafde`, `2bd03a5`, `85f3e04`, `f61edf0`: `Co-Authored-By: minimax/MiniMax-M3.1-Flash`, `Agent-Role: executor`. `399b394` (Task 4 close-out) and this report update: `Co-Authored-By: zai/GLM-5.3`, `Agent-Role: documenter`.

Task 3 produced no commit, by design: it changes only files outside every git repo (the sync targets under `~/.config/opencode/`), reviewed by verification output. The structure-review phase added `85f3e04` and `f61edf0` after the plan's task loop and after the Task 4 close-out (`399b394`); they are not plan tasks (the frozen plan has four) and are recorded in the Structure-review phase section. Nothing is pushed; the branch sits local, ahead of `main` (base `de75dbb`). The shipper tail (PR, merge question, tag, release) belongs to the planner afterward per the run brief: no PR and no release are part of this run.

## Files changed

Branch diff `de75dbb..f61edf0` (before this report update): 16 files, +829/-17. The task-loop portion `de75dbb..2bd03a5` was 6 files, +625/-4 at the original close-out; `399b394` added 9 files, +186/-6; the structure-review phase added the rest (below).

Bootstrap `88b6b34` (2 files, +500): the frozen spec (+111) and plan (+389).

Task 1 commit `83ba11b` (2 files, +107), plus the deviation fix `2bd03a5` (2 files, +20/-6) netting to the branch state:

- `plugins/session-compact/index.js` (52 lines): default export `{ id: "session-compact", async setup(ctx) }`; registers one tool named `compact_session` through `ctx.tool.transform` with an empty-object input schema; execute reads `context.sessionID`, calls `await session.compact({ sessionID })`, and returns v2 content-object replies (queued text, skip text when the sessionID is missing, fail-soft error text on rejection); setup is a no-op on an empty or malformed context.
- `plugins/session-compact/test.mjs` (69 lines): hermetic node-stdlib smoke test (fake plugin context, captured tool, no opencode, no network, no filesystem) asserting the v2 result shape through an `isContent` helper.

Task 2 commit `06fafde` (2 files, +4/-4): the four word-identical clause pairs, one line each in `commands/full-cycle.md` (steps 3 and 7) and `agents/planner.md` (steps 4 and 8), backtick styling per each file's local convention.

Out-of-repo changes (no commits, by design): `bin/skillctl sync` mirrored `plugins/session-compact/index.js`, `agents/planner.md`, and `commands/full-cycle.md` to `~/.config/opencode/plugins/session-compact/index.js`, `~/.config/opencode/agents/planner.md`, and `~/.config/opencode/command/full-cycle.md`; all three diffs empty (byte-identical).

Structure-review phase files (after the task loop and the Task 4 close-out): `85f3e04` touched `.githooks/pre-commit` (P8 comment now names both plugin `index.js` files) and `STANDARDS.md` (one clause on line 28: JavaScript is gated by `node --check` in the pre-commit hook, citing the 2026-10-21 decision); `f61edf0` touched `.githooks/pre-commit` (the P8 dual-parse fix, +15/-6 in that file) and `CHANGELOG.md` (one bullet in the existing `### Fixed` section under `[Unreleased]`). See Structure-review phase.

This report update: the report file itself, one new choices record, one index row. No source, hook, or catalog files change in this pass.

## Standardization review

During the plan's task loop no doc-standardizer or code-standardizer dispatch ran: the frozen plan defines no structure-review task, and its verification battery was the per-task command checks (Tasks 1 and 2), the sync plus live verification (Task 3), and the Task 4 close-out. The post-plan structure-review phase (2026-12-31) then ran both audits after the task loop; its findings, disposition, commits, and verification are recorded in the Structure-review phase section below, folded into this report by this update pass. The standing structural gates held throughout: `bin/skillctl check` passes with 0 fail and the same 4 pre-existing C7 warnings on `commands/` (see Verifier output), the em-dash ban (C1) holds across every file this branch touched, and the plan's self-review notes confirm every spec section maps to a task.

**Recorded observations (none blocking):**

1. **Deviation, commit `2bd03a5` (recorded here, spec and plan not edited, per 2026-10-21-frozen-spec-not-amended-decision).** The plan's Task 1 Step 3 content had `execute` return bare strings. The opencode v2.2.2 tool runner evaluates `output` in the value a plugin tool's `execute` returns, and a bare string result throws `TypeError: s is not an Object`: the compaction side effect ran, but the tool's reply to the model was lost. Fix: every return yields `{ content: "<text>" }`, the shape the v2 runner normalizes to `[{type:"text",text:...}]`. The three reply texts are byte-identical to the plan text and the compact call stays `await session.compact({ sessionID })`; the smoke test now asserts the object shape.
2. **The 4 C7 warnings from `bin/skillctl check`** (commands not referenced by any SKILL.md) pre-date this branch and are unrelated to it; left as-is, not this branch's to fix.
3. **`STANDARDS.md` layout tree line 150**: the plan scoped its STANDARDS.md edit to the Stack sentence (line 28). The file's own layout tree carried the same caveman-only plugins parenthetical, which the second plugin would have left inaccurate; the parenthetical was updated in the same file during this close-out (see Documentation updates).

## Structure-review phase (2026-12-31)

The plan's task loop ended with Task 4 (`399b394`). The pipeline's post-plan structure-review phase (doc-standardizer plus code-standardizer audits, then a quick-fix pass and a review) then ran, adding two commits after the task loop. This section folds that phase into the report; the earlier sections describe the task loop as originally reported and stay accurate for it.

**Audits.** doc-standardizer: PASS (paths kebab-case, artifacts layout, catalog rows complete, the changelog entry, Conventional Commits hygiene with attribution trailers, versioning correctly skipped for an unversioned repo, worktree clean). code-standardizer: two quick-fix findings, "formatter not wired" (no prettier, no `.prettierrc.json`) and "linter unwired" (no eslint config).

**Disposition: both findings NOT applied as proposed, recorded as a decision instead of a silent skip.** The repo carries an active decision, `2026-10-21-node-check-over-eslint-decision.md`, that explicitly rejects ESLint, Prettier, `package.json`, and `node_modules`, and both `AGENTS.md` and `STANDARDS.md` declare "no other tooling". Wiring a formatter or linter would break that decision and the repo's content boundary. The presence the two findings ask for is satisfied by the repo's own gate instead: the pre-commit P8 JavaScript syntax check. The durable record is `docs/artifacts/choices/2026-12-31-js-gate-dual-parse-decision.md` (see Choices).

**Commits.**

- `85f3e04` `chore(githooks): name both plugins in the P8 syntax-gate comment` (2 files, +4/-3): the `.githooks/pre-commit` P8 comment now names both plugins (`plugins/caveman/index.js` and `plugins/session-compact/index.js`); `STANDARDS.md` line 28 gained exactly one clause stating that JavaScript is gated by `node --check` in the pre-commit hook per the 2026-10-21 decision. No tooling added.
- `f61edf0` `chore(hooks): reject staged JS only when both parses fail` (2 files, +16/-6): the fix for a real gate defect surfaced while verifying `85f3e04` (below). `CHANGELOG.md` gained one bullet in the existing `### Fixed` section under `[Unreleased]`; this report update adds no second bullet.

**The defect.** While verifying the gate behind `85f3e04`, the P8 stanza proved to short-circuit its two node parses with `&&`, so the `node --check` result alone decided the outcome; and `node --check` on a `.js` file in a directory with no `package.json` scope returns exit 0 for broken ESM syntax (node module detection does not surface the error). Both plugin `index.js` files are ESM `.js`, so a syntax break in them passed the gate ungated. Independently reproduced before the fix. The fix (`f61edf0`): both parses now run unconditionally, and a staged file is rejected only when the CommonJS parse AND the ESM parse both fail. The CommonJS parse reads the file on stdin with `--input-type=commonjs`, the ESM parse with `--input-type=module`, so neither relies on node module detection. POSIX sh, dependency-free; the reject message, the captured output, and the skip-when-node-is-absent behaviour are unchanged.

**Verification.** Reviewer verdict PASS on `85f3e04` and `f61edf0`, with a behaviour matrix exercised in a scratch git repo: broken ESM `.js` rejected, broken `.mjs` rejected, broken CJS `.js` rejected, valid ESM `.js` accepted, valid `.mjs` accepted, valid CJS `.js` accepted, both real plugin `index.js` files accepted, and node absent from PATH skips P8 and exits 0. Also confirmed that no valid file starts failing and no broken file starts passing, on node v22.23.2 and on a second node (v18.19.1), and that the stdin parses ignore `package.json` scope. `bin/skillctl check` after the phase: 0 fail, the same 4 pre-existing C7 warnings (not this run's). Worktree clean at `f61edf0` before this report update.

## Documentation updates

- `AGENTS.md`: Stack bullet now reads "two minimal opencode plugins" naming `plugins/caveman/index.js` (caveman mode injector) and `plugins/session-compact/index.js` (event-based session compaction tool); the file-layout tree's `plugins/` line carries the same parenthetical. Verbatim per plan Task 4 Step 1.
- `README.md`: the `## Layout` tree's `plugins/` parenthetical now reads "caveman mode injector, session-compact compaction tool" (parenthetical only; the wider arrow column untouched). Verbatim per plan Step 2.
- `STANDARDS.md`: the Stack sentence (line 28) now names both plugins per plan Step 3's adaptation note ("keep the claim accurate: two minimal plugins, node stdlib only"): "and two minimal opencode plugins, node stdlib only, no dependencies: `plugins/caveman/` (mode injector) and `plugins/session-compact/` (event-based session compaction tool)". The sibling layout-tree `plugins/` line (line 150, same file) got the matching parenthetical so the file's own tree stays truthful; recorded as observation 3 above.
- `opencode-install.md`: one sentence appended after the caveman auto-discovery paragraph: the `session-compact` plugin follows the same auto-discovery (`bin/skillctl sync` drops it at `~/.config/opencode/plugins/session-compact/index.js`, no config entry either). Verbatim per plan Step 4.
- `agents/README.md`: the token-guardrails paragraph (line 26) gained the dated event-based compaction note (plugin, tool, phase boundaries, disk files carrying state), same style as the existing 2026-12-01 guardrail notes. Verbatim per plan Step 5.
- `CHANGELOG.md`: one `### Added` bullet at the top of `## [Unreleased]` describing the plugin, the tool, the smoke test, and the planner boundary rules, linking the spec. Verbatim per plan Step 6.
- **No skill-table rows owed, by design.** The branch adds a plugin, not a skill or an agent, so the `README.md` `## Skills` table, the `AGENTS.md` `## Current skills` table, `external-skills.md`, and every `## Commands` section need no row (the plugin's catalog surfaces are the Stack bullet, the layout trees, the install doc, and `agents/README.md`, all updated above).
- **README freshness check (re-read `README.md` against the branch diff): accurate after the plan-mandated tree edit.** The only stale surface was the Layout `plugins/` parenthetical (fixed by plan Step 2). Lines 3 and 5 already speak of plugins in plural. The Skills and Agents tables need no row (no new skill, no new agent). The quick-install command `bin/skillctl sync --agent opencode` was traced against `bin/skillctl` and the flag exists as documented. The `agents/` roster paragraph correctly defers to `agents/README.md`, which this branch updated. No other path, command, or description went stale.
- **Structure-review phase doc updates (`85f3e04`, `f61edf0`):** `STANDARDS.md` line 28 gained the one JavaScript-gate clause (citing the 2026-10-21 decision; no other sentence changed) and `.githooks/pre-commit` gained the both-plugins comment and the dual-parse fix; `CHANGELOG.md` gained the one `### Fixed` bullet under `[Unreleased]`. No catalog rows owed by the phase: no new skill, agent, command, or plugin (the plugin's catalog surfaces were already updated by Task 4).
- **This report update adds no changelog line:** the P8 fix already has its `### Fixed` bullet from `f61edf0`; a second bullet would duplicate it. The report extension and the new choices record are close-out documentation, recorded here and in `docs/artifacts/choices/` instead.
- **README freshness re-check for the phase diff:** the phase touched only `.githooks/pre-commit`, `STANDARDS.md`, and `CHANGELOG.md`; `README.md` references none of the hook internals (its `plugins/` line was already accurate from Task 4), so the README stays truthful with no edit.

## Verifier output

All Task 3 evidence observed this run; nothing re-derived from memory.

```
bin/skillctl sync --check            -> sync: 0 missing, 0 stale, 25 extra
                                        (the extras are the pre-existing external graphify skill
                                        copies in ~/.config/opencode/skills/, not this repo's sync
                                        surface; pre-dating, out of scope)
bin/skillctl sync                    -> completed earlier this run, exit 0
diff plugins/session-compact/index.js   ~/.config/opencode/plugins/session-compact/index.js -> empty
diff agents/planner.md                  ~/.config/opencode/agents/planner.md               -> empty
diff commands/full-cycle.md             ~/.config/opencode/command/full-cycle.md           -> empty
opencode plugin list                -> session-compact, local, from
                                       ~/.config/opencode/plugins/session-compact, no load failure
opencode debug agents               -> planner listed, model zai-coding-plan/glm-5.3 (variant
                                       high), no parse errors; the synced system prompt contains
                                       the new clauses (compact_session x2, distill clause,
                                       summary-plus-tail clause, execution-report clause)
node --check plugins/session-compact/index.js -> exit 0, no output
node plugins/session-compact/test.mjs        -> 7/7 PASS, exit 0:
                                       registered, compact-called, queued-reply,
                                       skip-no-sessionid, second-registration, fail-soft,
                                       empty-ctx
```

Live probe (Task 3 Step 5): `opencode run --agent build "Call the compact_session tool once, then reply with its exact return text."` returned exactly:

```
Compaction queued: it runs before the next model call. Re-read state files from disk before continuing.
```

The probe compacts a throwaway session, which is harmless. The planner's own successful `compact_session` call in the earlier run also served as a live probe. Observed `SessionCompactInput` shape: the short form `{ sessionID }`; the documented fallback `{ sessionID, id: null, delivery: "steer" }` was not needed.

Close-out repo check: `bin/skillctl check` passes, 0 fail, 4 warn (the pre-existing C7 set on `commands/finish.md`, `commands/full-cycle.md`, `commands/goal.md`, `commands/iterate-skill.md`; they pre-date this branch, no new warnings).

Hygiene on `83ba11b`, `06fafde`, `2bd03a5`: Conventional Commits subjects, the trailer pair as recorded above, pathspec commits of exactly each task's file set, pre-commit hooks ran (not bypassed), no em-dashes in the committed files.

Structure-review phase evidence (2026-12-31): reviewer verdict PASS on `85f3e04` and `f61edf0`. Behaviour matrix run in a scratch git repo: broken ESM `.js` rejected, broken `.mjs` rejected, broken CJS `.js` rejected, valid ESM `.js` accepted, valid `.mjs` accepted, valid CJS `.js` accepted, both real plugin `index.js` files accepted, node absent from PATH skips P8 and exits 0; no valid file starts failing and no broken file starts passing; verified on node v22.23.2 and node v18.19.1; stdin parses confirmed to ignore `package.json` scope. The ESM hole was independently reproduced before the fix (broken ESM `.js` accepted by the old `&&` short-circuit). `bin/skillctl check` after the phase and after this report update: 0 fail, 4 warn (the same pre-existing C7 set, unchanged). Worktree clean at `f61edf0` and after this report-update commit.

## Skills loaded

- `brainstorming`, `writing-plans`: the spec's approach forks and the four-task plan (planner phase, before this branch; the frozen pair committed in `88b6b34`).
- `verification-before-completion`: the per-task verification batteries and the Task 3 evidence quoted above.
- `ponytail`: the shipped feature is the lazy play (one 52-line stdlib plugin, no dependency, no config entry, four prose clauses); see deferrals.
- project-standardization artifacts convention (`references/artifacts.md`): report and choices placement, candidate ledger, decision-record template, applied at this close-out.
- `project-standardization` (doc-standardizer audit) and `code-standardization` (code-standardizer audit): the post-plan structure-review phase; findings, disposition, and verification in the Structure-review phase section.
- `pr-description`, `release-description`: not loaded; no PR and no release in this run (nothing pushed, no bump, no tag; the shipper tail belongs to the planner afterward).

## ponytail: deferrals

- Nothing in the feature was deferred. The shipped mechanism is minimal: one plugin folder, one tool, one registration path, four prose clauses, one sync run. No config entry, no `Plugin.define` dependency, no per-agent tool gating, no hook machinery, no new commands or skills.
- The structure-review phase took the same lazy play: the two wiring findings were declined against the standing no-tooling decision, and the real fix reused the existing gate (stdin parses inside the P8 stanza, zero new dependencies, zero new files).
- Spec out-of-scope items deferred by design, not by this run: global compaction config changes (untouched per 2026-12-01-compaction-buffer-absolute-decision); per-agent compaction config (does not exist in opencode v2); orchestrator and executor definition changes (their plan-file, todo, and per-task-commit state already carries them through their own compactions); the quick path (no orchestrator dispatch there, so no compact step belongs there); hook-based automatic compaction (rejected as implicit).

## Unverified items

- **The boundary compact firing inside a real `/full-cycle` run is not yet exercised.** The tool is verified end to end at the API level (live probe, queued reply observed), but no real planner run has called `compact_session` at the orchestrator dispatch boundary yet. The next real `/full-cycle` run should confirm the boundary compact fires; recorded as the follow-up observation item.
- **The zai 15% fallback note from the 2026-12-01 compaction buffer decision stays an observation item**: the absolute buffer being ignored for smaller zai windows (default 15% kept) is assumed from the docs wording, never observed.
- **Machines that sync later need an opencode restart**: plugins load at startup. This machine already lists `session-compact` with no load failure, so it is live here.
- Post-plan token savings (post-plan turns on summary plus tail instead of full context) are a projection from the spec's mechanics note, not a measurement; re-measurement is deliberately not part of this plan.
- The P8 dual parse was verified on node v22.23.2 and node v18.19.1 only; a future node major that changes `--input-type` or stdin-parse semantics would need the behaviour matrix re-run. The hook's P8 comment carries the do-not-short-circuit warning for whoever edits it next.

## Dispatch Log

- Bootstrap: the orchestrator committed the frozen spec and plan (`88b6b34`).
- Task 1 (session-compact plugin) and Task 2 (planner boundary rules): dispatched in parallel (disjoint file sets: `plugins/**` vs `commands/` + `agents/planner.md`); executors landed `83ba11b` and `06fafde`.
- Deviation fix: an executor landed `2bd03a5` after live verification exposed the bare-string return failure (opencode v2.2.2 runner throws on a bare string; see Standardization review, observation 1). One pass, no oracle.
- Task 3 (sync and live verification): run in the orchestrator's window this run; no repo changes, no commit, by design. The live probe went through a throwaway `build`-agent session.
- Task 4 (close-out, `399b394`): documenter. This report update pass (structure-review fold-in): documenter.
- Structure-review phase (2026-12-31, after the plan's task loop and the Task 4 close-out): doc-standardizer and code-standardizer dispatched; doc PASS, code raised the two wiring findings. Disposition: declined against the active 2026-10-21 node-check-over-eslint decision, recorded as `2026-12-31-js-gate-dual-parse-decision.md`, not a silent skip. An executor quick-fix pass landed `85f3e04` (P8 comment, STANDARDS.md clause) and, after the ESM gate hole surfaced and was independently reproduced, `f61edf0` (the dual-parse fix). Reviewer verdict PASS on both.
- No oracle dispatch: no task failed verification twice. No plan task was self-implemented by the orchestrator; Tasks 1, 2, and the deviation fix went through dispatched executors. Zero self-implemented tasks.

## Choices

Candidate ledger: 12 candidates enumerated from the run material (the orchestrator's numbered list plus the spec's rejected approaches). The frozen plan (Task 4 Step 8) specifies one decision record for this feature, so all 12 fold into `2026-12-30-session-compact-boundary-decision.md` as facets of the single boundary-compaction choice; the four rejected alternatives land in its Alternatives rejected section. No candidate is skipped, so no disqualification lines. No existing registry entry is superseded: the new record extends the 2026-10-21 caveman plugin precedents (auto-discovery, index.js, bare default export) and composes with the 2026-12-01 buffer decision without contradicting either.

Report update (2026-12-31): the structure-review phase produced candidate 13, written as its own record rather than a facet (it constrains the whole repo's JavaScript tooling, not this feature's compaction design). The two code-standardizer findings not applied as proposed are dispositioned through it, so nothing from the phase is silently skipped. No existing entry is superseded: `2026-12-31-js-gate-dual-parse-decision.md` extends `2026-10-21-node-check-over-eslint-decision.md` (same gate, same no-tooling boundary, one closed hole) and cites it.

| # | Candidate (facet) | Record |
|---|---|---|
| 1 | Boundary compaction lives in a minimal opencode v2 plugin (node stdlib only, bare default export), auto-discovered via `bin/skillctl sync`, no config entry so it never double-loads (mirrors the caveman plugin) | 2026-12-30-session-compact-boundary-decision.md |
| 2 | One model-callable tool named `compact_session`, registered through `ctx.tool.transform`; steer delivery so the compaction runs before the next model call | same record |
| 3 | The compact call uses the short input shape `{ sessionID }`; the longer `{ sessionID, id: null, delivery: "steer" }` fallback was not needed (live probe confirmed) | same record |
| 4 | Deviation: execute returns `{ content: "<text>" }` v2 content objects, not bare strings (`2bd03a5`) | same record |
| 5 | The planner and full-cycle prose carry word-identical boundary clauses (2026-12-01-orchestrator-single-reply-discipline-decision precedent) | same record |
| 6 | Explore findings are distilled into the spec draft file on disk as they arrive, so a mid-run size-threshold compaction cannot destroy them | same record |
| 7 | Recovery clause: re-read the spec and plan files after any mid-run compaction, never restart exploration | same record |
| 8 | The global compaction config stays untouched; the 850000-token buffer stays absolute (2026-12-01-compaction-buffer-absolute-decision) | same record |
| 9 | Subagent dispatches carry fresh context, so the boundary compact is planner-side token hygiene only | same record |
| 10 | Disk files (spec, plan, report) carry state across compactions | same record |
| 11 | Verification is a hermetic node-stdlib smoke test plus `node --check`, no linter dependency (mirrors 2026-10-21-node-check-over-eslint-decision) | same record |
| 12 | Repo stays unversioned: no bump, no tag, changelog `[Unreleased]` only | same record (facet; the property itself is the standing 2026-12-01-skills-repo-unversioned-decision) |
| 13 | Post-plan structure review: P8 stays the only JavaScript gate, dual parse (CommonJS + ESM on stdin, reject only when both fail), no formatter/linter/package.json/node_modules (`85f3e04`, `f61edf0`) | 2026-12-31-js-gate-dual-parse-decision.md |

Records written: `docs/artifacts/choices/2026-12-30-session-compact-boundary-decision.md` with its row in `docs/artifacts/choices/index.md`, status active. Report update: `docs/artifacts/choices/2026-12-31-js-gate-dual-parse-decision.md` with its row in `docs/artifacts/choices/index.md`, status active.

## Versioning

No bump. The repo is unversioned on purpose (2026-12-01-skills-repo-unversioned-decision): `AGENTS.md` declares no `### Versioning` section and no canonical version source, so the close-out ship-bump step skips ("unversioned/no bump"), no tag, no release notes, no `.release-notes.md`. The `CHANGELOG.md` `[Unreleased]` entry is the only version-surface record of this change. The structure-review phase and this report update change no version surface either (the phase's changelog line is the one `### Fixed` bullet from `f61edf0`).

## Spec/plan not modified

The frozen spec and plan are untouched since `88b6b34` committed them (2026-10-21-frozen-spec-not-amended-decision honored). The one deviation (the v2 content-object return shape, `2bd03a5`) is recorded in this report and in the choices entry, not edited back into the plan. The structure-review phase touched only `.githooks/pre-commit`, `STANDARDS.md`, and `CHANGELOG.md`; the frozen pair stays untouched by it and by this report update. This report plus the two choices records (boundary decision, JS-gate decision) are the only close-out artifacts in `docs/artifacts/` for this feature.

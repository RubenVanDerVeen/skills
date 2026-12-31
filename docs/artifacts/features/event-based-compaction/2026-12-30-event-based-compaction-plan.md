# Plan: event-based compaction (compact_session tool + disk-backed pipeline state)

- Date: 2026-12-30
- Spec: `docs/artifacts/features/event-based-compaction/2026-12-30-event-based-compaction-design.md` (read it first; it carries the constraints)
- Versioning: unversioned, no bump (2026-12-01-skills-repo-unversioned-decision; AGENTS.md has no `### Versioning` subsection)

## Preamble (orchestrator only, not a dispatchable task)

- Branch: `feat/event-based-compaction` (Conventional Branch 1.1.0). Worktree optional, per the using-git-worktrees conventions.
- Before wave 1, commit the frozen artifacts:

```bash
git add docs/artifacts/features/event-based-compaction/
git commit -m "docs(event-based-compaction): spec and plan for boundary session compaction"
```

- Commits: Conventional Commits 1.0.0, attribution trailers per `STANDARDS.md` (`Co-Authored-By: <provider>/<model-slug>`, `Agent-Role: <role>`). Git hooks live in `.githooks/` (activate with `git config core.hooksPath .githooks` if the clone lacks them); the pre-commit hook rejects non-Conventional messages and em-dashes.
- Waves: Task 1 and Task 2 in parallel (disjoint files), then Task 3, then Task 4.
- Em-dash ban applies to every file this plan touches and to chat output (rule C1, `bin/skillctl check`).

### Task 1: session-compact plugin

**Files:**
- Create: `plugins/session-compact/index.js`
- Create: `plugins/session-compact/test.mjs`

**Depends:** none

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: plugin at `plugins/session-compact/index.js`, default export `{ id: "session-compact", async setup(ctx) }`. Registers exactly one tool named `compact_session` through `ctx.tool.transform`. Registered by auto-discovery after `bin/skillctl sync` (no config entry). Task 2's prose and Task 3's verification reference the tool name `compact_session`.

- [ ] **Step 1: Write the failing smoke test**

Create `plugins/session-compact/test.mjs` with exactly this content:

```js
// Smoke test for the session-compact plugin (node stdlib only).
// Builds a fake plugin context, captures the tool registered through
// ctx.tool.transform, and checks that execute calls session.compact with the
// tool context's sessionID. Hermetic: no opencode, no network, no filesystem.

const compactCalls = []
const added = []

function makeCtx(session) {
  return {
    session,
    tool: {
      transform(fn) {
        return Promise.resolve(fn({ add: (tool) => added.push(tool) }))
      },
    },
  }
}

const okSession = {
  compact(input) {
    compactCalls.push(input)
    return Promise.resolve({ id: "mock", sessionID: input.sessionID })
  },
}

const { default: plugin } = await import("./index.js")

function report(label, ok) {
  console.log(`${label}: ${ok ? "PASS" : "FAIL"}`)
  if (!ok) process.exitCode = 1
}

// setup registers exactly one tool named compact_session
await plugin.setup(makeCtx(okSession))
report("registered", added.length === 1 && added[0].name === "compact_session")

// execute: compact called with the tool context's sessionID, queued reply
const queued = await added[0].execute({}, { sessionID: "ses_test" })
report("compact-called", compactCalls.length === 1 && compactCalls[0].sessionID === "ses_test")
report("queued-reply", typeof queued === "string" && queued.includes("Compaction queued"))

// missing sessionID: skip reply, no extra compact call
const skipped = await added[0].execute({}, {})
report("skip-no-sessionid", skipped.includes("skipped") && compactCalls.length === 1)

// compact rejecting: fail-soft error reply, no throw
const addedBefore = added.length
await plugin.setup(makeCtx({ compact: () => Promise.reject(new Error("boom")) }))
report("second-registration", added.length === addedBefore + 1)
const failed = await added[added.length - 1].execute({}, { sessionID: "ses_fail" })
report("fail-soft", typeof failed === "string" && failed.includes("Compaction failed") && failed.includes("boom"))

// empty or missing context: setup is a no-op, nothing throws
await plugin.setup(undefined)
await plugin.setup({})
report("empty-ctx", true)
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node plugins/session-compact/test.mjs`
Expected: FAIL, `Cannot find module .../plugins/session-compact/index.js` (ERR_MODULE_NOT_FOUND). This proves the test exercises the real plugin file.

- [ ] **Step 3: Write the plugin**

Create `plugins/session-compact/index.js` with exactly this content:

```js
// Event-based session compaction plugin for opencode v2.
// Registers one model-callable tool, compact_session, that queues a compaction
// of the current session (steer delivery: it runs before the next model call).
// The planner calls it at phase boundaries (before dispatching the orchestrator
// or the shipper) so later turns run on summary plus tail. State files on disk
// are unaffected; the caller re-reads them after compaction.
//
// Registration: auto-discovered from ~/.config/opencode/plugins/session-compact/
// after `bin/skillctl sync`, same as caveman; no config entry (an entry would
// double-load it). Mirrors caveman: bare default export {id, setup(ctx)},
// node stdlib only, fail-soft at every level.

const TOOL_NAME = "compact_session"

const TOOL_DESCRIPTION =
  "Compact this session now: queue a summary of the conversation so the next model call runs on the summary plus a recent tail. Call only at phase boundaries, after durable state is written to disk (spec, plan, report files); files on disk are unaffected, so re-read them after compaction. If it fails, continue without compaction."

export default {
  id: "session-compact",
  async setup(ctx) {
    try {
      const session = ctx && ctx.session
      const tool = ctx && ctx.tool
      if (!session || typeof session.compact !== "function") return
      if (!tool || typeof tool.transform !== "function") return
      await tool.transform((editor) => {
        editor.add({
          name: TOOL_NAME,
          description: TOOL_DESCRIPTION,
          input: { type: "object", properties: {}, additionalProperties: false },
          execute: async (input, context) => {
            try {
              const sessionID = context && context.sessionID
              if (!sessionID) {
                return "No sessionID in tool context; compaction skipped. Continue without compaction."
              }
              await session.compact({ sessionID })
              return "Compaction queued: it runs before the next model call. Re-read state files from disk before continuing."
            } catch (error) {
              const message = error && error.message ? error.message : String(error)
              return `Compaction failed: ${message}. Continue without compaction.`
            }
          },
        })
      })
    } catch {
      // never break a session over this plugin
    }
  },
}
```

Known ambiguity (spec, design section 1): the docs example calls `ctx.session.compact({ sessionID })` but the exact `SessionCompactInput` field list is docs-silent. If the LIVE call in Task 3 rejects the short form, change the call to `await session.compact({ sessionID, id: null, delivery: "steer" })` and record the working shape in the report. Do not change it speculatively; the unit test passes with both shapes.

- [ ] **Step 4: Run the test to verify it passes**

Run: `node plugins/session-compact/test.mjs`
Expected: seven lines, all `PASS`, exit code 0:
`registered: PASS`, `compact-called: PASS`, `queued-reply: PASS`, `skip-no-sessionid: PASS`, `second-registration: PASS`, `fail-soft: PASS`, `empty-ctx: PASS`.

- [ ] **Step 5: Syntax check**

Run: `node --check plugins/session-compact/index.js`
Expected: no output, exit code 0.

- [ ] **Step 6: Commit**

```bash
git add plugins/session-compact/
git commit -m "feat(plugins): session-compact plugin with compact_session tool"
```

### Task 2: planner boundary rules in full-cycle and planner

**Files:**
- Modify: `commands/full-cycle.md` (step 3 and step 7)
- Modify: `agents/planner.md` (body step 4 and step 8, lines 47 and 51)

**Depends:** none

**Interfaces:**
- Consumes: the tool name `compact_session` produced by Task 1 (prose reference only; no code coupling).
- Produces: edited pipeline instructions. Task 3 syncs these files live and verifies them.

The four clause texts below are word-identical across both files (2026-12-01-orchestrator-single-reply-discipline-decision precedent); only backtick styling follows each file's local convention.

- [ ] **Step 1: Edit `commands/full-cycle.md` step 3 (distill clause)**

Find (end of step 3):
`Dispatch the `explore` subagent for codebase recon and web lookups.`
Replace with:
`Dispatch the `explore` subagent for codebase recon and web lookups. Distill every explore report into the spec draft file as it returns: create `docs/artifacts/features/<topic>/YYYY-MM-DD-<slug>-design.md` early and append findings there, so a mid-run size-threshold compaction cannot destroy them.`

- [ ] **Step 2: Edit `commands/full-cycle.md` step 7 (boundary compact + recovery)**

Find:
`7. Execute (default): dispatch the `orchestrator` subagent with the spec and plan paths; it branches,`
Replace with:
`7. Execute (default): call the `compact_session` tool once so the next model call runs on summary plus tail (the spec and plan files on disk carry the state; skip silently if the tool is missing or fails). If compaction fires mid-run at the size threshold, re-read the spec and plan files and continue; never restart exploration. Then dispatch the `orchestrator` subagent with the spec and plan paths; it branches,`

- [ ] **Step 3: Edit `commands/full-cycle.md` step 7 tail (shipper clause)**

Find:
`Relay that report, then dispatch the `shipper` to finish the branch`
Replace with:
`Relay that report, then call `compact_session` again if the execution report exists on disk, and dispatch the `shipper` to finish the branch`

- [ ] **Step 4: Edit `agents/planner.md` step 4 (distill clause, house style without path backticks)**

Find (end of line 47):
`Dispatch the explore subagent for codebase recon instead of grepping in your own window.`
Replace with:
`Dispatch the explore subagent for codebase recon instead of grepping in your own window. Distill every explore report into the spec draft file as it returns: create docs/artifacts/features/<topic>/YYYY-MM-DD-<slug>-design.md early and append findings there, so a mid-run size-threshold compaction cannot destroy them.`

- [ ] **Step 5: Edit `agents/planner.md` step 8 (boundary compact + recovery)**

Find (start of line 51):
`8. Dispatch: dispatch the orchestrator subagent with the spec and plan paths, instructing it to execute the plan following the /execute-plan conventions`
Replace with:
`8. Dispatch: call the `compact_session` tool once so the next model call runs on summary plus tail (the spec and plan files on disk carry the state; skip silently if the tool is missing or fails). If compaction fires mid-run at the size threshold, re-read the spec and plan files and continue; never restart exploration. Then dispatch the orchestrator subagent with the spec and plan paths, instructing it to execute the plan following the /execute-plan conventions`

- [ ] **Step 6: Edit `agents/planner.md` step 8 tail (shipper clause)**

Find:
`After the relay, dispatch the shipper subagent to finish the branch:`
Replace with:
`After the relay, call `compact_session` again if the execution report exists on disk, then dispatch the shipper subagent to finish the branch:`

- [ ] **Step 7: Verify clause presence and identity**

Run:
```bash
grep -cF "call the \`compact_session\` tool once so the next model call runs on summary plus tail" commands/full-cycle.md agents/planner.md
grep -cF "If compaction fires mid-run at the size threshold" commands/full-cycle.md agents/planner.md
grep -cF "Distill every explore report into the spec draft file as it returns" commands/full-cycle.md agents/planner.md
grep -cF "call \`compact_session\` again if the execution report exists on disk" commands/full-cycle.md agents/planner.md
bin/skillctl check
```
Expected: each grep prints `commands/full-cycle.md:1` and `agents/planner.md:1`; `bin/skillctl check` passes with no em-dash or frontmatter violations (rules C1-C5).

- [ ] **Step 8: Commit**

```bash
git add commands/full-cycle.md agents/planner.md
git commit -m "feat(planner): compact boundary rules in planner and full-cycle"
```

### Task 3: sync and live verification

**Files:**
- Modify: none in the repo. `bin/skillctl sync` writes to `~/.config/opencode/` (plugins, agents, commands).

**Depends:** Task 1, Task 2

**Interfaces:**
- Consumes: `plugins/session-compact/index.js` (Task 1), the edited `commands/full-cycle.md` and `agents/planner.md` (Task 2).
- Produces: verification evidence for Task 4's report (plugin load status, agent parse status, live probe result, the `SessionCompactInput` shape if the short form was rejected).

- [ ] **Step 1: Dry-run the sync**

Run: `bin/skillctl sync --check`
Expected: drift reported for the new `plugins/session-compact/` and the changed `agents/planner.md`, `commands/full-cycle.md` (MISSING/STALE), nothing else.

- [ ] **Step 2: Sync**

Run: `bin/skillctl sync`
Expected: completes without error. Then verify the mirror:
```bash
diff plugins/session-compact/index.js ~/.config/opencode/plugins/session-compact/index.js
diff agents/planner.md ~/.config/opencode/agents/planner.md
diff commands/full-cycle.md ~/.config/opencode/command/full-cycle.md
```
Expected: all three diffs empty (command dir is singular `command/` for opencode; if the path differs, locate the synced copy with `ls ~/.config/opencode/` and diff there).

- [ ] **Step 3: Verify the plugin loads**

Run: `opencode plugin list`
Expected: a `session-compact` entry from the `~/.config/opencode/plugins/session-compact/` path, no load failures. If the list is stale, run `opencode service restart`, then `opencode service status`, then re-list.

- [ ] **Step 4: Verify the edited agent parses**

Run: `opencode debug agents`
Expected: planner listed without parse errors, `model: zai-coding-plan/glm-5.3` unchanged.

- [ ] **Step 5: Live probe (best effort)**

Run: `opencode run --help` to confirm flags, then:
```bash
opencode run --agent build "Call the compact_session tool once, then reply with its exact return text."
```
Expected: the reply contains `Compaction queued: it runs before the next model call.` The probe compacts a throwaway session; that is harmless. If the flags make a headless run impractical or the tool is not visible to the run session, record that `opencode plugin list` plus the smoke test are the standing verification and the live probe moves to the next real `/full-cycle` run as manual verification. Record in the task return which `SessionCompactInput` shape worked, if observable.

- [ ] **Step 6: Repo check**

Run: `bin/skillctl check`
Expected: passes (C1-C5), no drift introduced in the repo.

No commit: this task changes no repo files.

### Task 4: documentation close-out (documenter)

**Files:**
- Create: `docs/artifacts/features/event-based-compaction/2026-12-30-event-based-compaction-report.md`
- Create: `docs/artifacts/choices/2026-12-30-session-compact-boundary-decision.md`
- Modify: `docs/artifacts/choices/index.md` (one row)
- Modify: `AGENTS.md` (Stack bullet line 13, layout tree line 28)
- Modify: `README.md` (layout tree `plugins/` line 69)
- Modify: `STANDARDS.md` (line ~28, the caveman plugin mention)
- Modify: `opencode-install.md` (plugin registration paragraph, after line 146)
- Modify: `agents/README.md` (token-guardrails paragraph, line 26)
- Modify: `CHANGELOG.md` (`[Unreleased]` / `### Added`, new top entry)

**Depends:** Task 1, Task 2, Task 3

**Interfaces:**
- Consumes: verification evidence from Task 3 (plugin load, agent parse, live probe outcome, `SessionCompactInput` shape), the commit hashes from Tasks 1 and 2.
- Produces: the execution report, the choices entry, and all catalog rows. End state of the run.

- [ ] **Step 1: Catalog rows in `AGENTS.md`**

Find:
`- **Content:** Markdown only. No build step, no tooling, no runtime. Two exceptions: `bin/skillctl`, a dependency-free bash maintenance CLI (`check`, `sync`), and one minimal opencode plugin (`plugins/caveman/index.js`, node stdlib only, no dependencies). No other tooling.`
Replace with:
`- **Content:** Markdown only. No build step, no tooling, no runtime. Two exceptions: `bin/skillctl`, a dependency-free bash maintenance CLI (`check`, `sync`), and two minimal opencode plugins (`plugins/caveman/index.js`, caveman mode injector; `plugins/session-compact/index.js`, event-based session compaction tool; node stdlib only, no dependencies). No other tooling.`

Find:
`├── plugins/                                   <- opencode plugins (caveman mode injector)`
Replace with:
`├── plugins/                                   <- opencode plugins (caveman mode injector, session-compact compaction tool)`

- [ ] **Step 2: Layout tree in `README.md`**

The `## Layout` tree's `plugins/` line (line 69) ends with the parenthetical `<- opencode plugins (caveman mode injector)`. The README arrow column is one space wider than the AGENTS.md tree's, so edit only the parenthetical, not the whole line. Find:
`<- opencode plugins (caveman mode injector)`
Replace with:
`<- opencode plugins (caveman mode injector, session-compact compaction tool)`
Scope the edit to `README.md` only; the parenthetical is unique in that file, and the AGENTS.md tree line was already handled in Step 1.

- [ ] **Step 3: `STANDARDS.md` plugin mention**

Read `STANDARDS.md` line ~28, which names `plugins/caveman/` as a minimal opencode plugin. Reword that clause to name both plugins, for example:
`plugins/caveman/ (mode injector) and plugins/session-compact/ (event-based session compaction tool), minimal opencode plugins, node stdlib only`
Adapt the wording to the actual sentence; keep the claim accurate: two minimal plugins, node stdlib only.

- [ ] **Step 4: `opencode-install.md` registration paragraph**

After the existing caveman auto-discovery sentence (line 146, ending `Adding a config entry for it would load it twice.`), append:
`The `session-compact` plugin follows the same auto-discovery: `bin/skillctl sync` drops it at `~/.config/opencode/plugins/session-compact/index.js`, and it needs no config entry either.`

- [ ] **Step 5: `agents/README.md` guardrails note**

Append to the token-guardrails paragraph (line 26, ends with `...728k context).`):
` Event-based compaction (2026-12-30): the `session-compact` plugin exposes the `compact_session` tool; the planner calls it at phase boundaries (before the orchestrator and shipper dispatches) so its post-plan turns run on summary plus tail, with the spec, plan, and report files on disk carrying the state across compactions.`

- [ ] **Step 6: `CHANGELOG.md` entry**

Under `## [Unreleased]` / `### Added`, add as the top bullet:
`- `plugins/session-compact/`: minimal opencode v2 plugin registering the `compact_session` tool (queues a session compaction that runs before the next model call, steer delivery), plus a node-stdlib smoke test (`test.mjs`). Planner boundary rules in `agents/planner.md` and `commands/full-cycle.md`: distill explore findings into the spec draft on disk, call `compact_session` before the orchestrator and shipper dispatches, re-read state files after any mid-run compaction. Spec: `docs/artifacts/features/event-based-compaction/2026-12-30-event-based-compaction-design.md`.`

- [ ] **Step 7: Execution report**

Write `docs/artifacts/features/event-based-compaction/2026-12-30-event-based-compaction-report.md`: what changed (per task), what was verified (each command and its outcome from Task 3, including the live probe result or its fallback note and the `SessionCompactInput` shape observed), deviations from the spec if any, and the follow-up observation item (the zai 15% fallback note in the 2026-12-01 buffer decision stays an observation item; the next real `/full-cycle` run should confirm the boundary compact fires).

- [ ] **Step 8: Choices entry**

Write `docs/artifacts/choices/2026-12-30-session-compact-boundary-decision.md` following the registry format (`- Date:`, `- Status: active`, `- Source:` the report path, `## Choice`, `## Alternatives rejected`, `## Revisit when`). Choice: planner compacts at phase boundaries via the `session-compact` plugin's `compact_session` tool (auto-discovered, bare default export, steer delivery); the global compaction config stays untouched, citing 2026-12-01-compaction-buffer-absolute-decision; subagent dispatches carry fresh context, so the boundary compact is planner-side token hygiene; disk files carry state across compactions. Alternatives rejected: skill+CLI (no reliable self-sessionID), config levers (per-agent compaction does not exist, global changes break the buffer decision), hook-triggered compaction (implicit), `Plugin.define` (adds a dependency). Revisit when: opencode ships a model-callable compact tool or per-agent compaction config, or the boundary compact observably degrades a run. Add the matching row to `docs/artifacts/choices/index.md`.

- [ ] **Step 9: Final check and commit**

Run: `bin/skillctl check`
Expected: passes.

```bash
git add AGENTS.md README.md STANDARDS.md opencode-install.md agents/README.md CHANGELOG.md docs/artifacts/
git commit -m "docs(event-based-compaction): execution report, choices entry, catalog rows"
```

## Self-review notes

- Spec coverage: plugin (Task 1), pipeline rules (Task 2), sync and verification (Task 3), catalog/docs/changelog/choices/report (Task 4). Every spec section maps to a task.
- No placeholders: all file contents and edit strings are verbatim; the only adaptivity (STANDARDS.md wording, live probe flags) has explicit fallbacks and reporting homes.
- Type and name consistency: `compact_session` (tool name, prose) and `session-compact` (plugin id, folder) are used consistently; `ctx.session.compact({ sessionID })` matches the docs example with the documented fallback shape.
- Parallel readiness: Task 1 and Task 2 have disjoint Files sets (`plugins/**` vs `commands/` + `agents/planner.md`); Task 3 consumes both; Task 4 consumes all.

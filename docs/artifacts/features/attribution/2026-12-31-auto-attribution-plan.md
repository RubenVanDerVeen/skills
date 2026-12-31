# Plan: automatic agent attribution (commit trailers)

- Spec: `docs/artifacts/features/attribution/2026-12-31-auto-attribution-design.md` (approved, approach A)
- Branch: `feat/attribution` off `main`. First commit on the branch: `docs(attribution): add design and plan` (the spec and this plan are untracked in the working tree; commit them before Task 1).
- Versioning: unversioned, no bump. AGENTS.md has no `### Versioning` subsection; per `2026-12-01-skills-repo-unversioned-decision` the `CHANGELOG.md` `[Unreleased]` entry is the only version-surface record.
- Note for this run: the opencode server process predates the new plugin, so `OPENCODE_ATTRIBUTION` will be absent during execution and commits keep today's hand-written trailer flow. The automation goes live after the next opencode restart; the execution report records this.
- Repo rules that apply everywhere: no em-dashes in any file (pre-commit P1), Conventional Commits subjects (commit-msg), JS gates are the pre-commit P8 dual parse only.

## File structure

- `plugins/attribution/index.js`: plugin, session truth to `OPENCODE_ATTRIBUTION` env injection on every shell creation.
- `plugins/attribution/test.mjs`: hermetic plugin smoke test (fake ctx, caveman and session-compact precedent).
- `plugins/attribution/test-hook.mjs`: hermetic hook test, spawns `.githooks/commit-msg` via `sh` against temp message files.
- `.githooks/commit-msg`: trailer region rewrite appended after the existing subject validation.
- Docs: `STANDARDS.md`, `AGENTS.md`, `opencode-install.md`, `CHANGELOG.md`, plus `README.md` and `agents/README.md` only where they enumerate plugins.

## Env var contract (all tasks)

`OPENCODE_ATTRIBUTION` is a single string containing the exact final trailer block, for example:

```
Co-Authored-By: zai/GLM-5.3
Agent-Role: executor
```

The value ends with no trailing newline. The hook appends it as the last paragraph of the commit message.

### Task 1: attribution plugin (env injector)

**Files:**
- Create: `plugins/attribution/index.js`
- Create: `plugins/attribution/test.mjs`

**Depends:** none

**Interfaces:**
- Consumes: opencode v2 plugin context (`ctx.shell.hook("create.before", event)` and `ctx.session.get({ sessionID })`), and `event.env.OPENCODE_SESSION_ID` already set by the shell tool.
- Produces: default export `{ id: "attribution", setup(ctx) }`; env var `OPENCODE_ATTRIBUTION` set on every shell invocation whose session resolves to a non-empty `agent` and `model: { id, providerID }`. Mapping: provider `zai-coding-plan` becomes `zai` (strip `-coding-plan` suffix), model `glm-5.3` becomes `GLM-5.3`, `glm-5.3-flash` becomes `GLM-5.3-Flash`, already-cased ids such as `MiniMax-M3` are unchanged. Task 2 and Task 3 consume only the env var name and the block format above.

- [ ] **Step 1: Write the failing test**

Create `plugins/attribution/test.mjs` with exactly this content:

```js
// plugins/attribution/test.mjs
// Hermetic smoke test for the attribution plugin: fake ctx, no opencode,
// no filesystem state, no network. Run: node plugins/attribution/test.mjs
import assert from "node:assert/strict"
import plugin from "./index.js"

const passes = []
const failures = []

async function check(name, fn) {
  try {
    await fn()
    passes.push(name)
  } catch (error) {
    failures.push(name)
    console.error(`FAIL ${name}: ${error && error.message}`)
  }
}

function makeCtx(sessions) {
  const captured = { shellHandler: null }
  const ctx = {
    shell: {
      hook: async (name, handler) => {
        assert.equal(name, "create.before")
        captured.shellHandler = handler
      },
    },
    session: {
      get: async (input) => {
        if (!(input && typeof input.sessionID === "string")) throw new Error("bad input")
        if (!(input.sessionID in sessions)) throw new Error("unknown session")
        return sessions[input.sessionID]
      },
    },
  }
  return { ctx, captured }
}

async function setup(sessions) {
  const { ctx, captured } = makeCtx(sessions)
  await plugin.setup(ctx)
  assert.equal(typeof captured.shellHandler, "function")
  return captured
}

function shellEvent(sessionID) {
  const env = {}
  if (sessionID !== undefined) env.OPENCODE_SESSION_ID = sessionID
  return { command: "git status", cwd: "/tmp", env }
}

const GLM = { id: "glm-5.3", providerID: "zai-coding-plan", variant: "thinking" }
const FLASH = { id: "glm-5.3-flash", providerID: "zai-coding-plan", variant: "thinking" }
const MINIMAX = { id: "MiniMax-M3", providerID: "minimax-coding-plan", variant: "thinking" }

await check("injects trailer block from session truth", async () => {
  const captured = await setup({ s1: { agent: "executor", model: GLM } })
  const event = shellEvent("s1")
  await captured.shellHandler(event)
  assert.equal(event.env.OPENCODE_ATTRIBUTION, "Co-Authored-By: zai/GLM-5.3\nAgent-Role: executor")
})

await check("flash model id gets canonical casing", async () => {
  const captured = await setup({ s1: { agent: "executor", model: FLASH } })
  const event = shellEvent("s1")
  await captured.shellHandler(event)
  assert.equal(event.env.OPENCODE_ATTRIBUTION, "Co-Authored-By: zai/GLM-5.3-Flash\nAgent-Role: executor")
})

await check("already-cased id and minimax provider unchanged", async () => {
  const captured = await setup({ s1: { agent: "build", model: MINIMAX } })
  const event = shellEvent("s1")
  await captured.shellHandler(event)
  assert.equal(event.env.OPENCODE_ATTRIBUTION, "Co-Authored-By: minimax/MiniMax-M3\nAgent-Role: build")
})

await check("no session id in env injects nothing", async () => {
  const captured = await setup({ s1: { agent: "executor", model: GLM } })
  const event = shellEvent(undefined)
  await captured.shellHandler(event)
  assert.equal("OPENCODE_ATTRIBUTION" in event.env, false)
})

await check("missing agent or model injects nothing", async () => {
  const captured = await setup({
    s1: { agent: null, model: GLM },
    s2: { agent: "executor", model: null },
    s3: { agent: "executor", model: {} },
  })
  for (const id of ["s1", "s2", "s3"]) {
    const event = shellEvent(id)
    await captured.shellHandler(event)
    assert.equal("OPENCODE_ATTRIBUTION" in event.env, false)
  }
})

await check("session.get failure injects nothing", async () => {
  const captured = await setup({})
  const event = shellEvent("nope")
  await captured.shellHandler(event)
  assert.equal("OPENCODE_ATTRIBUTION" in event.env, false)
})

await check("setup survives missing ctx pieces", async () => {
  await plugin.setup(undefined)
  await plugin.setup({})
  await plugin.setup({ shell: {} })
  await plugin.setup({ session: {} })
})

await check("shell handler never throws on bad events", async () => {
  const captured = await setup({ s1: { agent: "executor", model: GLM } })
  await captured.shellHandler(null)
  await captured.shellHandler({ env: null })
  await captured.shellHandler({ env: {} })
})

console.log(passes.map((name) => `ok ${name}`).join("\n"))
if (failures.length > 0) {
  console.error(`${failures.length} failure(s)`)
  process.exit(1)
}
console.log("all plugin checks passed")
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node plugins/attribution/test.mjs`
Expected: FAIL, cannot resolve `./index.js` (module not found). Exit code 1.

- [ ] **Step 3: Write the plugin**

Create `plugins/attribution/index.js` with exactly this content:

```js
// plugins/attribution/index.js
// Injects OPENCODE_ATTRIBUTION (the canonical Co-Authored-By + Agent-Role
// trailer block, resolved from the committing session's own agent and
// model) into every shell invocation. The repo's .githooks/commit-msg hook
// consumes it and writes the trailers, so agents never hand-write them.
// Targets opencode v2.2.2 (same plugin API as caveman and session-compact).
// Node stdlib only, fail-soft everywhere: attribution never breaks a session.

const ENV_VAR = "OPENCODE_ATTRIBUTION"
const PROVIDER_SUFFIX = "-coding-plan"
const ACRONYMS = new Set(["glm"])

function shortProvider(providerID) {
  if (typeof providerID !== "string" || providerID.length === 0) return null
  if (providerID.endsWith(PROVIDER_SUFFIX)) {
    return providerID.slice(0, -PROVIDER_SUFFIX.length)
  }
  return providerID
}

function canonicalModel(modelID) {
  if (typeof modelID !== "string" || modelID.length === 0) return null
  return modelID
    .split(/([-.])/)
    .map((part, index) => {
      if (index % 2 === 1 || part.length === 0) return part // separator
      if (ACRONYMS.has(part.toLowerCase())) return part.toUpperCase()
      if (part === part.toLowerCase()) {
        return part.charAt(0).toUpperCase() + part.slice(1)
      }
      return part
    })
    .join("")
}

function trailerBlock(agent, model) {
  const provider = shortProvider(model.providerID)
  const canonical = canonicalModel(model.id)
  if (!provider || !canonical) return null
  return "Co-Authored-By: " + provider + "/" + canonical + "\nAgent-Role: " + agent
}

export default {
  id: "attribution",
  async setup(ctx) {
    try {
      const shell = ctx && ctx.shell
      const session = ctx && ctx.session
      if (!shell || typeof shell.hook !== "function") return
      if (!session || typeof session.get !== "function") return

      await shell.hook("create.before", async (event) => {
        try {
          const env = event && event.env
          if (!env || typeof env !== "object") return
          if (typeof env.OPENCODE_SESSION_ID !== "string" || env.OPENCODE_SESSION_ID.length === 0) return
          const info = await session.get({ sessionID: env.OPENCODE_SESSION_ID })
          const agent = info && info.agent
          const model = info && info.model
          if (typeof agent !== "string" || agent.length === 0) return
          if (!model || typeof model.id !== "string" || typeof model.providerID !== "string") return
          const block = trailerBlock(agent, model)
          if (block) env[ENV_VAR] = block
        } catch { /* never break a session */ }
      })
    } catch { /* never break a session over attribution */ }
  },
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `node plugins/attribution/test.mjs`
Expected: eight `ok` lines and `all plugin checks passed`. Exit code 0.

- [ ] **Step 5: Syntax gate**

Run: `node --input-type=module --check < plugins/attribution/index.js`
Expected: no output, exit code 0.

- [ ] **Step 6: Commit**

```bash
git add plugins/attribution/index.js plugins/attribution/test.mjs
git commit -m "feat(attribution): add session-truth env injector plugin"
```

Trailer note for the commit: hand-write `Co-Authored-By: <provider>/<model>` and `Agent-Role: executor` per STANDARDS.md (the automation is not live in this run's server process).

### Task 2: commit-msg hook trailer rewrite

**Files:**
- Modify: `.githooks/commit-msg`
- Modify: `.githooks/pre-commit` (P8 comment line only)
- Create: `plugins/attribution/test-hook.mjs`

**Depends:** none

**Interfaces:**
- Consumes: env var `OPENCODE_ATTRIBUTION` (string, exact two-line trailer block, no trailing newline; see the env var contract above and Task 1).
- Produces: `.githooks/commit-msg` behavior: when `OPENCODE_ATTRIBUTION` is set and the subject passed the existing Conventional Commits check, the hook strips hand-written `Co-Authored-By:` / `Agent-Role:` lines from the trailer region and appends the canonical block. When the env var is absent the file behaves exactly as before. Merge/Revert/fixup/squash subjects already exit 0 before this code runs, so they are skipped. Task 3 documents this behavior.

- [ ] **Step 1: Write the failing test**

Create `plugins/attribution/test-hook.mjs` with exactly this content:

```js
// plugins/attribution/test-hook.mjs
// Hermetic test for the commit-msg trailer rewrite: runs the real hook
// via sh against temp message files with a controlled environment.
// Run: node plugins/attribution/test-hook.mjs
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const hookPath = fileURLToPath(new URL("../../.githooks/commit-msg", import.meta.url))
const BLOCK = "Co-Authored-By: zai/GLM-5.3\nAgent-Role: executor"
const CANON = `${BLOCK}\n`
const dir = mkdtempSync(join(tmpdir(), "attrib-hook-"))

function runHook(content, { attribution = true, twice = false } = {}) {
  const file = join(dir, `msg-${Math.random().toString(36).slice(2)}`)
  writeFileSync(file, content)
  const env = { PATH: process.env.PATH, TMPDIR: dir }
  if (attribution) env.OPENCODE_ATTRIBUTION = BLOCK
  const result = spawnSync("sh", [hookPath, file], { env, encoding: "utf8" })
  let second = null
  if (twice && result.status === 0) {
    second = spawnSync("sh", [hookPath, file], { env, encoding: "utf8" })
  }
  return { status: result.status, output: readFileSync(file, "utf8"), second }
}

const cases = []

cases.push(["no env, no trailers: unchanged", () => {
  const r = runHook("feat(attribution): subject\n\nbody\n", { attribution: false })
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat(attribution): subject\n\nbody\n")
}])

cases.push(["no env, hand trailers: unchanged", () => {
  const r = runHook("feat: subject\n\nCo-Authored-By: wrong/Model\nAgent-Role: executor\n", { attribution: false })
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat: subject\n\nCo-Authored-By: wrong/Model\nAgent-Role: executor\n")
}])

cases.push(["env, no trailers: block appended", () => {
  const r = runHook("feat: subject\n\nbody\n")
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat: subject\n\nbody\n\n" + CANON)
}])

cases.push(["env, wrong hand trailers: replaced", () => {
  const r = runHook("feat: subject\n\nCo-Authored-By: Claude 3.5\nAgent-Role: planner\n")
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat: subject\n\n" + CANON)
}])

cases.push(["env, orphaned trailers: repaired", () => {
  const r = runHook("feat: subject\n\nCo-Authored-By: wrong/Model\n\nAgent-Role: executor\n")
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat: subject\n\n" + CANON)
}])

cases.push(["env, mixed trailer paragraph: signed-off kept", () => {
  const r = runHook("feat: subject\n\nbody\n\nSigned-off-by: ruben\nCo-Authored-By: wrong/Model\n")
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat: subject\n\nbody\n\nSigned-off-by: ruben\n" + CANON)
}])

cases.push(["env, body prose quoting trailer: untouched", () => {
  const r = runHook("feat: subject\n\nCo-Authored-By: quoted prose\n\nbody prose\n")
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat: subject\n\nCo-Authored-By: quoted prose\n\nbody prose\n\n" + CANON)
}])

cases.push(["env, revert subject: skipped", () => {
  const r = runHook("Revert \"feat: subject\"\n\nThis reverts commit abc.\n")
  assert.equal(r.status, 0)
  assert.equal(r.output, "Revert \"feat: subject\"\n\nThis reverts commit abc.\n")
}])

cases.push(["env, idempotent under rerun", () => {
  const r = runHook("feat: subject\n\nbody\n", { twice: true })
  assert.equal(r.status, 0)
  assert.equal(r.second.status, 0)
  assert.equal(r.output, "feat: subject\n\nbody\n\n" + CANON)
}])

cases.push(["bad subject: rejected regardless of env", () => {
  const r = runHook("not a conventional subject\n")
  assert.equal(r.status, 1)
}])

let failed = 0
for (const [name, fn] of cases) {
  try {
    fn()
    console.log(`ok ${name}`)
  } catch (error) {
    failed++
    console.error(`FAIL ${name}: ${error && error.message}`)
  }
}
rmSync(dir, { recursive: true, force: true })
if (failed > 0) {
  console.error(`${failed} failure(s)`)
  process.exit(1)
}
console.log("all hook checks passed")
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node plugins/attribution/test-hook.mjs`
Expected: `ok` for the two no-env cases, `ok bad subject`, `ok env, revert subject: skipped`, then FAIL on `env, no trailers: block appended` and every other env case (hook exits 0 but the message is unchanged). Exit code 1.

- [ ] **Step 3: Extend the hook**

Read `.githooks/commit-msg` (36 lines). Keep the existing shebang, subject extraction, Merge/Revert/fixup/squash early exits, regex validation, and error block exactly as they are. Append the following block at the end of the file, after the subject validation succeeds (if the file ends with an explicit `exit 0`, insert this block before it; the block itself must be the last logic in the file). The current file's last line is `fi` with no trailing newline; make sure the appended block starts on a fresh line so the banner comment does not glue onto `fi`:

```sh
# --- Agent attribution: rewrite trailers from session truth ---------------
# plugins/attribution injects OPENCODE_ATTRIBUTION (the canonical
# Co-Authored-By + Agent-Role block) into every opencode shell command.
# Present means this commit was made through an opencode session: strip
# hand-written agent trailers and append the canonical block. Absent
# (human commits, other repos, plugin failure): no-op. Fail-soft:
# attribution never blocks a commit. Region rule: walk blank-line-separated
# paragraphs backward from the end while every non-blank line is
# trailer-shaped (Key: value); never include paragraph 1 (the subject).
# See docs/artifacts/features/attribution/.
if [ -n "${OPENCODE_ATTRIBUTION:-}" ]; then
  attrib_tmp=$(mktemp "${TMPDIR:-/tmp}/attrib.XXXXXX") || exit 0
  if awk -v block="$OPENCODE_ATTRIBUTION" '
    { line[NR] = $0; n = NR }
    END {
      for (j = 1; j <= n; j++) keep[j] = 1
      while (n > 0 && line[n] ~ /^[ \t]*$/) { keep[n] = 0; n-- }
      r = n + 1
      i = n
      while (i >= 1) {
        p = i
        while (p > 1 && line[p-1] !~ /^[ \t]*$/) p--
        if (p == 1) break
        shaped = 1
        for (j = p; j <= i; j++) {
          if (line[j] !~ /^[A-Za-z0-9-]+: /) { shaped = 0; break }
        }
        if (!shaped) break
        r = p
        i = p - 2
      }
      survivor = 0
      for (j = r; j <= n; j++) {
        if (line[j] ~ /^[ \t]*$/) { keep[j] = 0; continue }
        key = tolower(line[j])
        sub(/:.*/, "", key)
        if (key == "co-authored-by" || key == "agent-role") keep[j] = 0
        else survivor = 1
      }
      if (r <= n && !survivor && r > 1 && line[r-1] ~ /^[ \t]*$/) keep[r-1] = 0
      for (j = 1; j <= n; j++) {
        if (keep[j]) print line[j]
      }
      if (survivor) {
        print block
      } else {
        if (n > 0) print ""
        print block
      }
    }
  ' "$1" > "$attrib_tmp" 2>/dev/null; then
    cat "$attrib_tmp" > "$1"
  fi
  rm -f "$attrib_tmp"
fi
```

If the existing file uses a variable for the message file (it names it `$msg_file`), use that variable in place of `"$1"` inside this block; `git` calls the hook with the message file as the first argument either way.

Also update the fail-silent comment in `.githooks/pre-commit` (the P8 block, around lines 111-112): the sentence naming `The only runtime code in this repo` lists `plugins/caveman/index.js, plugins/session-compact/index.js` and gains `plugins/attribution/index.js` in the same parenthetical list, so the file's own enumeration stays truthful (precedent: commit `85f3e04` did the same when session-compact landed). Comment change only, no logic.

- [ ] **Step 4: Run the test to verify it passes**

Run: `node plugins/attribution/test-hook.mjs`
Expected: ten `ok` lines and `all hook checks passed`. Exit code 0.

- [ ] **Step 5: Confirm the plugin test still passes**

Run: `node plugins/attribution/test.mjs`
Expected: `all plugin checks passed`. Exit code 0.

- [ ] **Step 6: Commit**

```bash
git add .githooks/commit-msg .githooks/pre-commit plugins/attribution/test-hook.mjs
git commit -m "feat(attribution): rewrite commit trailers from session truth"
```

Trailer note for the commit: hand-write `Co-Authored-By: <provider>/<model>` and `Agent-Role: executor` per STANDARDS.md (the automation is not live in this run's server process). The pre-commit P8 gate runs on the staged `.mjs`; P1 runs on nothing new here.

### Task 3: document the automatic trailers

**Files:**
- Modify: `STANDARDS.md` (Commit messages section, the `Agent attribution:` paragraph and the enforcement line)
- Modify: `AGENTS.md` (Stack sentence, layout tree comment, git section attribution line)
- Modify: `opencode-install.md` (plugin registration section, step 9 hooks note)
- Modify: `CHANGELOG.md` (`[Unreleased]` section)
- Modify: `README.md` and `agents/README.md` only where they enumerate plugins

**Depends:** Task 1, Task 2

**Interfaces:**
- Consumes: `plugins/attribution/index.js` and its env var `OPENCODE_ATTRIBUTION` (Task 1), the `.githooks/commit-msg` rewrite behavior (Task 2).
- Produces: no interfaces, prose only. Downstream templates in `skills/rubens-project-standardization/` stay unchanged (spec non-goal: they keep the manual convention).

- [ ] **Step 1: Update STANDARDS.md**

In the Commit messages section, replace the `Agent attribution:` paragraph with:

```markdown
Agent attribution: every agent-authored commit carries two trailers naming what made the change. `Co-Authored-By: <provider>/<model>` uses the short provider name with canonical model casing of the model that made the change, e.g. `zai/GLM-5.3`, `minimax/MiniMax-M3`, or `zai/GLM-5.3-Flash` for the Flash variant, never the long registry provider ID (e.g. `zai-coding-plan/glm-5.3-flash`). `Agent-Role: <role>` names the pipeline role that executed the change (`planner`, `orchestrator`, `executor`, `reviewer`, `documenter`, `oracle`, `explore`, or the project's own agent name). Never credit a model or role that did not produce the commit. Human-only commits carry no trailers. Trailers come last, after a blank line following the body. In this repo the trailers are written by tooling, not by hand: the `attribution` plugin (`plugins/attribution/`) injects the session's agent and model into every opencode shell command as `OPENCODE_ATTRIBUTION`, and the tracked `.githooks/commit-msg` hook strips hand-written `Co-Authored-By`/`Agent-Role` lines and appends the canonical block. Agents need not hand-write these trailers; hand-written ones are replaced.
```

In the same section, extend the enforcement sentence so it reads `commit-msg for Conventional Commits and agent attribution` where it currently reads `commit-msg for Conventional Commits`.

Two more STANDARDS.md edits so the file's own plugin enumerations stay truthful:

1. Stack section (around line 28): the sentence naming the `two minimal opencode plugins` (listing `plugins/caveman/` and `plugins/session-compact/`) becomes three plugins; add `and `plugins/attribution/` (commit attribution env injector)` to the list in the sentence's existing style.
2. Layout tree (around line 150): change `<- opencode plugins (caveman mode injector, session-compact compaction tool)` to `<- opencode plugins (caveman mode injector, session-compact compaction tool, attribution env injector)` (same replacement string as the AGENTS.md tree edit in Step 2).

Grep anchors: `grep -n "plugins/caveman" STANDARDS.md` finds both spots.

- [ ] **Step 2: Update AGENTS.md**

Three edits, exact old strings:

1. Stack sentence: change `and two minimal opencode plugins (`plugins/caveman/index.js`, caveman mode injector; `plugins/session-compact/index.js`, event-based session compaction tool; node stdlib only, no dependencies)` to `and three minimal opencode plugins (`plugins/caveman/index.js`, caveman mode injector; `plugins/session-compact/index.js`, event-based session compaction tool; `plugins/attribution/index.js`, commit attribution env injector; node stdlib only, no dependencies)`.
2. Layout tree comment: change `<- opencode plugins (caveman mode injector, session-compact compaction tool)` to `<- opencode plugins (caveman mode injector, session-compact compaction tool, attribution env injector)`.
3. Git section, the line starting `Agent attribution: agent-authored commits carry`: append after `Full rule: `STANDARDS.md`, Commit messages section.` the sentence `In this repo the trailers are tool-written: `plugins/attribution/` injects the session's agent and model as `OPENCODE_ATTRIBUTION` and `.githooks/commit-msg` appends the canonical block, replacing hand-written ones; agents need not write them.`

- [ ] **Step 3: Update opencode-install.md**

1. In the plugin registration section, after the `session-compact` auto-discovery sentence, add:

```markdown
The `attribution` plugin also follows the same auto-discovery: `bin/skillctl sync` drops it at `~/.config/opencode/plugins/attribution/index.js`. It injects `OPENCODE_ATTRIBUTION` (the canonical `Co-Authored-By` and `Agent-Role` trailer block, resolved from the session's own agent and model) into every shell command; the skills repo's `commit-msg` hook (step 9) consumes it and writes the trailers automatically.
```

2. In step 9 (git hooks), append to the hook description: `The `commit-msg` hook also rewrites agent attribution trailers for commits made through opencode sessions (env `OPENCODE_ATTRIBUTION` from the attribution plugin); human commits are untouched.`

- [ ] **Step 4: Update CHANGELOG.md**

Add to the `[Unreleased]` section, under `Added` (match the existing bullet style):

```markdown
- Added: `plugins/attribution/` injects the session's agent and model as `OPENCODE_ATTRIBUTION` into every opencode shell command; the `.githooks/commit-msg` hook strips hand-written `Co-Authored-By`/`Agent-Role` lines and appends the canonical block, so agent attribution is read from session truth instead of hand-written by agents.
```

- [ ] **Step 5: Catalog sweep**

Run: `grep -rn "session-compact" README.md agents/README.md`
Wherever a hit enumerates plugins (a list or table row naming the plugins), add a matching line or row for the attribution plugin in the same style. If a hit is prose that does not enumerate plugins, leave it. If there are no hits, nothing to do.

- [ ] **Step 6: Verify and commit**

Run: `bin/skillctl check`
Expected: no failures, exit code 0.

```bash
git add STANDARDS.md AGENTS.md opencode-install.md CHANGELOG.md README.md agents/README.md
git commit -m "docs(attribution): document automatic trailer tooling"
```

Drop `README.md agents/README.md` from the `git add` if Step 5 produced no changes. Trailer note for the commit: hand-write the trailers per STANDARDS.md as in Task 1.

### Task 4: sync, load verification, gates

**Files:**
- None inside the repo (writes only to `~/.config/opencode/plugins/` via `bin/skillctl sync`, which is outside git by the `2026-12-01-agent-config-outside-git` decision)

**Depends:** Task 1, Task 2, Task 3

**Interfaces:**
- Consumes: the plugin directory `plugins/attribution/` (Task 1), the hook (Task 2), the docs (Task 3).
- Produces: the installed plugin at `~/.config/opencode/plugins/attribution/index.js` and the verification evidence for the report. No commit (nothing changes inside the repo).

- [ ] **Step 1: Sync the plugin**

Run: `bin/skillctl sync --agent opencode`
Expected: sync output listing `plugins/attribution` among the mirrored plugins (the plugins loop mirrors every folder under `plugins/`), no errors.

- [ ] **Step 2: Confirm the drop**

Run: `test -f ~/.config/opencode/plugins/attribution/index.js && echo present`
Expected: `present`.

- [ ] **Step 3: Probe the load**

Run: `opencode plugin list 2>&1 | grep -i attribution`
Expected: a line showing the attribution plugin loaded from the auto-discovered path with no load failure. If `opencode plugin list` does not exist on v2.2.2, try `opencode plugins list`; if neither exists, record in the report that the load probe used `bin/skillctl sync --check` plus the parse gates instead, and that the definitive load check is the first commit after the next opencode restart.

- [ ] **Step 4: Run all gates**

Run: `node plugins/attribution/test.mjs && node plugins/attribution/test-hook.mjs && bin/skillctl check`
Expected: `all plugin checks passed`, `all hook checks passed`, skillctl check with zero failures. Exit code 0.

Run: `git config core.hooksPath`
Expected: `.githooks`.

- [ ] **Step 5: Record the go-live note**

No commit. The report must state: the plugin is installed but the running opencode server process predates it, so `OPENCODE_ATTRIBUTION` first appears after the next opencode restart; the first agent commit after restart is the live dogfood check (its trailers are hook-written, not hand-written). Also record the phase 2 candidate from the spec: a global `core.hooksPath` dispatcher to extend the rewrite to other repos.

## Self-review notes

- Spec coverage: plugin (Task 1), hook rewrite and region rule (Task 2), docs incl. catalog sweep and changelog (Task 3), sync, load probe, gates, go-live note (Task 4). Spec non-goals map to absent tasks by design (no global hooks dispatcher, no template changes, no Claude Code support, no validation of human commits, no state files).
- Parallel readiness: Task 1 and Task 2 have disjoint file sets and `Depends: none`; they run in one wave. Task 3 needs both; Task 4 needs all three.
- The awk program never includes paragraph 1 (the subject) in the trailer region, which is what keeps Conventional Commits subjects from being treated as trailer-shaped lines.

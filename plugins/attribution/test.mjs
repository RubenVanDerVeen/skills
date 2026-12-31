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

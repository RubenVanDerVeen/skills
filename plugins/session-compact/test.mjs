// Smoke test for the session-compact plugin (node stdlib only).
// Builds a fake plugin context, captures the tool registered through
// ctx.tool.transform, and checks that execute calls session.compact with the
// tool context's sessionID. Hermetic: no opencode, no network, no filesystem.
// opencode v2 requires an object result from execute (it runs "output" in it),
// so the replies are asserted as { content: "<text>" }.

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

// v2 result shape: an object carrying the reply text under "content"
function isContent(result) {
  return (
    typeof result === "object" &&
    result !== null &&
    "content" in result &&
    typeof result.content === "string"
  )
}

// setup registers exactly one tool named compact_session
await plugin.setup(makeCtx(okSession))
report("registered", added.length === 1 && added[0].name === "compact_session")

// execute: compact called with the tool context's sessionID, queued reply
const queued = await added[0].execute({}, { sessionID: "ses_test" })
report("compact-called", compactCalls.length === 1 && compactCalls[0].sessionID === "ses_test")
report("queued-reply", isContent(queued) && queued.content.includes("Compaction queued"))

// missing sessionID: skip reply, no extra compact call
const skipped = await added[0].execute({}, {})
report("skip-no-sessionid", isContent(skipped) && skipped.content.includes("skipped") && compactCalls.length === 1)

// compact rejecting: fail-soft error reply, no throw
const addedBefore = added.length
await plugin.setup(makeCtx({ compact: () => Promise.reject(new Error("boom")) }))
report("second-registration", added.length === addedBefore + 1)
const failed = await added[added.length - 1].execute({}, { sessionID: "ses_fail" })
report("fail-soft", isContent(failed) && failed.content.includes("Compaction failed") && failed.content.includes("boom"))

// empty or missing context: setup is a no-op, nothing throws
await plugin.setup(undefined)
await plugin.setup({})
report("empty-ctx", true)

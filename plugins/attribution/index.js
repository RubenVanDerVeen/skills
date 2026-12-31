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

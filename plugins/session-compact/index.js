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
          // opencode v2 requires an object result (it runs "output" in result);
          // { content: text } is the plain-text shape. Never return a bare string.
          execute: async (input, context) => {
            try {
              const sessionID = context && context.sessionID
              if (!sessionID) {
                return { content: "No sessionID in tool context; compaction skipped. Continue without compaction." }
              }
              await session.compact({ sessionID })
              return { content: "Compaction queued: it runs before the next model call. Re-read state files from disk before continuing." }
            } catch (error) {
              const message = error && error.message ? error.message : String(error)
              return { content: `Compaction failed: ${message}. Continue without compaction.` }
            }
          },
        })
      })
    } catch {
      // never break a session over this plugin
    }
  },
}

# Build agent overrides the opencode built-in by same ID

- Date: 2026-12-16
- Status: active
- Source: `docs/artifacts/features/build-agent/2026-12-16-build-agent-report.md` (spec: `docs/artifacts/features/build-agent/2026-12-16-build-agent-design.md`)

## Choice
`agents/build.md` overrides the opencode built-in `build` agent by identical ID (the deploy is glob-based, so no mapping entry is needed). The file is V1 frontmatter wholesale (never mixed with V2 fields), `mode: primary`, `model: zai-coding-plan/glm-5.3` with `variant: high` (a dispatch-heavy top agent; implementation lands in the MiniMax-pinned executors, per the model routing decision), `steps` omitted (interactive primary agent, planner precedent), `tools: "homelab*": false` (mandatory for every agent per the roster maintenance note), and `permission: skill: "*": allow` with no skill denylist. The cost of no denylist is startup context (skill descriptions dominate it), accepted deliberately. The body routes recon to `explore`, implementation to `executor` (independent tasks concurrently, dependent tasks serially), and true one-liners to direct edits by the agent.

## Alternatives rejected
- Spec approach C: route direct requests through the planner quick path instead of a new agent: the user wants build to skip spec and plan by default; work that needs that pipeline is a planner request by definition.
- A skill denylist for the build agent: the user chose unrestricted skills; the startup-context saving was judged smaller than the flow's value.
- A different agent ID (a new `build-primary` alongside the built-in): leaves the default primary agent unconfigured for direct requests, which is the case the feature exists to fix.
- `steps` set on the build agent: an interactive primary agent is user-driven; the planner precedent omits it.

## Revisit when
The opencode built-in `build` agent changes ID or gains a config file that outranks the repo definition, or the GLM 5.3 pin at the dispatching top is revisited, or the unrestricted-skills choice starts costing more context than the flow saves.

# Existing CLIs reach agents through a skill, not a new MCP server

- Date: 2026-11-29
- Status: active
- Source: `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-report.md` (spec: `docs/artifacts/features/opencode-wiki-search/2026-11-29-nas-index-skill-design.md`)

## Choice
When agents need a capability that already exists as a CLI, the wiring is a global skill that documents invocation and the output contract and calls the CLI as-is. First instance: `skills/nas-index/SKILL.md` exposes the existing `nas-index` FTS5 search (vault notes, session summaries, workspace artifacts) to every opencode session, deployed with `bin/skillctl sync --agent opencode`. No MCP server, no venv, no registration, no new tool code.

## Alternatives rejected
- MCP server wrapping the CLI: a new server process, a venv, and machine-local registration, for zero agent-facing benefit over a skill; Hermes parity was already skill-shaped.
- Extending the homelab MCP with a vault-search tool: couples a personal-knowledge capability to an infra-scoped MCP and adds registration surface.
- A new tool wrapper inside this repo: the repo is content-only by principle; tool code would break that for no gain.

## Revisit when
A capability needs structured tool semantics beyond plain CLI invocation (parameter schemas the agent must discover, streaming, auth negotiation), or a target harness lacks skill-level instruction injection. Then an MCP server earns its registration cost.

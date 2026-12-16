# Choices entries only where the project already follows the convention

- Date: 2026-12-16
- Status: active
- Source: `docs/artifacts/features/build-agent/2026-12-16-build-agent-report.md` (spec: `docs/artifacts/features/build-agent/2026-12-16-build-agent-design.md`, user decision 2)

## Choice
The build agent writes choices entries only when the target project already follows the convention: a `docs/artifacts/choices/` directory exists, or the project's `AGENTS.md` declares the convention. In a project without it, the agent records its decisions as a Decisions section in the final chat summary instead of creating a registry the project never adopted.

## Alternatives rejected
- Always write `docs/artifacts/choices/` entries: it plants a process artifact tree in projects that never asked for one, and the entries would sit unread.
- Always use a Decisions section in the summary: it drops the durable cross-feature record in the repos that do keep one, where the planner greps it before locking decisions.
- Ask the user per project whether to keep a registry: an extra prompt on every build session for a convention the project already declares or already shows.

## Revisit when
The build agent learns to bootstrap the registry in projects that lack it, or the artifacts convention drops the "only where the project follows it" premise.

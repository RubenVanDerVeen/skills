# Build agent ships without a backing skill and without a slash command

- Date: 2026-12-16
- Status: active
- Source: `docs/artifacts/features/build-agent/2026-12-16-build-agent-report.md` (spec: `docs/artifacts/features/build-agent/2026-12-16-build-agent-design.md`)

## Choice
The build flow lives entirely in the agent body (`agents/build.md`, 28 lines against the ~65-line ceiling). No backing skill folder (`skills/build-flow/`) and no slash command are created for it, so no skill catalog row, no `## Commands` section, and no new command file are owed anywhere.

## Alternatives rejected
- Spec approach B: `agents/build.md` plus a backing skill: adds a skill folder and three more catalog surfaces (README, AGENTS.md, opencode-install) to carry content that fits in roughly 60 lines. YAGNI.
- A `/build` slash command: the build agent is invoked directly as a primary agent (agent picker), not through a command; a command would add a second entry point for the same flow plus another sync surface.

## Revisit when
The agent body outgrows the line ceiling (then a backing skill carries the detail), or the flow grows an explicit entry point users invoke by name (then a command earns its keep).

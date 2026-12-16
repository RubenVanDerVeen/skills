# The build agent never commits autonomously

- Date: 2026-12-16
- Status: active
- Source: `docs/artifacts/features/build-agent/2026-12-16-build-agent-report.md` (spec: `docs/artifacts/features/build-agent/2026-12-16-build-agent-design.md`, user decision 1)

## Choice
The build agent never commits on its own. When the work is done it summarizes what changed, what was verified, and which decisions were taken, then prompts the user with a proposed Conventional Commits message (`Commit? Proposed: <type>(<scope>): <description>`) and follows the project's branch rules. A commit happens only on explicit approval, with the project's attribution trailers where defined. The agent never pushes and never opens a PR. The planner pipeline stays the only autonomous-commit exception, as `AGENTS.md` already states for spec and plan driven work.

## Alternatives rejected
- Let the build agent commit on completion (like the plan executors do): the user reviews the dirty working tree before the commit lands; an autonomous commit would take that decision away.
- Let the build agent push or open a PR: the shipper tail belongs to the planner flow; the build flow has no PR, tag, or release machinery.
- Prompt for approval only after pushing: the prompt exists precisely to gate the commit.

## Revisit when
The user asks for autonomous commits from the build agent (then the `AGENTS.md` commit rule and this record change together), or the build flow gains a shipper tail of its own.

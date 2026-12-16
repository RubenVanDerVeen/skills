# Custom build agent (override of the built-in OpenCode build agent)

- Date: 2026-12-16
- Source: user request in a /full-cycle planner session (intake questions answered 2026-12-16)

## Problem

The built-in OpenCode `build` agent is the default primary coding agent but knows nothing about this environment's flows. It reads and edits files directly instead of delegating, hands no code-standardization context to implementers, records no decisions, and does not follow the user's commit rule. Spec and plan driven requests already have the planner pipeline; direct build requests (features, fixes, refactors that skip spec and plan) currently fall back to unconfigured base behavior.

## Goals

1. Override the built-in `build` agent by ID: new file `agents/build.md` in this repo, deployed globally by `bin/skillctl sync` to `~/.config/opencode/agents/` (glob-based, no mapping entry needed; same ID overrides the built-in).
2. Default delegation flow: recon to the `explore` subagent, implementation to `executor` subagents, dispatched in parallel when tasks are independent.
3. Every code-change executor brief carries a `**Load:**` block citing the `code-standardization` skill and the exact reference parts to read, chosen from the skill's `## What to load when` map by the languages the recon found.
4. Decisions documented like the planner flow: `docs/artifacts/choices/` entries (template from `skills/rubens-project-standardization/references/artifacts.md`, `index.md` updated in the same write pass) when the project follows the convention; a Decisions section in the final chat summary otherwise.
5. No spec, no plan, no execution report, no structure review by default. That machinery belongs to the planner pipeline.
6. Prompt the user for a commit when work is done; never commit autonomously; never push; never open PRs.

## Non-goals

- No spec or plan generation, no approval gates (the user would run the planner otherwise).
- No PR, tag, or release tail (the shipper belongs to the planner flow).
- No reviewer or lazy-dev gates around its own dispatches.
- No new skill folder and no new slash command (the flow fits inside an agent body under the line ceiling).

## User decisions (2026-12-16)

1. **Commits:** never autonomous. When work is done the agent prompts the user with a proposed Conventional Commits message; the commit happens only on explicit approval. The planner pipeline stays the only autonomous-commit exception.
2. **Non-standardized projects:** graceful skip. Choices entries only where `docs/artifacts/choices/` already exists or the project's AGENTS.md declares the convention; otherwise decisions go into the final chat summary only.
3. **Trivial edits:** true one-liners are edited directly by the build agent; anything task-sized or multi-file goes to executors.

## Approaches considered

### A. Single `agents/build.md` override, lean V1 body (chosen)

One agent file, V1 frontmatter matching the rest of the roster, dense body inside the ~65-line ceiling. Catalog rows in the four files that list agents. Runtime rules live in the agent definition itself, per the lean-context split-ownership decision.
- Pro: one file, no new surfaces, matches every existing roster convention.
- Con: the flow must compress; the body stays dense.

### B. `agents/build.md` plus a backing skill (`skills/build-flow/`)

The agent body stays minimal and loads a skill carrying the detailed flow.
- Rejected: adds a skill folder plus three more catalog surfaces (README, AGENTS.md, opencode-install) to carry content that fits in roughly 60 lines. YAGNI.

### C. Route direct requests through the planner quick path

No new agent; direct requests classify as quick fixes in `/full-cycle`.
- Rejected: the user explicitly wants build to skip spec and plan by default; work that needs that pipeline is a planner request by definition.

## Design

### File and frontmatter

`agents/build.md`, V1 format wholesale (roster convention; opencode auto-translates V1; a file must never mix V1 and V2 fields):

- `description:` primary coding agent for direct build requests; dispatches explore and executor; records choices; prompts for commits; routes spec or plan driven requests to the planner. Roughly three lines, agent-picker trigger text.
- `mode: primary` (replaces the built-in default TUI agent; the same-ID override applies).
- `color: #3B82F6`.
- `model: zai-coding-plan/glm-5.3`, `variant: high` (planner economics: a dispatch-heavy top agent; implementation lands in the MiniMax-pinned executors, per the model routing decision).
- `steps:` omitted (interactive primary agent; the user drives the turns; planner precedent).
- `tools:` `subagent` allowed; `"homelab*": false` (mandatory for every agent, agents/README.md maintenance note).
- `permission:` mirror the exact homelab deny pattern the roster uses (tools entry plus the matching permission entries, copied from an existing agent file); `skill: "*": allow` with no denies (the user chose unrestricted skills); no subagent restrictions; no path scoping (a coding agent edits code).

Trade-off accepted: no skill denylist costs startup context (skill descriptions dominate it), but the user explicitly chose unrestricted.

### Body flow (dense, roughly 55 lines, roster prose style)

1. Role opener: the build agent implements direct requests without spec or plan; spec or plan driven work belongs to the planner, say so and stop.
2. Intake: classify the request; ask clarifying questions interactively when genuinely ambiguous.
3. Recon: any multi-file reading or web research dispatches `explore`; the agent's own window stays for repo context docs (AGENTS.md, README.md) only.
4. Task split: independent tasks dispatch executors in parallel; dependent tasks serially; true one-liners are edited directly.
5. Executor briefs (point, never paste, roughly 30-line cap): target files; the task; one verification command copied from the project's AGENTS.md; a `**Load:**` block (skill `code-standardization`, the exact `references/<file>.md` parts from the `## What to load when` map); a hard no-commit override (leave the working tree dirty; changelog `[Unreleased]` entry and version bump as plain file edits when the project's conventions require them, since the user commits after review); a scope-creep stop (report back, never expand).
6. A code-change brief without a code-standardization Load block is a process failure; docs-only tasks skip the block.
7. Verification: relay executor evidence verbatim; re-run the verification command only on doubt; never claim done without evidence (verification-before-completion is loadable).
8. Decision recording: when a non-obvious choice was made (an approach picked over alternatives, a dependency added, an interface or schema change, a convention deviation, a prior decision superseded), write a choices entry per the artifacts.md template with `Source: build session YYYY-MM-DD, no plan (build-agent flow)`, updating `index.md` in the same pass; only when the project has the convention; otherwise a Decisions section in the final summary. This amends the documenter single-writer decision (see below).
9. Close: summarize what changed, what was verified, which decisions were taken; then prompt the user to commit with a proposed Conventional Commits message, following the project's branch rules (single-commit fix on the current branch; multi-commit work on a feature branch per Conventional Branch). Commit only on explicit approval, with the project's attribution trailers; never push, never PR.
10. Escape hatches (allowed, non-default): `oracle` on repeated verification failures; `reviewer` on request; any skill; the `general` agent; direct multi-file edits only when delegation clearly costs more than it returns.

### Decision-record amendment

`2026-09-24-documenter-single-writer-decision.md` makes the documenter subagent the only writer of the choices registry. The build agent becomes a second writer, scoped to build-session close-outs, using the artifacts.md template verbatim (registry consistency is preserved by the template mandate, not by the single writer). The documenter stays the sole writer at plan close-outs and flips the old entry's status line at this feature's close-out (supersede convention, never delete).

### Catalog updates (four files, seven edit sites, same commit as the agent file)

1. `agents/README.md`: new row in `## The set` (Agent | Mode | Model | Role | Denied); mention in the dispatch-graph paragraph.
2. Root `AGENTS.md`: the `agents/` tree comment (refresh its stale enumeration to the current roster while adding `build`) and the agent-definitions paragraph enumeration.
3. Root `README.md`: the agent paragraph and the tree comment.
4. `opencode-install.md`: the `opencode debug agents` verify list gains `build`.

### Deployment and validation

`bin/skillctl sync` copies `agents/build.md` to `~/.config/opencode/agents/build.md` automatically. Validate with `opencode debug agents` (must list `build`, mode primary, no parse warnings); restart opencode to load it. Sync targets stay outside git per the agent-config-outside-git decision; this repo holds the source of truth only.

## Constraints carried from docs/artifacts/choices/

- Agent body inside the ~65-line ceiling (2026-12-01 lean-context-split-ownership).
- Dispatch prompts point, never paste; roughly 30-line cap (same decision).
- V1 frontmatter wholesale; never mix with V2 fields (opencode migrate rule; roster convention).
- `"homelab*": false` in tools for every agent (agents/README.md maintenance note).
- Model routing: GLM at the dispatching top, MiniMax in the executors (2026-12-01 minimax-flash-pin-kept).
- code-standardization selective loading via the `**Load:**` block plus the skill's `## What to load when` map (2026-12-16 code-standardization-single-skill-loading).
- Documenter single-writer amendment as above (2026-09-24).
- This repo is unversioned: no bump, no tag for the change itself (2026-12-01 skills-repo-unversioned).
- Agent config outside git: deploy via sync, validate via `opencode debug agents` (2026-12-01 agent-config-outside-git).
- No em-dashes anywhere in repo files (AGENTS.md body rules; `bin/skillctl check` rule C1).

## Verification plan

1. `bin/skillctl check` reports clean (rule C1 covers `agents/*.md`).
2. `wc -l agents/build.md` shows the body inside the ceiling.
3. `bin/skillctl sync` runs, then `~/.config/opencode/agents/build.md` exists.
4. `opencode debug agents` lists `build` with mode primary and no warnings.
5. Grep over the four catalog files confirms every roster site mentions `build`.

## Open items

None. The GLM model pin and the self-write choices mechanism are revisitable decisions; the documenter records both at close-out.

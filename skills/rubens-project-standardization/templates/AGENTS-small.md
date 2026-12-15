# <Project Name>: Agent Notes

Context for AI coding agents that follow the agents.md convention (opencode, Codex, Cursor, Aider, GitHub Copilot, Hermes, etc.) working on this repo. Claude Code requires the `CLAUDE.md` shim at the repo root that imports this file; the skill `project-standardization` ships `templates/CLAUDE.md` for that. Loaded automatically each session. Start here.

## What this is

<2–3 sentences. What the project does, the stack, the user persona. Mention the primary OS / target if relevant.>

## Stack

- **<Framework>**: <one-line role>.
- **<Language>:** <version, key idioms / features used>.
- **<Build tool / package manager>**: <name + version pin if relevant>.

## Critical conventions

<The non-obvious things an agent will get wrong without being told. Examples:>

### <Convention area 1>

- <Rule>.
- <Rule>.

### <Convention area 2>

- <Rule>.

## Adding features, modules, or components

When you add a new feature, module, component, or skill, update every catalog or table that lists the existing set in the same commit. Fill the list below at bootstrap with the actual catalogs in this project.

- `<catalog-file>`: <what it lists>
- `<catalog-file>`: <what it lists>

Red flags (any one = stop and fix before committing):

- The new item is in the source tree but not in any catalog above.
- The user had to remind you to update a doc.
- Two catalogs disagree (one has the new entry, another does not).

## Build environment

<Only if the build is non-standard. Most projects can skip this section. Otherwise: required tools, PATH gotchas, OS-specific notes.>

## Git & workflow

- Repo: <url>
- **No commit/push without explicit user instruction.** Default: every commit waits for the user.
- **Carve-out: spec/plan-driven development and execution.** When the user has approved both a spec and a plan that references it (both under `docs/artifacts/features/<feature>/`), and the agent is currently executing that plan, the agent commits on its own volition at the boundaries the plan specifies (typically per task or per phase). Outside an approved plan, the default rule applies.
- **Default to a feature branch for features.** Use `<type>/<scope>` per Conventional Branch 1.1.0 (`feat/<scope>`, `fix/<scope>`, `chore/<scope>`; see `STANDARDS.md`) for features, modules, and non-trivial changes. Small fixes (typos, single-line tweaks, dep bumps, docs-only edits) can land directly on the default branch. Plan execution follows the same default: each plan runs in its own branch, cut from the latest default branch at plan start. The user can always say otherwise.
- Commit messages: Conventional Commits 1.0.0 (`<type>(<scope>): <description>`).
- Agent attribution: agent-authored commits carry `Co-Authored-By: <provider>/<model>` (model slug) and `Agent-Role: <role>` trailers naming what actually made the change; human-only commits carry none. Full rule: `STANDARDS.md`, Commit messages section.
- Commits are enforced by a tracked `commit-msg` hook (`.githooks/commit-msg`); activate per clone with `git config core.hooksPath .githooks`. Bypass: `git commit --no-verify`.
- **Bundle related changes into a single commit.** One logical change = one commit; never commit/push per tweak.
- After bootstrap, the standing verification command is `stdctl check` (exit 0 clean; tool source: `~/projects/Tools/stdctl`, symlinked at `~/.local/bin/stdctl`).
- <Any other project-specific rules: branch model, hooks, signing.>

### Versioning

<!--
For shipped-software projects (Tauri apps, CLIs, libraries, installers): uncomment the block below and fill it in. Skip for sub-projects versioned through a parent. During 0.x, `0.X+1.0` MAY break, `0.X.Y+1` is backwards-compatible only.
-->

<!--
- **Canonical source:** <one file + field, e.g. `src-tauri/tauri.conf.json` -> `version`>
- **Sync targets** (must mirror canonical source in every release commit): <e.g. `src-tauri/Cargo.toml`, `package.json`>
- **Policy:** SemVer 2.0.0. Decision table + release-cut recipe: `references/versioning.md` in the `project-standardization` skill.
- **Trigger:** plan execution appends to `[Unreleased]` in `CHANGELOG.md`. At plan close-out the documenter ship-bumps the version when the branch carries feat/fix commits and this section declares a canonical source. Tagging a release stays deliberate, user-invoked.
- **Last release:** <tag + date, e.g. `v0.3.0` - `2026-08-02`>
-->

## Artifacts

Specs, plans, multi-plan outlines/manifests, and reports live under `docs/artifacts/features/<feature>/`; reviews live in `docs/artifacts/reviews/` (flat log). Filename: `YYYY-MM-DD-<topic>-<type>.md`, suffix signals type (`-design` spec, `-plan`, `-outline`, `-manifest`, `-report`, `-review`, `-audit`). When delegating to superpowers (`brainstorming`, `writing-plans`) or GSD, name the canonical path (`docs/artifacts/features/<feature>/...`) instead of the framework default (`docs/superpowers/...`, `.planning/...`); both frameworks accept the override. A `docs/superpowers/`, `.planning/`, or other framework-native directory should never land in this repo. If one does, `git rm` it.

<!--
## On-demand Context

Only when .agents/ exists: private information, or content past the AGENTS.md budget.
.agents/ is gitignored by default; the table carries filenames only, content stays local.
Delete this block when the directory does not exist.

| File | Purpose |
|------|---------|
| `.agents/<file>.md` | <what it covers> |
-->

## Knowledge graph (graphify)

<!-- Keep this section whenever `graphify-out/graph.json` exists (any tier, including small). Delete only when there is no graph. -->

`graphify-out/` holds a queryable code graph (refreshed by a post-commit hook; AST-only, no LLM).
**If `graphify-out/graph.json` exists, query it BEFORE grep/glob/Read** for any architecture,
cross-file, "what touches X", or "how does X work" question: `graphify query "<question>"`
(~1–2K tokens, budget-capped; grep output gets re-billed on every later prompt). Name a concrete
file or symbol. `graphify explain "<Node>"` for one symbol; `GRAPH_REPORT.md` = overview only.
Stale graph → `graphify update .` (~30 s, no LLM). If the `graphify` skill is available, load it
for the query/path/explain flow.

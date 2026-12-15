# <Project Name>: Agent Context

## Overview

<2–3 sentences: what this project is, the stack, the user persona.>

## Key Facts

<Bullets of non-obvious facts an agent needs as baseline. IPs, URLs, conventions, constraints, version pins.>

- **<Fact>:** <value>
- **<Fact>:** <value>
- **<Fact>:** <value>

## Git & Workflow

- Repo: <url>
- **No commit/push without explicit user instruction.** Default: every commit waits for the user.
- **Carve-out: spec/plan-driven development and execution.** When the user has approved both a spec and a plan that references it (both under `docs/artifacts/features/<feature>/`), and the agent is currently executing that plan, the agent commits on its own volition at the boundaries the plan specifies (typically per task or per phase). Outside an approved plan, the default rule applies.
- **Default to a feature branch for features.** Use `<type>/<scope>` per Conventional Branch 1.1.0 (`feat/<scope>`, `fix/<scope>`, `chore/<scope>`; see `STANDARDS.md`) for features, modules, and non-trivial changes. Small fixes (typos, single-line tweaks, dep bumps, docs-only edits) can land directly on the default branch. Plan execution follows the same default: each plan runs in its own branch, cut from the latest default branch at plan start. The user can always say otherwise.
- Commit messages: Conventional Commits 1.0.0 (`<type>(<scope>): <description>`).
- Agent attribution: agent-authored commits carry `Co-Authored-By: <provider>/<model>` (model slug) and `Agent-Role: <role>` trailers naming what actually made the change; human-only commits carry none. Full rule: `STANDARDS.md`, Commit messages section.
- Commits are enforced by a tracked `commit-msg` hook (`.githooks/commit-msg`); activate per clone with `git config core.hooksPath .githooks`. Bypass: `git commit --no-verify`.
- **Bundle related changes into a single commit.** One logical change = one commit; never commit/push per tweak.
- Changelog: Keep a Changelog 1.1.0, grouped by release / milestone.
- After bootstrap, the standing verification command is `stdctl check` (exit 0 clean; tool source: `~/projects/Tools/stdctl`, symlinked at `~/.local/bin/stdctl`).
- <Any project-specific git rules.>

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

## Knowledge graph (graphify)

<!-- Keep this section whenever `graphify-out/graph.json` exists (any tier). Delete only when there is no graph. -->

`graphify-out/` holds a queryable code graph (refreshed by a post-commit hook; AST-only, no LLM).
**If `graphify-out/graph.json` exists, query it BEFORE grep/glob/Read** for any architecture,
cross-file, "what touches X", or "how does X work" question: `graphify query "<question>"`
(~1–2K tokens, budget-capped; grep output gets re-billed on every later prompt). Name a concrete
file or symbol. `graphify explain "<Node>"` for one symbol; `GRAPH_REPORT.md` = overview only.
Stale graph → `graphify update .` (~30 s, no LLM). If the `graphify` skill is available, load it
for the query/path/explain flow.

## <Central Reference Table>

<One table: services, endpoints, components, VMs, modules. Slim version only; full detail in the on-demand subdirectory.>

| Column 1 | Column 2 | Column 3 |
|----------|----------|----------|
| <row>    | <row>    | <row>    |

## Auto-loaded on-demand files

<!--
List the few on-demand files that should be loaded every session. Tool-specific syntax varies; substitute the syntax your active agent recognises (some agents use `@path`, some auto-load by reference). The goal is "few enough to stay in budget, important enough to be present".
-->

@.agents/<auto-loaded-file>.md
@.agents/<auto-loaded-file>.md

## On-demand Context

<!-- Read on demand (not auto-imported). Tool-specific path: most tools read .agents/<file>.md automatically when mentioned; some agents need an explicit @path import. `.agents/` is gitignored by default: this table carries filenames only, the content stays machine-local. -->

| File | Purpose |
|------|---------|
| `.agents/<topic>.md` | <what it covers> |
| `.agents/<topic>.md` | <what it covers> |
| `.agents/<domain>/<sub>.md` | <what it covers> |

<!--
Additional on-demand files (one-line purposes):
  - .agents/<file>.md: <purpose>
  - .agents/<file>.md: <purpose>
-->

## Adding features, modules, or components

When you add a new feature, module, component, or skill, update every catalog or table that lists the existing set in the same commit. Fill the list below at bootstrap with the actual catalogs in this project.

- `<catalog-file>`: <what it lists>
- `<catalog-file>`: <what it lists>

Red flags (any one = stop and fix before committing):

- The new item is in the source tree but not in any catalog above.
- The user had to remind you to update a doc.
- Two catalogs disagree (one has the new entry, another does not).

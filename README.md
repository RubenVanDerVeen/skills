# skills

Personal agent environment for AI coding agents that follow the [agents.md](https://agents.md) convention (opencode, Claude Code, Codex, Cursor, Aider, GitHub Copilot, Hermes, etc.): skills, slash commands, opencode agent definitions, and plugins in one repo.

Skills live under `skills/` as `<name>/SKILL.md`, slash commands under `commands/`, agent definitions under `agents/`, and opencode plugins under `plugins/`. The top level holds repo-level docs (this README and the install guide).

## Skills

| Skill | What it does |
|---|---|
| [`academic-writing-pro`](./skills/academic-writing-pro/SKILL.md) | Academic writing checks and drafting. FOCSI tone, sentence construction, quoting and plagiarism rules, IEEE citations, lint script. Slash command: `/academic-check`. |
| [`altium-pro`](./skills/altium-pro/SKILL.md) | Altium Designer knowledge base. PCB rooms, polygon pours, design rules, query snippets, troubleshooting log. |
| [`brainstorming`](./skills/brainstorming/SKILL.md) | Design-first gate for creative work. Batched questions, 2-3 approaches, spec at `docs/artifacts/features/`. |
| [`caveman`](./skills/caveman/SKILL.md) | Terse-output levels (lite/full/ultra plus wenyan variants), auto-clarity carve-outs, /caveman switching, six /caveman-* commands. |
| [`code-standardization`](./skills/code-standardization/SKILL.md) | Source-code structure standard. Formatter/linter/hooks per language, naming, module organization, architecture/dependency boundaries. Multi-language (Python, TS/JS, C/C++, Go, Rust), flat (one standard). Also declaration and member ordering, comments policy, naming vocabulary, Rust API guidelines. Sister to `project-standardization`. |
| [`deep-research`](./skills/deep-research/SKILL.md) | End-to-end research pipeline: intake, parallel gather (arxiv + web + own vault), synthesized dossier with citations, then brainstorm or Typst draft. Hermes research profile. |
| [`drawio-pro`](./skills/drawio-pro/SKILL.md) | Personal draw.io style. Pastel grouped containers, BPMN flowcharts, light-grey legend boxes. |
| [`inventree-naming`](./skills/inventree-naming/SKILL.md) | InvenTree part naming convention. Dash-separated names, sentence case, ×/⌀ symbols, description structure with feature flags, per-category formats (fasteners, bearings, connectors, switches, dev boards, power modules, motors, displays, tools). |
| [`multi-plan-orchestration`](./skills/multi-plan-orchestration/SKILL.md) | Coordinator skill for too-large tasks: splits a brainstorm into foundation + N parallel sub-plans. Decomposition outline, scope-slip handling, manifest with per-agent dispatch prompts. Delegates to `brainstorming` + `writing-plans`. Slash command: `/multi-plan`. |
| [`nas-index`](./skills/nas-index/SKILL.md) | Personal vault retrieval: full-text search (SQLite/FTS5, bm25 plus backlink boost) over wiki, research and journal notes plus agent session summaries and workspace artifacts, via the `nas-index` CLI. |
| [`note-syntax`](./skills/note-syntax/SKILL.md) | Full .md note-writing syntax containing my own custom syntax. Usable in [`Klad`](https://github.com/RubenVanDerVeen/klad): YAML frontmatter, wikilinks, `{N%}` image sizing, file embeds, `columns`/`plot`/`mermaid` fences, KaTeX math. Cheatsheets per topic. |
| [`ponytail`](./skills/ponytail/SKILL.md) | Forces the laziest solution that works: YAGNI ladder, standard library before custom code, minimal output. Lens for the lazy-dev plan gate. |
| [`pr-description`](./skills/pr-description/SKILL.md) | Standardized description for agent-created PRs. Conventional Commits title line plus Problem, What changed and why, Verification, Choices, Docs sections. |
| [`release-description`](./skills/release-description/SKILL.md) | Standardized body for release descriptions: the `chore(release): vX.Y.Z` commit body, the `git tag -a` annotation, and GitHub or GitLab Release notes. One template, three copy sites: Summary, Highlights, Breaking changes, Internal, Full changelog. |
| [`rubens-project-standardization`](./skills/rubens-project-standardization/SKILL.md) | Universal project bootstrap. `AGENTS.md` convention, kebab-case paths, ISO 8601 dates, Conventional Commits, Keep a Changelog. Three tiers (small/medium/large). |
| [`skill-harvest`](./skills/skill-harvest/SKILL.md) | Mines recent opencode sessions for repeated corrections and skill gaps; report, approve, apply. Slash command: `/harvest`. |
| [`stop-slop`](./skills/stop-slop/SKILL.md) | Removes AI writing patterns from prose: banned phrases, structural cliches, sentence rules, 5-dimension scoring below 35/50 revise. |
| [`synctool-sync`](./skills/synctool-sync/SKILL.md) | Drive the `synctool` CLI to run saved NAS sync jobs (push/pull, copy/update). Dry-run first, hard rails, never auto-runs destructive mirror. |
| [`systematic-debugging`](./skills/systematic-debugging/SKILL.md) | Hypothesis-first debugging: cheapest test first, follow evidence, fix the root cause. |
| [`typst-pro`](./skills/typst-pro/SKILL.md) | Typst helpers. Academic frontpage, IEEE templates, Dutch project layout, color tokens. |
| [`using-git-worktrees`](./skills/using-git-worktrees/SKILL.md) | Isolated worktree or plain branch before executing implementation plans. |
| [`using-superpowers`](./skills/using-superpowers/SKILL.md) | Skill discipline: invoke relevant skills before any response. Priority rules, red flags, opencode tool mapping. |
| [`verification-before-completion`](./skills/verification-before-completion/SKILL.md) | Evidence before assertions: run verification commands and confirm output before claiming done. |
| [`writing-plans`](./skills/writing-plans/SKILL.md) | Turns an approved spec into bite-sized tasks with exact paths, steps, and verification commands. Tasks cite exact skill reference files to load via an optional `**Load:**` block. |
| [`writing-skills`](./skills/writing-skills/SKILL.md) | Meta-skill for authoring and editing skills: frontmatter, body structure, verify before deployment. |

## Agents

Custom opencode agents (`build` (primary coding agent for direct requests), `planner`, `orchestrator`, `writer`, `executor`, `reviewer`, `lazy-dev` (lean-plan gate), `doc-standardizer`, `code-standardizer`, `documenter`, `shipper` (feature finish: PR, merge question, tag and release), `explore`, `oracle`, and `inventree` for InvenTree inventory sessions via the homelab MCP; see [`agents/README.md`](./agents/README.md) for the full roster) live in the top-level `agents/` directory. Per-agent skill denylists cut startup context ~2-4k tokens per session; the `build` agent ships without one (unrestricted skills by choice). Source of truth in `agents/`; copy each `agents/*.md` to `~/.config/opencode/agents/` to activate. The planner classifies small fixes at intake and routes them to a quick path: one executor with an inline brief, no spec/plan/report artifacts, landing as one commit on the default branch (`main`), no branch and no PR.

## External skills

Beyond the personal skills in this repo, several external sources are installed in the same environment. See [`external-skills.md`](./external-skills.md) for what each does and when to reach for it; install commands live in [`opencode-install.md`](./opencode-install.md).

- **graphify** - codebase knowledge graph builder
- **vercel-labs/agent-skills** - React / Next.js / React Native / web-design pack
- **open-code-review** - Alibaba's AI code-review CLI (deterministic pipeline + LLM agent)

## Install

See [`opencode-install.md`](./opencode-install.md) for the full 9-step bootstrap.

Quick version:

```
# 1. Sync skills, commands, agents, and plugins into the agent's directories
bin/skillctl sync --agent opencode
```


## Layout

```
skills/
├── README.md                                    <- you are here
├── opencode-install.md                          <- install / bootstrap
├── external-skills.md                           <- external skill catalog
├── bin/                                         <- skillctl maintenance CLI (check, sync)
├── plugins/                                     <- opencode plugins (caveman mode injector, session-compact compaction tool, attribution env injector)
├── commands/                                    <- all slash commands live here
│   ├── goal.md                                  <- /goal: iterate until verifier passes
│   ├── execute-plan.md                          <- /execute-plan: subagent-driven plan execution
│   ├── finish.md                                <- /finish: shipper subagent for PR + tag + release (full-path tail)
│   ├── full-cycle.md                          <- /full-cycle: single-pass brainstorm > spec > plan > dispatch orchestrator, quick path for small fixes as one commit on main (or handoff)
│   ├── iterate-skill.md                         <- /iterate-skill: refine a skill via subagent review loops
│   ├── harvest.md                               <- /harvest: mine sessions for skill improvements
│   ├── multi-plan.md                            <- /multi-plan: start multi-plan orchestration
│   ├── standardize.md                           <- /standardize: bootstrap or restructure a project
│   ├── standardize-code.md                      <- /standardize-code: audit code structure via code-standardization
│   ├── standardize-migrate.md                   <- /standardize-migrate: migrate an older layout
│   ├── academic-check.md                        <- /academic-check: academic writing lint
│   ├── caveman.md                               <- /caveman: switch the caveman output level
│   ├── caveman-commit.md                        <- /caveman-commit: Conventional Commits message, intent only
│   ├── caveman-compress.md                      <- /caveman-compress: compress a memory file to caveman format
│   ├── caveman-help.md                          <- /caveman-help: cheat card for the modes and commands
│   ├── caveman-review.md                        <- /caveman-review: compressed code review, one line per finding
│   └── caveman-stats.md                         <- /caveman-stats: token usage and estimated caveman savings
├── agents/                                      <- opencode agent definitions (build, planner, orchestrator, writer, executor, reviewer, lazy-dev, doc-standardizer, code-standardizer, documenter, shipper, explore, oracle, inventree)
└── skills/                                      <- all skill folders live here
    ├── drawio-pro/SKILL.md
    ├── typst-pro/SKILL.md
    ├── altium-pro/SKILL.md
    ├── deep-research/
    │   ├── SKILL.md
    │   ├── references/
    │   ├── scripts/
    │   └── templates/
    ├── inventree-naming/
    │   ├── SKILL.md
    │   └── references/formats.md
    ├── rubens-project-standardization/SKILL.md
    ├── synctool-sync/SKILL.md
    ├── multi-plan-orchestration/SKILL.md
    ├── skill-harvest/
    │   ├── SKILL.md
    │   └── references/extraction.md
    ├── pr-description/SKILL.md
    └── release-description/SKILL.md
```

## Adding a skill

See `AGENTS.md` for the full rule, in the section "Adding or modifying a skill" (catalogs, frontmatter checks, red flags). Short version:

1. `mkdir skills/<skill-name>`, add `skills/<skill-name>/SKILL.md` with frontmatter (`name`, `description`).
2. (Optional) Add a command file to the top-level `commands/` directory and a `## Commands` section to the `SKILL.md`. See AGENTS.md "Slash commands" section for format and sync.
3. Add a row to the table above and to the matching `## Current skills` table in `AGENTS.md`. Update the Layout block if you added a command.
4. Commit.

## AI assistance

- **AI involvement:** AI-driven
  <!-- human-written | AI-assisted | AI-driven | fully vibecoded -->
- **Method:** AI work is organized and professionally executed via a personal
  skill system: brainstorm > spec > plan > subagent execution > review.
  See the [skills repo](https://github.com/RubenVanDerVeen/skills) and
  [how the workflow is organized](https://github.com/RubenVanDerVeen/skills/blob/main/docs/workflows/workflow.md).
  See [sbx-flow.md](https://github.com/RubenVanDerVeen/skills/blob/main/docs/workflows/sbx-flow.md) for the Plane-to-PR runner flow.

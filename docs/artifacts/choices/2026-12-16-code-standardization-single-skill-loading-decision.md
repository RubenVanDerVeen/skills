# Single-skill code-standardization with plan-cited part loading

- Date: 2026-12-16
- Status: active
- Source: `docs/artifacts/features/code-standardization/2026-12-16-code-std-restructure-report.md` (spec: `docs/artifacts/features/code-standardization/2026-12-16-code-std-restructure-design.md`)

## Choice

`code-standardization` stays one skill: no per-language split. Selective loading runs through the optional `**Load:**` block a plan task cites (format defined in `skills/writing-plans/SKILL.md`, the plan-format home), the runtime read rule in `agents/executor.md` (read the cited files in full; resolve `<skill>/<path>` first-match against `.opencode/skills/`, the repo-root `skills/` directory, then `~/.config/opencode/skills/`), and the `## What to load when` scenario load map in the skill's own SKILL.md as the self-selection fallback when a plan is silent.

## Why

- Every additional skill frontmatter description bills every session's startup context in every project (roughly 5k of 17k startup tokens across 37 registered skills at spec time).
- Cross-language references (tooling, architecture, ordering, comment policy, naming vocabulary) have no natural home in a per-language split.
- The `code-standardizer` agent would need N skill loads to audit a multi-language diff.
- The repo's established pattern for selective loading is reference files with when-to-read tables (project-standardization tiers, note-syntax cheatsheets).
- Split ownership holds: the format rule, the runtime rule, and the self-selection map each live in exactly one home (2026-12-01-lean-context-split-ownership-decision).

## Sub-decisions recorded

- One cross-language `references/ordering.md` with per-language subsections, not five per-language files: ordering loads once for any language and the frozen 8-section per-language template stays structurally untouched.
- Separate `references/rust-api-guidelines.md`, loadable independently; rust.md keeps only the naming subset (C-CASE, conversion prefixes) plus a pointer.
- Authority-line convention: every new or edited reference section carries `Authority: <name>, <URL>` with live-verified upstreams. The fabricated "The Philosophy of Program Naming" citation was replaced with the real source: Feitelson et al., "How Developers Choose Names", IEEE Transactions on Software Engineering 48(1), 2022.
- Whitelist comment policy (judge comments by kind, not shape) replaces the contradictory zero-comment greps in the five language files. Density heuristic: when more than half the comments in a file are restatements, one quick-fix finding for the file, not per comment.
- Naming vocabulary conventions: project override at `.agents/naming.md` (or an AGENTS.md `## Naming` section), same pattern as `.agents/architecture.md`; rename discipline is one commit renaming all uses, grep-verified, no half-renames.
- Tooling harmonization: cyclomatic 10 shared target with clang-tidy cognitive complexity 30 as the C/C++ secondary check; Prettier plus ESLint prescribed with Biome named once as the all-in-one alternative; goimports over gofmt; rustfmt `reorder_imports = true` stable, `imports_granularity` nightly-only optional.

## Alternatives rejected

- Per-language skill split: startup-context cost of N more frontmatter descriptions, no home for cross-language rules, N skill loads per multi-language audit.
- Burying skill reads in task prose: `**Load:**` is the only channel for skill-part loading in a plan; prose reads are unauditable and easy to miss.
- Enforcement tooling (linter plugins) for the new ordering and comment rules: the repo stays markdown-only; the rules are agent checks.

## Revisit when

A second skill needs part-loading and generalizes the mechanism differently, or executor line-ceiling pressure forces the runtime rule out of `agents/executor.md`.

# Project standards

Human-readable summary of the standards this repository follows. Aimed at contributors who do not use an AI coding agent or the `project-standardization` skill.

For the agent-facing operating notes (when to load which reference, bootstrap checklist, etc.), see the skill itself. **This file is the human contract; the skill is the agent contract.**

---

## Stack

Two layers: formal ISO/IEC/IEEE norms and industry conventions.

| Standard / convention   | Applied here? | Used for |
|-------------------------|---------------|----------|
| ISO/IEC/IEEE 26515:2018 | <yes / no>    | Agile documentation process |
| ISO/IEC/IEEE 26514:2022 | <yes / no>    | User-documentation structure |
| ISO/IEC/IEEE 29119-3:2021 | <yes / no>   | Test plan / spec / report templates |
| ISO/IEC/IEEE 15289:2019 | <yes / no>    | Lifecycle information items (source vs deliverable) |
| ISO 10007:2017          | <yes / no>    | Configuration management |
| ISO 8601                | **yes**       | `YYYY-MM-DD` filename prefix for time-based records |
| IEEE article format     | <yes / no>    | Research articles |
| Kebab-case ASCII paths  | **yes**       | All directory and filenames |
| English structural paths | **yes**      | Dir names in English; content may be Dutch |
| Conventional Commits 1.0.0 | **yes**    | Commit messages |
| Conventional Branch 1.1.0 | **yes**    | Git branch names |
| Keep a Changelog 1.1.0  | **yes**       | `CHANGELOG.md` format |
| SemVer 2.0.0            | **yes** (when shipped) | Version numbers for releases |

Mark each row `yes` / `no` per what is actually in force here. Delete rows that do not apply.

---

## Naming rules: the floor

These apply to every file and directory.

### Kebab-case ASCII

Lowercase letters, digits, and hyphens only. No spaces, no underscores, no PascalCase, no non-ASCII characters.

```
✅ remote-controller/
✅ deployment-diagram.drawio
✅ esp32-c3-datasheet.pdf
❌ Remote Controller/
❌ Deployment_Diagram.drawio
❌ ESP32_C3_Datasheet.pdf
```

Exceptions for conventional filenames: `README.md`, `AGENTS.md`, `CLAUDE.md`, `CHANGELOG.md`, `STANDARDS.md`, `LICENSE`, `LICENSE.md`, `Makefile`, `Dockerfile`, `SKILL.md`, `Cargo.toml`, `Cargo.lock`, `package.json`, `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `pyproject.toml`, `poetry.lock`, `go.mod`, `go.sum`, `composer.json`, `tauri.conf.json`, `.release-notes.md`, `AGENTS-small.md`, `AGENTS-medium.md`, `AGENTS-large.md`, `README-ai-assistance.md`, dotfiles (any basename starting with a dot). Everything else is kebab-case. `CLAUDE.md` is a one-line shim that `@import`s `AGENTS.md` for Claude Code, which does not read `AGENTS.md` natively.

### English structural paths

Directory and file **names** in English. Document **content** may be Dutch where the deliverable requires it. Dutch acronyms that are the proper name of a deliverable (`pve`, `top`) are permitted.

### ISO 8601 date prefix

Time-based records start with the date:

```
✅ 2026-05-09-standup.md
✅ 2026-05-06-sprint-retrospective.md
❌ Standup_2026-05-09.md
❌ 09-05-2026-standup.md
```

The date must come first so sort-by-filename produces chronological order.

---

## Commit messages: Conventional Commits 1.0.0

Format: `<type>(<scope>): <description>`.

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

```
✅ feat(remote-controller): add wireless pairing
✅ fix(motor): correct current calculation
✅ docs(readme): translate to English
❌ Update stuff
❌ wip
```

Scope is the **module or component**, not the discipline. `feat(remote-controller)` not `feat(electrical)`.

Agent attribution: every agent-authored commit carries two trailers naming what made the change. `Co-Authored-By: <provider>/<model>` uses the short provider name with canonical model casing of the model that made the change, e.g. `zai/GLM-5.3`, `minimax/MiniMax-M3`, or `zai/GLM-5.3-Flash` for the Flash variant, never the long registry provider ID (e.g. `zai-coding-plan/glm-5.3-flash`). `Agent-Role: <role>` names the pipeline role that executed the change (`planner`, `orchestrator`, `executor`, `reviewer`, `documenter`, `oracle`, `explore`, or the project's own agent name). Never credit a model or role that did not produce the commit. Human-only commits carry no trailers. Trailers come last, after a blank line following the body.

Enforcement: a tracked `commit-msg` hook (`.githooks/commit-msg`) rejects non-conforming subjects. Activate once per clone: `git config core.hooksPath .githooks` (installed by the `project-standardization` bootstrap, step 9).

---

## Branches: Conventional Branch 1.1.0

Format: `<type>/<description>`. Specification: <https://conventionalbranch.org/>.

- Lowercase letters, digits, hyphens. Dots only for release versions (`release/v1.2.0`). No underscores, no spaces, no consecutive, leading, or trailing separators.
- Trunk branches (`main`, `master`, `develop`) carry no prefix.
- Spec prefixes: `feature/` (`feat/`), `bugfix/` (`fix/`), `hotfix/`, `release/`, `chore/`. Extra types mirroring Conventional Commits (`docs/`, `refactor/`, `test/`, `ci/`) are a sanctioned team extension: document any custom type here so tooling and teammates know it.

```
✅ feat/add-login-page
✅ fix/header-bug
❌ Feature/Add-Login    (uppercase)
❌ my-branch            (no type prefix)
```

---

## Changelog: Keep a Changelog 1.1.0

`CHANGELOG.md` at repo root. Grouped by version (semver) or milestone (sprint). Sections: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`.

See `CHANGELOG.md` for the current state.

## Versioning: SemVer 2.0.0

Applies when the project ships versioned releases (Tauri apps, CLIs, libraries, installers). Skip for sub-projects versioned through a parent.

- **Canonical source + sync targets**: declared in `AGENTS.md` -> `### Versioning`. All sync targets are bumped in the same commit as the canonical source.
- **Policy**: SemVer 2.0.0 strict. During 0.x, `0.X+1.0` MAY break; `0.X.Y+1` is backwards-compatible only. After 1.0, standard semver (major / minor / patch = break / feature / fix).
- **Bump trigger**: `[Unreleased]` in `CHANGELOG.md` accumulates changes during development; cutting a version is a deliberate act (rename heading + bump sources + optional tag).

Full bump decision table and release-cut recipe: `references/versioning.md` in the `project-standardization` skill. See `CHANGELOG.md` for the release history.

---

## Repository layout

<Describe the actual directory layout. For small projects, a few lines. For medium/large, the full structure tree. Example for a discipline-monorepo:>

```
project-root/
├── README.md
├── CHANGELOG.md
├── STANDARDS.md                    ← this file
├── AGENTS.md                       ← agent context file (auto-loaded)
├── mechanical/                     ← <discipline> ownership
├── electrical/                     ← <discipline> ownership
├── software/                       ← <discipline> ownership
├── .agents/                        ← on-demand agent context files (gitignored)
├── docs/
│   ├── source/                     ← editable source documents
│   ├── deliverables/               ← per-sprint exports
│   ├── components/                 ← per-component docs
│   ├── project-management/         ← SCRUM artefacts
│   └── artifacts/                  ← specs, plans, reviews
└── reference/                      ← provided, read-only material
```

---

## Source vs deliverable

One authoritative source per document. Generated artefacts (PDF, DOCX) live in `docs/deliverables/<sprint>/`, never alongside the source.

- Source files (Typst, Markdown) → `docs/source/<format>/<topic>/`.
- Generated exports → `docs/deliverables/sprint<N>-<topic>/`.

A `.docx` of a Typst-sourced document is **not** a source. It is a deliverable.

---

## Specs, plans, reviews

`docs/artifacts/` holds process meta-documents. Two top-level dirs: `reviews/` (flat log) and `features/<feature>/` (one folder per feature, flat contents, filename suffix signals type).

Per-feature artefacts (all under one folder):

- `docs/artifacts/features/<feature>/YYYY-MM-DD-<topic>-design.md`: design spec.
- `docs/artifacts/features/<feature>/YYYY-MM-DD-<topic>-plan.md`: implementation plan.
- `docs/artifacts/features/<feature>/YYYY-MM-DD-<topic>-outline.md`: decomposition outline (multi-plan topics).
- `docs/artifacts/features/<feature>/YYYY-MM-DD-<topic>-manifest.md`: dispatch manifest (multi-plan topics).
- `docs/artifacts/features/<feature>/YYYY-MM-DD-<topic>-report.md`: execution report for a completed plan.

Reviews (flat log, not per-feature):

- `docs/artifacts/reviews/YYYY-MM-DD-<topic>-review.md`: audits and reviews.
- `docs/artifacts/reviews/YYYY-MM-DD-<topic>-audit.md`: same shape, suffix variant for audits.

When a single topic produces multiple specs and plans (split flow, parallel agents), every related artefact stays inside one `features/<feature>/` folder:

- `docs/artifacts/features/<topic>/YYYY-MM-DD-<topic>-outline.md`: decomposition outline.
- `docs/artifacts/features/<topic>/YYYY-MM-DD-<topic>-manifest.md`: dispatch manifest.
- `docs/artifacts/features/<topic>/YYYY-MM-DD-<foundation>-design.md`: foundation spec.
- `docs/artifacts/features/<topic>/YYYY-MM-DD-<sp-N>-<name>-design.md`: sub-project spec.
- `docs/artifacts/features/<topic>/YYYY-MM-DD-<foundation>-plan.md`: foundation plan.
- `docs/artifacts/features/<topic>/YYYY-MM-DD-<sp-N>-<name>-plan.md`: sub-project plan.

Single-plan topics stay flat inside their feature folder. Multi-plan topics still use one feature folder; the folder is the unit of decomposition. See `references/artifacts.md`.

Each is append-only history. If a spec changes mid-implementation, edit in place + add an `## Amendments` section. Do not create a second spec for the same topic.

---

## Forbidden patterns

- No `temp/`, no `old/`, no `archive/` directories. Git history is the archive.
- No secrets in tracked files. `.env`, tokens, passwords stay out of git.
- No PascalCase or spaces in any filename. Rename on import.
- No source + generated PDF in the same directory. Source ↔ deliverables split is non-negotiable.
- No Diátaxis-style `docs/{tutorials,how-to,reference,explanation}/` as the primary structure. Evaluated and rejected.

---

## References

- Full standards-stack rationale: research paper <https://portfolio.rvdv-lab.nl/research.html?id=project-standaardenpakket-voor-het-idp-project> (local copy at `docs/research/<paper>.pdf` when present).
- Conventional Commits 1.0.0: <https://www.conventionalcommits.org/en/v1.0.0/>
- Conventional Branch 1.1.0: <https://conventionalbranch.org/>
- Keep a Changelog 1.1.0: <https://keepachangelog.com/en/1.1.0/>
- SemVer 2.0.0: <https://semver.org/spec/v2.0.0.html>
- ISO 8601 date format: <https://www.iso.org/iso-8601-date-and-time-format.html>
- `AGENTS.md` convention: <https://agents.md>

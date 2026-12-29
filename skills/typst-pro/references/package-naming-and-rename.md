# Naming a Typst package for the Universe registry, and renaming an existing one

Covers two related jobs:

- **Picking a name** for the library before it is published to Typst Universe (the `preview` namespace).
- **Renaming** an already-published/renamed package and propagating the new name through the repo, the docs, and every consumer project.

The library has been renamed twice: `academic-tools` → `typst-tools` → (pending decision as of Dec 2026) a new registry-suitable name. The rename mechanics are in `migration.md`; this file covers the *name selection* and the *registry-availability probe*.

## 1. Understand what the package actually is, before naming it

Do not name from the README headline. Read `lib.typ` and the `src/` tree and classify the package into layers, because the name should match the *dominant* layer.

The library has three layers:

| Layer | Contents | Naming implication |
|---|---|---|
| Typed content model (elembic) | `src/types/`: `requirement`, `risk`, `stakeholder`, `test-case`, `moscow-item`, `version-entry`, `author`, `metadata`, `person`, `bom`… | "types"/"data" framing, or a name evoking *structured records* |
| Document templates | `src/templates/` (`academic-frontpage`, `meetrapport`, `testplan`) + `src/standards/ieee/` | "thesis"/"paper" framing |
| Renderers + helpers | `src/renderers/`, `src/components/`, `src/utils/` (`slice-db`, `section-render`, `bom-*`, `moscow-*`, `eur`, `image-grid`) | "toolkit"/"forge" framing |

The **typed-model-plus-renderer layer is the distinctive part** and the one worth naming for. It makes the library a *document-engineering* toolkit, not a thesis template. That distinction is decisive because Universe already has **~260 thesis templates** competing for the word "thesis" (see the ecosystem snapshot below). A name like `thesis-kit` enters a crowded, saturated niche; a name evoking *corpus / record / codex* does not.

## 2. Check the Universe naming conventions

The `preview` namespace is the published registry. Read `https://github.com/typst/packages/blob/main/README.md` for the authoritative rules:

- Package name in `typst.toml` **must match** the directory name: `packages/preview/<name>/<version>/`.
- Import path is always `@preview/<name>:<X.Y.Z>`, version is mandatory, no ranges in the preview namespace.
- Namespace `local` is for un-published local installs (`{data-dir}/typst/packages/local/<name>/<version>/`).

**Naming style observed across the registry:** single evocative words dominate (`quill`, `fletcher`, `glossarium`, `cetz`, `satz`, `abntyp`, `charged-ieee`, `mtt-thesis`, `aatts`, `mastermind`). Defensive suffixes like `-typst` or `-tools` read as renames and are off-style. Institutional names often carry a prefix (`wut-thesis`, `hes-so-core`, `tudelft-tools-novanext`).

Single-word Latin/Greek names fit this ecosystem well and are unlikely to collide.

## 3. Probe name availability (the registry probe)

**The probe:** `https://typst.app/universe/package/<name>` returns **HTTP 200** if the package exists, **404** if the name is free.

```bash
for n in scholar codexa thesis academia arca praxis; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "https://typst.app/universe/package/$n")
  if [ "$code" = "200" ]; then echo "TAKEN   $n"; else echo "FREE    $n"; fi
done
```

This is fast and definitive enough to screen 30+ candidates in one shell call. Run it on a *list* of candidates, not one at a time.

**Pitfall: do not trust a guessed JSON API endpoint.** `https://packages.typst.org/preview/<name>/latest.json` returns **404 for every name**, including packages that definitely exist (`aatts` is on Universe). It looks like a working probe but silently reports everything as free. Always sanity-check the probe against a **known-taken** name (`aatts`, `lambda`, `quill`, `folio` → expect 200) and a **known-free** name before trusting a batch result. A probe that reports "everything free" is broken, not informative.

**Pitfall: `curl | python3` gets flagged.** Piping downloaded content straight into an interpreter trips the shell security scan. Parse with `jq`, or write the output to a file first and read it with `read_file`. Avoid `curl ... | python3 -c ...` in a single command.

## 4. Ecosystem snapshot (Dec 2026) for reference

Taken names relevant to an academic/engineering library, do **not** propose these:

`folio`, `quill`, `nomos`, `lumen`, `umbra`, `codex`-adjacent busy names, `aatts`, `satz`, `lambda`, `theta`, `master-piece-ntnu`, `cartao`, `wired-ieee`, `charged-ieee`, `revtyp`, `abntyp`, `afntyp`, `hes-so-core`, `tudelft-tools-novanext`, `orphan`-style short words.

Free (verified Dec 2026): `scholar`, `codexa`, `academicus`, `studium`, `scriptorium`, `arca`, `praxis`, `logos`, `episteme`, `liber`, `volumen`, `tabula`, `charta`, `scheda`, `scripta`, `compendium`, `quarto`, `thesis`, `academic`, `academia`, `dissertation`, `manuscript`, `paper`.

**Re-check availability immediately before publishing.** The registry moves; a name verified free last month may be taken.

## 5. Renaming an existing package: the full blast radius

A package rename is never just `typst.toml`. Every item below was touched by the `academic-tools` → `typst-tools` rename and will be touched again.

### In the package repo

| Location | What changes |
|---|---|
| `typst.toml` | `name = "<new-name>"` (must equal the directory name) |
| Directory layout | `packages/preview/<new-name>/<version>/` or `packages/local/<new-name>/<version>/` |
| `lib.typ` header comment | The doc comment names the import path, update it |
| `README.md` | Every `#import "@local/<old-name>:<ver>": *` example, the install-path snippet, and the layout tree |
| `CLAUDE.md` / `AGENTS.md` | Same import-path references and the "Entrypoint" line |
| `examples/*.typ` | Each example's import line |
| Repository slug | GitHub repo `EmbeddedDynamics/TypstTools` and `repository = ` in `typst.toml` |

### In consumer projects (outside the repo)

This is the part that gets missed. Grep the whole workspace for the old import before declaring the rename done:

```bash
grep -rl '@local/<old-name>:' --include='*.typ' /mnt/nas/ruben-projects/ 2>/dev/null
```

Every consumer's `main.typ`, `config/imports.typ`, `config/config-general.typ`, and each standalone subdoc carries its own import line. A partial rename leaves files that compile locally but break for the next student.

### In the installed-package directories

Both roots must be updated, or the old version stays resolvable and the rename silently half-applies:

- Windows: `%APPDATA%\typst\packages\local\<name>\<version>\`
- Linux: `~/.local/share/typst/packages/local/<name>\<version>\`

### Version strategy

Two schools, pick one and state it:

- **Version-reset** (what `academic-tools` → `typst-tools` did): bump to a fresh `0.1.x` line. Clean, but breaks every consumer's pinned version at once and forces a coordinated re-pin.
- **Version-continuation**: keep the version, change only the name. Consumers must still edit their import (the namespace+name is part of the path), so it buys little.

Either way, the *version string in the import* is a separate axis from the *name*. A rename does not require a version bump, and a version bump does not require a rename. Do them together only deliberately.

### Order of operations

1. Decide the name (availability-probed).
2. Update `typst.toml` + directory name together: they must agree.
3. Update repo docs and examples.
4. Reinstall into both local package roots under the new name.
5. Grep the workspace for the old import; update every consumer.
6. Compile one representative project in the Typst WebUI (compilation is WebUI-only for this library, there is no local Typst compiler).
7. Only then consider publishing to the `preview` namespace.

## 6. Presenting name candidates to the user

Give a **ranked shortlist with the trade-off stated**, not a flat list. For each finalist say why it fits and what it costs. Include:

- The availability status (probed, not guessed).
- Which ecosystem niche it positions the package in.
- One concrete risk (generic enough to be claimed later, awkward as a bare name, competes with an existing convention).
- A note on which layers of the library the name signals.

State explicitly what you did **not** verify (e.g. repo slug availability, local-namespace availability, whether the name is already claimed in the user's GitHub org), a name recommendation that overstates its verification is worse than one that scopes it.

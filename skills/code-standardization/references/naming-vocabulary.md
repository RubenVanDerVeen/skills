# Naming vocabulary (cross-language)

The vocabulary layer. Pairs with `references/architecture.md` (boundary layer) and each `references/<lang>.md` (per-language spelling rules). Where the per-language guides decide how a word is spelled in its language, this reference decides which word a codebase uses for a concept.

## Overview

One word per concept. One concept per word. Codebase-wide.

A concept is a thing the domain knows about: the number of items in a collection, the identity of a record, the act of bringing a resource into existence. Every identifier that names that concept uses the same word, in every file, in every language in the repo.

Two words for one concept is a finding. A repo that has `fetch_user`, `get_user`, and `retrieve_user` side by side has three words for one concept, and a reader has to guess which one is the real one. `fetchUser` next to `getUser` in TypeScript, or `count` in one module and `len` in another, is the same finding.

The rule is about words, not about casing. `user_count` in Python and `userCount` in TypeScript are one word spelled two ways. Both spellings are correct in their own language. The finding is a different word (`user_total`, `user_size`) for the same concept.

What this is not:

- Not a ban on synonyms for different concepts. `timeout` and `duration` are different concepts and may both exist. `delay` and `timeout` are the same concept and may not.
- Not a rule about strings, comments, docs, or log messages. Only identifiers: variables, functions, methods, types, fields, parameters, constants, package and module names.
- Not a naming-style guide. `snake_case` versus `camelCase` is the per-language guide's call, see `## Authority`.
- Not a lint rule. No tool in the five languages enforces concept-to-word consistency, so the code-standardizer checks it by reading and by grepping.

## The model

The model has two halves, and both halves are load-bearing.

**Same concept, same word.** Once a codebase picks a word for a concept, that word is used everywhere the concept appears.

**One word, one concept.** A word in the vocabulary is not reused for a second, unrelated concept. `payload` meaning "the body of a request" in one module and "the result of a computation" in another is a collision, even though the word is consistent with itself.

The model is grounded in naming research, notably Feitelson, Mizrahi, Noy, Ben Shabat, Eliyahu, and Sheffer in *How Developers Choose Names* (IEEE Transactions on Software Engineering 48(1), 2022): names carry meaning, and a name means something only when the same name means the same thing across the code. The operational rules below (the shape of a finding, the grep verification, the one-commit rename) are this standard's own addition, not claims from that paper.

### Identifying a concept

A concept is identified by what it is, not by how it is spelled. Two identifiers name the same concept when they would be interchangeable in the domain:

| Identifiers | Same concept? | Why |
|-------------|---------------|-----|
| `user_count`, `total_users`, `num_users` | yes | All answer "how many users". |
| `user_count`, `user_ids` | no | One is a number, the other is a list of identities. |
| `fetch_user`, `get_user` | yes | Both answer "give me the user". |
| `fetch_user`, `fetch_orders` | no | Different objects. |
| `timeout`, `deadline` | depends | Same only if the domain treats them as one. Decide it and record it. |

When two identifiers look interchangeable but the domain genuinely treats them as different, the codebase says so explicitly in its vocabulary table (see `## Project override`) instead of leaving it to inference.

### Finding shape

A concept-split finding names the concept, both words, and the places they appear:

```
finding: concept "how many users" has two words
  word A: count    (src/billing/invoice.py:42, src/billing/usage.ts:17)
  word B: total    (src/billing/summary.py:11)
  quick-fix: pick one word, rename the other in one commit
```

The code-standardizer reports one finding per concept, not one per occurrence. Reporting every occurrence turns a single decision into a wall of noise.

### The check

No formatter or linter in the five languages enforces this, so the check is a grep plus a read:

```bash
grep -rEon "\b(fetch|get|retrieve)[A-Za-z_]*" --include='*.py' --include='*.ts' --include='*.tsx' \
  --include='*.go' --include='*.rs' --include='*.c' --include='*.h' --include='*.cpp' src/
```

The grep surfaces the words that co-occur in one codebase; the agent then decides which of them name one concept. A group where two or more words appear across the tree is a candidate finding, not a verdict. The agent reads the call sites and confirms the concept before reporting.

## Convergence table

The default vocabulary for a multi-language codebase: one word per concept, spelled per language convention. The table is the recommended starting point, not the law. A project that already picked a different word for a concept records that in its own vocabulary table (see `## Project override`), and this table does not override it.

The "Rejected" column records the mapping the vocabulary decided against, so a reader about to write `len` or `new` sees why `count` or `create` won.

| Concept | Python | TypeScript / JavaScript | C / C++ | Go | Rust | Rejected |
|---------|--------|-------------------------|---------|-----|------|----------|
| how many items | `count` | `count` | `count` | `Count` | `count` | `len`, `size`, `num` |
| identity of a record | `id` | `id` | `id` | `ID` | `id` | `identifier`, `key`, `uuid` |
| bring into existence | `create` | `create` | `create` | `New` | `new` | `make`, `add`, `insert` |
| take out of existence | `remove` | `remove` | `remove` | `Delete` | `remove` | `delete`, `drop`, `destroy` |
| read one by identifier | `fetch` | `fetch` | `fetch` | `Fetch` | `fetch` | `get`, `retrieve`, `read`, `lookup` |
| read many | `list` | `list` | `list` | `List` | `list` | `query`, `all`, `enumerate` |
| search | `find` | `find` | `find` | `Find` | `find` | `search`, `lookup`, `filter` |
| change an existing thing | `update` | `update` | `update` | `Update` | `update` | `set`, `put`, `patch`, `edit` |
| switch on | `enable` | `enable` | `enable` | `Enable` | `enable` | `activate`, `turn_on`, `on` |
| switch off | `disable` | `disable` | `disable` | `Disable` | `disable` | `deactivate`, `turn_off`, `off` |
| boolean question | `is_` | `is` | `is_` | `Is` | `is_` | `has_`, `can_` only for their own questions |
| failure | `error` | `error` | `error` | `Err` (sentinel), `Error` (type) | `Error` (type) | `exception`, `failure`, `fault` |
| settings | `config` | `config` | `config` | `Config` | `Config` | `settings`, `options`, `preferences` |
| check correctness | `validate` | `validate` | `validate` | `Validate` | `validate` | `verify`, `check`, `assert` |
| persist | `save` | `save` | `save` | `Save` | `save` | `store`, `persist`, `write` |
| deliver | `send` | `send` | `send` | `Send` | `send` | `publish`, `emit`, `dispatch` |
| begin | `start` | `start` | `start` | `Start` | `start` | `begin`, `launch`, `run` |
| end | `stop` | `stop` | `stop` | `Stop` | `stop` | `halt`, `terminate`, `end` |
| the person | `user` | `user` | `user` | `User` | `User` | `account`, `profile`, `principal` |
| one row of a collection | `item` | `item` | `item` | `Item` | `Item` | `element`, `entry`, `record` |
| position in a sequence | `index` | `index` | `index` | `Index` | `index` | `position`, `offset`, `cursor` |
| the body of a request | `payload` | `payload` | `payload` | `Payload` | `Payload` | `body`, `data`, `message` |
| try again | `retry` | `retry` | `retry` | `Retry` | `retry` | `attempt`, `again` |
| time limit | `timeout` | `timeout` | `timeout` | `Timeout` | `timeout` | `deadline`, `time_limit` |
| lookup key | `key` | `key` | `key` | `Key` | `key` | `name`, `label` |
| the data | `value` | `value` | `value` | `Value` | `value` | `data`, `content` |

Notes on the divergent cells:

- **Go** capitalizes exported identifiers and acronyms uniformly (`ID`, `URL`), so the exported form of "identity" is `ID`, not `Id`. Go's constructor convention is the `New` prefix (`NewUserService`), which is why "bring into existence" lands on `New` there. Go's `len` is a builtin, not a name in the codebase; a method reporting how many items a collection holds is `Count` or `Len`, and the vocabulary picks one.
- **Rust** uses `new` for constructors (`fn new()`), the same idea as Go's `New`, but keeps `create` for the non-constructor sense.
- **C and C++** pick one methods convention for the whole codebase (`snake_case` or `camelCase`), per `references/c-cpp.md`. The word does not change, only its casing does.
- **TypeScript / JavaScript** puts no `I` prefix on interfaces, so "identity" arrives as `id` in a field, or as `Id` inside a type name such as `UserId`.

The same word appears in more than one language, but the vocabulary is one per codebase, not one per language. A repo with a Python service and a Go service picks one word for "how many items" and uses it in both.

## Project override

A codebase that has already made these choices, or that has a domain the default table does not cover, records its own vocabulary in one agent-visible document. Same pattern as the boundary spec in `references/architecture.md`:

- Primary: `.agents/naming.md` at the repo root (one file, one purpose).
- Fallback: a section in `AGENTS.md` named `## Naming` if `.agents/` does not exist.
- Out of scope: `README.md` (human-facing, not a canonical agent context under the agents.md convention) and the per-language `references/<lang>.md` (those document the standard, not the project's choices).

The vocabulary table contains exactly three items, in this order:

1. **The concepts this project uses**, named. One row per concept. Concepts the default table does not cover get a row; concepts the project does not have may be dropped.
2. **The word chosen for each concept**, with the reason when the choice differs from the default table.
3. **Any project-specific exceptions**, with the reason. Exceptions are allowed; they are documented here, not in code comments.

```markdown
| Concept | Word | Note |
|---------|------|------|
| how many items | `size` | "size" is the domain term here; the default table's "count" is retired |
| the person | `account` | accounts, not users, in this product |
```

The code-standardizer checks new code against that table before it reports anything. A new identifier whose word is in neither the project table nor the default table is a finding: the vocabulary is missing a row, or the identifier picked a third word.

code-standardizer check: `[ -f .agents/naming.md ] || grep -q '^## Naming' AGENTS.md` for medium-or-larger projects; the word of every new identifier appears in the vocabulary table.

## Rename discipline

A concept's word changes rarely, and when it does, it changes everywhere at once. A half-rename is worse than the original inconsistency: the codebase now has the old word in half the places, the new word in the other half, and no way for a reader to know which is current.

The rule: one commit renames all uses of the concept's word, and the rename is grep-verified.

### Procedure

1. **Decide.** The vocabulary table (or the default table, when the project has none) names the old word and the new word for the concept.
2. **Enumerate.** List every occurrence before touching anything:

   ```bash
   git grep -n "\buser_total\b" -- 'src/**'
   ```

3. **Rename in one commit.** Update every occurrence the grep found: identifiers, call sites, parameters, fields, dictionary keys that name the concept, and the vocabulary table row itself. A rename that needs a second commit means the scope of the first one was wrong.
4. **Verify.** The old word is gone and the new word is in place:

   ```bash
   git grep -n "\buser_total\b" -- 'src/**'   # empty
   git grep -c "\buser_count\b" -- 'src/**'   # the new word, in the expected places
   ```

5. **Commit.** One commit, Conventional Commits 1.0.0, message naming the concept and both words: `refactor: rename user_total to user_count`.

### Rules

- **No half-renames.** A commit that leaves the old word anywhere in the tree is rejected.
- **Do not mix the rename with a behavior change.** The commit renames and nothing else, so a reviewer can read the diff as a rename.
- **Do not rename a public API in place when callers exist outside the repo.** A published package, a shared library, or an HTTP contract gets a deprecation cycle first: the old name stays as an alias for one release, the new name is the documented one, and the alias goes later. The vocabulary table records the old word as a deprecated synonym until then.
- **Do not rename to fix a different finding.** Two renames are two commits, even in the same file.
- **Do not rename a word that is already consistent.** The point of the vocabulary is one word per concept, not a preference for a particular word.

### What the rename does not touch

Comments, docstrings, commit messages, log messages, and user-facing strings keep their old wording unless the codebase chooses otherwise. A rename of `user_total` to `user_count` does not rewrite the string `"Total users"` in a report template. If the project wants string-level consistency too, that is a separate, explicit decision recorded in the vocabulary table.

## Authority

Two authorities, one per question. The per-language guides answer "how is this word spelled in this language". This reference answers "which word does this codebase use for this concept".

### Word choice

This reference, plus the project's vocabulary table when it exists (`.agents/naming.md` or the `## Naming` section of `AGENTS.md`).

### Spelling, casing, and structure

The per-language `## Naming` sections remain the authority for everything they cover:

| Language | Reference | What it settles |
|----------|-----------|-----------------|
| Python | `references/python.md` | `snake_case` functions and variables, `PascalCase` classes, `UPPER_SNAKE` constants, `_` for private symbols, `is_` / `has_` / `can_` for predicates |
| TypeScript / JavaScript | `references/typescript-javascript.md` | `camelCase` functions and variables, `PascalCase` types, `kebab-case.ts` files, `PascalCase.tsx` components, no `I` prefix on interfaces |
| C / C++ | `references/c-cpp.md` | `snake_case` free functions, `PascalCase` types, `UPPER_SNAKE` macros, `kCamelCase` or `UPPER_SNAKE` constants, one methods convention per codebase, the POSIX reservation of the `_t` suffix, the C reservation of leading underscores |
| Go | `references/go.md` | `PascalCase` exported names, `camelCase` unexported names, lowercase package names, uniform acronym capitalization (`ID`, `URL`), `Err` prefix for sentinel errors, `Error` suffix for error types, `New` prefix for constructors, no `Get` prefix on getters |
| Rust | `references/rust.md` | `snake_case` functions and fields, `PascalCase` types, `UPPER_SNAKE` constants, `pub(crate)` for visibility narrowing, `as_` / `to_` / `into_` for conversions |

### Sources

- The naming research the model rests on: Feitelson, Mizrahi, Noy, Ben Shabat, Eliyahu, and Sheffer, *How Developers Choose Names*, IEEE Transactions on Software Engineering 48(1), 2022. The argument that a name means something only when it means the same thing across the code is the foundation of the model above.
- The conventions and tool rules the per-language `## Naming` sections already record: the POSIX naming reservations and the C standard's reserved-identifier rules (quoted in `references/c-cpp.md`), Google C++ style and LLVM style for the C++ method conventions, `golint` and `revive` `var-naming` and `exported` rules for Go, the conversion and visibility conventions in `references/rust.md`, and the Python public-surface rules around `__all__`.
- The boundary-spec pattern that the vocabulary table follows: `references/architecture.md`, section "Boundary spec: location and content".

When the per-language guide and this reference disagree about casing, the per-language guide wins. When they disagree about which word a codebase uses, this reference wins, unless the project's vocabulary table says otherwise.

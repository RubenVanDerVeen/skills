# Comments policy (cross-language)

The whitelist rule for comments, shared by all five language files. Pairs with `references/architecture.md` (the boundary layer) and each `references/<lang>.md` (per-language detail). The per-language `## Comments` sections keep their own bullets; this file defines what those bullets mean for a reviewer, and what a finding looks like.

## Overview

The previous rule was mechanical and wrong. Every language file ended its `## Comments` section with a `code-standardizer check:` line that piped every comment in the tree through a filter allowing exactly two shapes: a `ponytail:` marker or a `TODO(owner):` line. Every other comment came back as a finding.

That rule contradicted the section it lived in. The five bullets directly above it ask for why-comments with rationale, constraints, and decision links. They ask for module docstrings and doc comments. They ask for a comment wherever the code cannot carry the reason itself. The check line then flagged every one of those comments. Followed literally, it would have deleted the comments the standard requires, or produced a pile of false findings on files that were already correct.

The fix is a whitelist policy: judge each comment by kind, not by shape. A comment that carries a reason passes. A comment that restates the code, preserves deleted code, or points at a symbol that no longer exists fails. One part of this is mechanical, and the mechanical part is narrow.

### What the policy decides

| Question | Answer | Who answers it |
|----------|--------|----------------|
| Is this comment allowed? | It passes when it carries a reason, a constraint, a decision link, a `ponytail:` ceiling, an owned TODO, or it is a doc comment. | Agent judgement, against the whitelist below |
| Does this file need a module doc? | One line, or none by explicit project convention. | Agent judgement, per project |
| Does this TODO have an owner? | Yes or no, mechanically visible. | Grep |
| Is there anonymous TODO debt? | Count only. | Grep |

The last two are greps. The first two are not, and no grep can decide them: a comment's meaning is not its prefix.

### What the policy does not decide

- Whether the code needs a comment at all. That is the per-language bullet "what does not need a comment".
- Whether a doc comment says the right thing. That is the `## Documentation` section of the language file.
- Whether a TODO is still worth doing. That is the age rule below, and the owner's call.

### How to use this file

1. Classify the comment. The first matching class in `## The whitelist` wins.
2. If no class matches, it is a finding. Look it up in `## Flagged findings`.
3. Before reporting per-comment findings, check the file against `## Density heuristic`. A file that is mostly restatements gets one finding, not one per comment.
4. Check the module doc state and the TODO ownership as file-level passes.

## The whitelist

A comment passes when it belongs to one of these classes. Classes are checked in order; the first match wins.

| Class | Passes because | Marker | Typical length |
|-------|----------------|--------|----------------|
| Why-comment | It carries a reason, constraint, or decision link the code cannot carry itself. | none required | 1 to 3 lines |
| Deliberate shortcut | It names the ceiling of the shortcut and the upgrade path. | `ponytail:` | 1 line |
| Owned TODO | It names an owner and a short description. | `TODO(owner):` | 1 line |
| Doc comment | It documents a public surface per the language's `## Documentation` section. | language specific | any |
| Module doc | It documents the module, one line, or none by convention. | language specific | 1 line |

### Why-comments

A why-comment answers a question the reader would otherwise have to guess: why this instead of the obvious alternative, what constraint forced this shape, what breaks if the constant changes, which decision record settled it. The code states the what; the comment states the why.

A why-comment passes when it does at least one of these:

- Names an alternative that was rejected, and why it was rejected.
- Names a constraint: a latency budget, a memory ceiling, a platform limitation, a protocol requirement.
- Links a decision: an ADR, a spec, a plan id, an issue id.
- Records a non-obvious invariant that the code depends on.

Per-language forms. The marker is the comment syntax of the language, the content is the reason.

```python
# Why not aiohttp: the caller blocks on the result, so the client must stay
# sync. See docs/artifacts/features/ingest/2026-02-11-ingest-design.md
```

```typescript
// Why a Map instead of an object: keys are numeric ids, and object keys
// coerce them to strings. See ADR-0007.
```

```cpp
// Why a ring buffer: the ISR writes at a fixed rate and a heap allocation
// in that path is not allowed.
```

```go
// Why a global mutex here: the cache is shared by every handler and the
// per-account lock would need the account id, which is not known yet.
```

```rust
// Why `unsafe` here: the pointer is derived from a slice we just created,
// so it cannot dangle. See ADR-0012.
```

A why-comment that also names the constraint it protects is the strongest form:

```python
# Why a 30 second timeout: the upstream service pings every 60 seconds, and
# a longer timeout would overlap the next probe.
```

### `ponytail:` markers

A ponytail marker documents a deliberate shortcut: the implementation takes a known-shorter path with a named ceiling. The marker is the lowercase word `ponytail:` followed by the ceiling and the upgrade path.

```python
# ponytail: global lock, per-account locks when throughput matters
```

```rust
// ponytail: O(n^2) scan, switch to a HashMap when n > 1000
```

Rules:

- The marker is always lowercase `ponytail:`.
- The ceiling is the condition under which the shortcut stops being acceptable, not a vague "optimize later".
- The upgrade path names what replaces it.
- A marker naming only the ceiling is incomplete, and is a finding.
- A ponytail marker is never a substitute for a TODO. It documents a shortcut that is accepted now, not work that is owed.

Ceilings worth writing down are the ones a reader cannot derive: a global lock, an O(n^2) scan, a naive heuristic, a missing strict null check, a fixed-size buffer, a polling loop where an event would do.

### `TODO(owner):` lines

Every TODO carries an owner in parentheses, a colon, and a short description. The full rule, including the age rule, is in `## TODO ownership`.

### Doc comments and module docs

Doc comments are documentation, not commentary. They pass regardless of length. Whether a public surface has one is a `## Documentation` question, owned by the language file and its pinned doc linter. Module docs have their own consistency rule, in `## Module doc consistency`.

The distinction that matters here: a doc comment describes what a symbol is for and how to use it. A line comment inside a function body that describes what the function does is a restatement comment, and it is flagged.

## Flagged findings

Four classes are findings. Each is a quick-fix finding with a suggested fix; none needs a design decision.

| Class | Why it fails | Fix |
|-------|--------------|-----|
| Restatement comment | It repeats the code. The code changes, the comment does not, and the drift is invisible. | Delete the comment |
| Commented-out code | Dead code kept "just in case". Git is the archive; the working tree is not. | Delete the code, keep the history |
| Stale reference | It names a symbol that no longer exists, so the reader chases a ghost. | Update the name, or drop the comment |
| Bare TODO | Debt with no owner. Nobody holds it, so it never closes. | Add an owner, or convert it, or delete it |

### Restatement comments

A comment that restates the next line is dead prose. The test: if the code changed and the comment would still be true, the comment was worthless.

```python
# increment the counter
counter += 1
```

```typescript
// return the user
return user;
```

```go
// close the file
defer f.Close()
```

```rust
// increment
count += 1;
```

The passing variant carries the reason the code cannot carry:

```python
# Retry twice because the peer drops the first frame during a reconnect.
```

Delete restatement comments as a mechanical fix. Do not rewrite them into why-comments speculatively: if the author had a reason, they had the chance to write it.

### Commented-out code

Commented-out code is forbidden in all five languages. It survives the review, it survives the refactor, it never compiles again, and it lies to the next reader about what the code does.

- Delete it. Git remembers the version.
- The only exception is a block kept deliberately for a known future change, and that block carries a `ponytail:` marker naming the upgrade path.
- In Rust, `#[allow(dead_code)]` on commented-out logic is the same debt with extra steps: remove the code and the allow together.

One line of commented-out code is still dead code.

### Stale references to renamed symbols

A comment that names a function, a type, a file, a flag, or a route is a link. Links rot. When the symbol is renamed, the comment is a finding until it is updated or removed.

The check is mechanical where it can be: take the identifiers named in comments and confirm they still exist. A comment naming `parse_headers` when the function is now `parse_header` is a finding.

Fix order matters. Update the reference if the comment still carries a reason. Delete the comment if the reason went away with the rename.

### Bare TODOs

`TODO: refactor this` with no owner is anonymous debt. The full rule is in `## TODO ownership`.

## Density heuristic

Judging every comment separately produces noise. A file where most comments restate the code is a different problem from a file with one stray restatement, and the file-level finding is the useful one.

The rule: if more than half the comments in a file are restatements, that file gets one quick-fix finding, not one per comment.

### Counting

- Count only line comments in the file. Doc comments are documentation and are not part of the density.
- A restatement is a comment that names no reason: it restates the next line, or it is commented-out code.
- Whitelist comments (`ponytail:`, owned `TODO(owner):`, why-comments) never count toward the restatement total.

Density = restatement comments / counted comments.

### Worked example

A file with 12 counted comments: 3 are why-comments, 1 is a ponytail marker, 1 is an owned TODO, 7 are restatements. Density is 7/12, above one half. One finding for the file:

```
quick-fix: src/ingest/frame.py has 7 of 12 comments restating the code; delete the restatements
recommendation: keep the why-comment on the retry count and the ponytail marker, delete the other 7
```

A file with 40 counted comments where 3 are restatements is not a density problem. Those 3 are three ordinary restatement findings, and each one names its line.

### Reporting

- One density finding per file, naming the file, the counts, and the fix.
- Below the threshold, report restatements individually, each with its line.
- The threshold is per file, never per directory and never per diff. A directory of well-commented files and one badly commented file produce one finding, not one per file.
- A file whose only comments are doc comments has density zero and never gets a density finding.

## Module doc consistency

Every module has either a one-line module doc or none. Both are acceptable; mixing them inside one project is not.

### The rule

- A project picks one: module docs everywhere, or module docs nowhere, except where the language makes a module doc mandatory (Go package docs, Rust crate docs).
- The choice is written down in the project context, the same way other project choices are: `.agents/architecture.md` or the `## Architecture` section of AGENTS.md. A project that has not written the choice down inherits the language default.
- A project with module docs on some modules and none on others is a finding: one finding per project, not per module.

### Why consistency matters

A module doc on three files out of forty reads as an accident. The next reader cannot tell whether a missing doc is an oversight or the house style, so they write one, and the ratio drifts further. Consistency is what makes the absence of a doc meaningful.

### Language forms

| Language | Module doc form | Default when the project has not chosen |
|----------|-----------------|--------------------------------------|
| Python | Module docstring at the top of the file | Required, one line, per PEP 257 |
| TypeScript / JavaScript | File header block or `@module` tag | None |
| C / C++ | Header comment block above the include guard | Required in headers, none in sources |
| Go | Package comment above the `package` clause | Required, one line |
| Rust | `//!` inner doc comment at the top of the module | Required, one line |

### Findings

- A module doc that restates the file name: finding, delete it.
- A module doc longer than one line, where the project chose one line: finding, move the detail into the public API docs of the module.
- Mixed states inside one project: one finding per project, naming the modules that have a doc and the modules that do not.

## TODO ownership

Every TODO carries an owner. An unowned TODO is debt with no holder, and unowned debt outlives everyone who could have closed it.

### Format

```
TODO(owner): short description
```

- The owner is a person or a team, in parentheses, immediately after `TODO`.
- The description is one line, short enough to read in a diff.
- A reference to an issue, plan, or decision id goes at the end of the line.
- `TODO:` without an owner, and `FIXME:` without an owner, are anonymous.

### Age rule

An unowned TODO that has been in the tree for longer than one release cycle is a finding. The clock starts at the commit that introduced the line, so the age is mechanical:

```bash
git blame --line-porcelain path/to/file
```

The blame output names the commit that introduced each line, and the release cycle is visible in the tags.

Once a TODO is older than a release cycle without an owner, it is not an oversight, it is a decision nobody made. The finding asks for one of three things: name an owner, convert it to a `ponytail:` marker when it documents an accepted shortcut, or delete it when it is not worth doing.

### Migrating an anonymous TODO

When a project adopts this policy and finds anonymous TODOs, the fix is one commit per file: add the owner, or convert, or delete. Do not leave a mixed state in the tree. Either every TODO in the project has an owner, or the project is mid-migration and the migration lands as one commit.

## Language file integration

Each language file keeps its own `## Comments` section. The five bullets of that section already state the whitelist in prose (why not what, `ponytail:` markers, the TODO format, what needs no comment, no commented-out code) and stay byte-identical. This policy defines what those bullets mean for a reviewer, and what a finding looks like.

### What each language file does

- Keeps its bullets.
- Replaces the old zero-comment check with a whitelist-aware one.
- Adds an `Authority:` line naming the source of that language's doc and comment rules.
- Adds a pointer to this file.

### The mechanical part

One grep survives, because it is the one with an unambiguous answer: the anonymous-TODO grep. Per language it is:

```bash
grep -rEn "TODO[^(]" --include="*.py" .
```

Python uses `*.py`, TypeScript and JavaScript use `*.ts` and `*.tsx`, C and C++ use `*.c` and `*.cpp`, Go uses `*.go`, Rust uses `*.rs`. The expected result on a clean tree is empty.

### The judgement part

Everything else in the policy is agent judgement, applied per comment and per file. The old check line tried to settle that judgement with a prefix filter, which is why it produced false findings on exactly the comments the standard wants. The agent reads the comment, names its class, and reports the restatement, the commented-out code, the stale reference, the bare TODO, or the density finding.

A reviewer who wants a mechanical approximation can grep for comment blocks of two or more lines that look like code, and for comment lines naming an identifier that no longer exists. Neither is a substitute for the judgement, and neither is a finding on its own.

### Per-language authority

| Language | Source |
|----------|--------|
| Python | PEP 257, https://peps.python.org/pep-0257/ ; Google pyguide, https://google.github.io/styleguide/pyguide.html |
| TypeScript / JavaScript | Google tsguide, https://google.github.io/styleguide/tsguide.html ; Airbnb, https://github.com/airbnb/javascript |
| C / C++ | Google cppguide, https://google.github.io/styleguide/cppguide.html |
| Go | Effective Go, https://go.dev/doc/effective_go ; Google Go guide, https://google.github.io/styleguide/go/guide |
| Rust | Rust API Guidelines C-CRATE-DOC and C-EXAMPLE, https://rust-lang.github.io/api-guidelines/ |

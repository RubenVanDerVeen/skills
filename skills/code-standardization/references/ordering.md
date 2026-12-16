# Ordering (cross-language)

## Overview

Ordering matters because readers find items by position: someone who knows a file's layout locates the public entry point without scanning the whole file. This file is the ordering authority for the code-structure standard, and it is deliberately cross-language so it loads once and applies to any language in the repository.

The per-language guides keep their frozen eight-section template (toolchain, naming, module / file organization, architecture, documentation, testing, error handling, comments). Nothing here changes that template; this file only answers one question: in which order do the items appear.

Two families plus one short section: file-level declaration order, member order inside a class, struct, or impl, and the order of items inside a test file.

## File-level declaration order

### Python

Top to bottom:

1. Module docstring.
2. `from __future__` imports.
3. Module dunders (`__all__`).
4. Imports (three blocks).
5. Module constants.
6. Type aliases.
7. Classes.
8. Functions.

Import blocks: standard library, then third-party, then local, each separated by one blank line. `from __future__ import annotations` sits above block 1.

PEP 8 places the module dunders after the docstring and before the imports, so `__all__` never travels with the import blocks. It is the only exception to the "metadata first" reading, and it stays where PEP 8 puts it.

Rationale: metadata (docstring, dunders) comes before dependencies, and definitions come after the constants they use, so the reader scans top to bottom in a fixed order.

Authority: PEP 8, https://peps.python.org/pep-0008/ ; Google pyguide, https://google.github.io/styleguide/pyguide.html

Block detail: `references/python.md`, section `## Module / file organization`.

### TypeScript / JavaScript

Top to bottom:

1. Copyright header.
2. `@fileoverview` block.
3. Imports (four blocks).
4. Implementation.

Import blocks: built-in, then external, then internal, then relative, each separated by one blank line.

Exactly one blank line between sections. No blank line inside the implementation section; that section is one continuous block of code.

Rationale: the license and the file summary sit at the very top because they are read before the code, and the import blocks give the bundler and the reader a fixed dependency order.

Authority: Google tsguide (normative), https://google.github.io/styleguide/tsguide.html

Block detail: `references/typescript-javascript.md`, section `## Module / file organization`.

### Go

Top to bottom:

1. Package documentation comment.
2. Package clause.
3. Imports (three blocks).
4. `const` block.
5. `var` block.
6. Types.
7. Functions.

Import blocks: standard library, then third-party, then local module, each separated by one blank line.

The package documentation comment is a detached comment immediately above the `package` clause, never a comment on top of the first import.

Rationale: Go reads top down, package documentation belongs to the package clause, and the compiler does not care about the rest of the order, so the standard fixes it once for every reader.

Authority: Effective Go, https://go.dev/doc/effective_go ; Google Go guide, https://google.github.io/styleguide/go/guide ; Go Code Review Comments, https://go.dev/wiki/CodeReviewComments

Block detail: `references/go.md`, section `## Module / file organization`.

### Rust

Top to bottom:

1. `extern crate` declarations, rare, alphabetical, where present.
2. `use` statements (three blocks).
3. `mod` declarations.
4. Other items.

Use blocks: standard library and `extern crate`, then external crates, then crate-internal paths, with `self` and `super` paths first inside the crate-internal block.

`mod` declarations come after the imports so that the module tree is readable in one glance, and before the items those modules provide.

Rationale: the dependency surface of a file is its imports, so the imports come first, then the module layout, then the code.

Authority: Rust Style Guide item order, https://doc.rust-lang.org/style-guide/

Block detail: `references/rust.md`, section `## Module / file organization`.

### C / C++

Top to bottom:

1. Include guard.
2. Includes (five blocks).
3. Forward declarations.
4. Types.
5. Constants.
6. Functions.

Include blocks: the matching header for this source file, same-module headers, other project headers, third-party library headers, standard library and system headers, each separated by one blank line and alphabetical within the group.

The include guard opens the header, ahead of every include. Forward declarations follow the includes, so the reader sees the file's own API surface before its definitions.

Rationale: the header chain is the dependency graph of a translation unit, so it goes first, then the API surface, then the definitions.

Authority: Google cppguide, https://google.github.io/styleguide/cppguide.html

Block detail: `references/c-cpp.md`, section `## Module / file organization`.

## Member order inside class / struct / impl

### C++

Visibility bands, top to bottom:

1. `public` members.
2. `protected` members.
3. `private` members.

Within a visibility band:

1. Types.
2. Constants.
3. Constructors.
4. Destructor.
5. Copy and move operations.
6. Methods.
7. Data members.

The bands come before the within-band order: a reader who only wants the public API reads the public band and stops.

Rationale: the Core Guidelines put data members last inside a band, because a class should expose behavior rather than state.

Authority: Core Guidelines NL.16, https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines

### Python

Top to bottom:

1. Public API.
2. `_private` members.

Within the same visibility band, public API first and `_private` last. The underscore prefix marks privacy, so the private members form the tail of the class body.

Rationale: the public API is the part a reader of the class cares about, and the private tail is the part it skips.

Authority: Google pyguide, PEP 8, https://peps.python.org/pep-0008/ ; https://google.github.io/styleguide/pyguide.html

### TypeScript / JavaScript

Top to bottom:

1. Static fields.
2. Instance fields.
3. Constructor.
4. Static methods.
5. Instance methods.
6. Getters and setters.

Rationale: fields first, then construction, then behavior, so the shape of the class is readable before the behavior of the class.

Authority: Google tsguide, https://google.github.io/styleguide/tsguide.html ; Airbnb, https://github.com/airbnb/javascript

### Go

Top to bottom:

1. Methods grouped by receiver.
2. Constants and variables in `const()` and `var()` blocks.

Methods of one receiver stay together, grouped by receiver type in the order the types are declared. Package-level constants and variables live in `const()` and `var()` blocks, not as loose declarations.

Rationale: Go has no classes, so the receiver is the grouping key, and the compiler only reads the file top to bottom.

Authority: Effective Go, https://go.dev/doc/effective_go ; Uber Go guide, https://github.com/uber-go/guide/blob/master/style.md

### Rust

Top to bottom:

1. `pub` items first.
2. `new()` and the other constructors first inside an `impl` block.
3. Trait implementations after the inherent implementations.

Inside a struct definition, `#[derive(...)]` sits at the top, above the fields.

Rationale: the public surface comes first, the way to build the type comes before the operations on it, and the derive list annotates the struct rather than the impl block.

Authority: Rust API Guidelines, https://rust-lang.github.io/api-guidelines/

## Test order

Top to bottom:

1. Imports.
2. Fixtures and helpers.
3. Tests, ordered from general to specific.
4. One behavior per test.

Imports first, so a reader sees the dependencies of the test file. Fixtures and helpers next, because every test below uses them. The tests themselves run from general to specific: the broad happy path first, the edge cases and error paths last.

One behavior per test. A test that asserts two unrelated behaviors fails twice and reads twice.

Per-language test structure (framework, file location, naming, fixtures, coverage) stays in the language files. This section fixes only the order of the items.

Authority: per-language `## Testing` sections in `references/python.md`, `references/typescript-javascript.md`, `references/c-cpp.md`, `references/go.md`, `references/rust.md`

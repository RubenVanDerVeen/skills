# Rust API design guidelines

Rust-specific rules for the shape of a public API: how a type carries meaning, which traits it implements, how a many-argument constructor is spelled, and what the accessors are called. This file loads on its own; nothing here depends on `references/rust.md`. Pairs with `references/rust.md` (toolchain, the naming subset, module layout), `references/architecture.md` (the boundary layer), and the cross-language `references/ordering.md`, `references/comments-policy.md`, `references/naming-vocabulary.md`.

## Overview

Eight rule groups, each carrying the Rust API Guidelines check id. The check id is the handle: a finding names it, for example `C-NEWTYPE src/config.rs:42`.

| Rule | Requirement |
|---|---|
| C-NEWTYPE | newtype over an ambiguous raw type |
| C-CUSTOM-TYPE | no bare `bool` argument when the meaning is unclear |
| C-STRUCT-PRIVATE | struct fields private, construction through a constructor |
| C-SEALED | traits not meant for downstream implementation are sealed |
| C-BUILDER | builder instead of a many-argument constructor |
| C-COMMON-TRAITS | `Debug` always, `Clone` when cheap, `Default` when sensible |
| C-GETTER, C-ITER | no `get_` prefix; iterators named after what they yield |
| C-CRATE-DOC, C-EXAMPLE | crate-level rustdoc; a runnable example per public item |

### What this file does not decide

- The naming subset: casing, the `as_`/`to_`/`into_` conversion prefixes, boolean predicates. `references/rust.md` `## Naming`.
- Formatting, import order, test order, module layout, toolchain pins. `references/rust.md` and `references/ordering.md`.
- Which word a codebase uses for a concept, across languages. `references/naming-vocabulary.md`.
- Whether a boundary holds. `references/architecture.md`.

### Why these are not lint findings

`rustfmt` and `clippy` do not see most of this. `clippy` catches a few near misses (`fn_params_excessive_bools`, `new_without_default`), but a newtype versus a bare `u64`, a sealed trait, or a builder are design decisions no lint reaches. The code-standardizer reads them.

## C-NEWTYPE

Wrap an ambiguous raw type in a newtype.

**Rule.** When the underlying type carries more than one meaning (`f64` as miles or as kilometers, `u64` as a user id or as a timestamp), introduce a newtype. The wrapper costs nothing at runtime and turns a silent mix-up into a compile error. A newtype is not mandatory when the raw type is already unambiguous (`count: usize` needs none); wrapping every primitive is noise.

```rust
pub struct Meters(f64);

pub fn set_timeout(duration: Meters) { /* ... */ }
```

Authority: Rust API Guidelines, https://rust-lang.github.io/api-guidelines/type-safety.html#c-newtype

## C-CUSTOM-TYPE

Let the type carry the meaning of an argument.

**Rule.** A bare `bool` argument says nothing at the call site: `parse(text, true, false)` reads as a puzzle. When the meaning of `true` and `false` is unclear from the signature, use an enum or a newtype instead. `Option` in a positional argument has the same problem and gets the same treatment.

```rust
pub enum Strictness {
    Lenient,
    Strict,
}

pub fn parse(input: &str, strictness: Strictness) -> Result<Config, ParseError> { /* ... */ }
```

Authority: Rust API Guidelines, https://rust-lang.github.io/api-guidelines/type-safety.html#c-custom-type

## C-STRUCT-PRIVATE

Keep the fields of a struct private.

**Rule.** A public field is a promise that cannot be taken back: it pins the representation and it lets callers mutate the contents, so the type can never validate or maintain an invariant. Keep the fields private, construct through a public constructor, and reach the contents through methods. Public fields are acceptable for passive, C-style compound data.

```rust
pub struct User {
    id: UserId,
    name: String,
}

impl User {
    pub fn new(id: UserId, name: String) -> Self { /* ... */ }

    pub fn name(&self) -> &str { &self.name }
}
```

Authority: Rust API Guidelines, https://rust-lang.github.io/api-guidelines/future-proofing.html#c-struct-private

## C-SEALED

Seal a trait that downstream code should not implement.

**Rule.** Some traits exist only so the defining crate can call them on its own types. Implement them downstream and the crate can no longer change them without breaking users. Seal such a trait with a private supertrait, so the implementation stays inside the crate, and say so in the docs.

```rust
pub trait Repository: private::Sealed {
    fn find(&self, id: UserId) -> Option<User>;
}

mod private {
    pub trait Sealed {}
}
```

Authority: Rust API Guidelines, https://rust-lang.github.io/api-guidelines/future-proofing.html#c-sealed

## C-BUILDER

Build a complex value with a builder.

**Rule.** A constructor with many arguments goes wrong in three ways: two arguments of the same type get swapped, one argument is unreadable at the call site, and adding a parameter breaks every caller. Use a builder when the type needs a large number of inputs, compound data, or optional configuration.

```rust
pub struct ServerBuilder {
    port: u16,
    host: String,
}

impl ServerBuilder {
    pub fn port(mut self, port: u16) -> Self { /* ... */ }

    pub fn build(self) -> Server { /* ... */ }
}
```

Authority: Rust API Guidelines, https://rust-lang.github.io/api-guidelines/type-safety.html#c-builder

## C-COMMON-TRAITS

Implement the common traits on public types.

**Rule.** Rust's orphan rules mean downstream crates cannot add the missing impl for a type they do not own, so the defining crate has to implement the traits that apply. Derive `Debug` on every public type, `Clone` where cloning is cheap, `Default` where a sensible empty value exists. Derive `Copy` only for plain data with no destructor and no heap allocation.

```rust
#[derive(Debug, Clone, PartialEq)]
pub struct UserId(u64);

impl Default for UserId {
    fn default() -> Self { Self(0) }
}
```

Authority: Rust API Guidelines, https://rust-lang.github.io/api-guidelines/interoperability.html#c-common-traits

## C-GETTER and C-ITER

Name the accessor after what it returns.

**Rule.** Rust accessors carry no `get_` prefix: `name()`, not `get_name()`. The prefix is kept only where a single obvious thing is being read behind a name that says something else. Iterator methods follow RFC 199: `iter()`, `iter_mut()`, `into_iter()`. The yielded type is named after the thing it yields (`User`, not `UserItem`), and a collection accessor is named after the collection (`users()`).

```rust
impl Team {
    pub fn users(&self) -> impl Iterator<Item = &User> { self.members.iter() }
}
```

Authority: Rust API Guidelines, https://rust-lang.github.io/api-guidelines/naming.html#c-getter, https://rust-lang.github.io/api-guidelines/naming.html#c-iter

## C-CRATE-DOC and C-EXAMPLE

Document the crate and show a runnable example.

**Rule.** Every crate carries crate-level rustdoc at the top of `src/lib.rs`, saying what the crate is for and who it is for. Every public item carries a doc comment with an example that `cargo test --doc` runs, so the example cannot rot. A public function that can fail documents the error path too.

```rust
//! Tools for reading team configuration.

/// Build the greeting shown in the banner.
///
/// ```
/// assert_eq!(mycrate::greeting("world"), "hello world");
/// ```
pub fn greeting(name: &str) -> String { /* ... */ }
```

Authority: Rust API Guidelines, https://rust-lang.github.io/api-guidelines/documentation.html#c-crate-doc, https://rust-lang.github.io/api-guidelines/documentation.html#c-example

## Verification

code-standardizer check: in the changed public surface, every ambiguous raw type is wrapped (`Meters`, `UserId`), no argument is a bare `bool` with an unclear meaning, every public struct keeps its fields private and exposes a constructor, every public trait that is not meant for downstream implementation is sealed, every constructor with many arguments has a builder, every public type derives `Debug` and implements `Clone` or `Default` where that applies, no accessor carries a `get_` prefix, `src/lib.rs` carries crate-level rustdoc, and every new public item carries a doc example that `cargo test --doc` runs. A finding names the rule id and the path.

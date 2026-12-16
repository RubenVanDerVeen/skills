# Plan Task 1 verbatim content wins over the spec's wording in the agent body

- Date: 2026-12-16
- Status: active
- Source: `docs/artifacts/features/build-agent/2026-12-16-build-agent-report.md` (spec: `docs/artifacts/features/build-agent/2026-12-16-build-agent-design.md`, plan Task 1 Step 2)

## Choice
Where the spec's prose and the plan's verbatim Task 1 content disagree on the exact text of `agents/build.md`, the plan's content wins. The shipped agent body therefore carries the `Source:` bullet as `build session, no plan (build-agent flow)`, without the `YYYY-MM-DD` placeholder the spec text carried; the choices entry the agent writes still carries the date in its own `- Date:` bullet. The spec and plan stay unedited.

## Alternatives rejected
- Editing the spec to match the shipped text: specs are append-only context; a deviation belongs in the report and the registry, not in a rewritten spec.
- Editing the plan to match the spec: the plan is the implementation contract and its verbatim content is what was reviewed and committed.
- Adding the `YYYY-MM-DD` placeholder to the body: the placeholder is an instruction to the writer of an entry, not text to store in the agent definition; the entry's `- Date:` bullet already carries the date.

## Revisit when
The plan or the spec is amended for this feature (then the amended text governs), or a build-session choices entry shows the `Source:` line losing the date it needs.

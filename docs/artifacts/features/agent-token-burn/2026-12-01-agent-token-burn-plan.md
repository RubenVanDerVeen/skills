# Plan: agent token burn guardrails

Spec: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-design.md` (read it for root-cause data and the carried constraints).

Branch: `fix/agent-token-burn` (Conventional Branch 1.1.0, dominant type `fix`).
Versioning: unversioned, no bump (repo AGENTS.md declares no `### Versioning` section).
Changelog: repo keeps `CHANGELOG.md` with an `[Unreleased]` section; Task 2 adds the entry.

Orchestrator notes:

- The spec and this plan are untracked files in the repo tree; commit them as the first `docs:` commit on the branch per the standard loop.
- Task 1 and Task 3 change files outside any git repo and produce NO commit. For those tasks the reviewer verifies the file contents and the verification command output directly; the commit-hash review flow does not apply. Do not fabricate commits for them.
- Wave 1 = Task 1 + Task 2 (disjoint file sets). Wave 2 = Task 3.

### Task 1: Compaction buffer in global opencode config

**Files:**
- Modify: `~/.config/opencode/opencode.jsonc` (absolute path, outside any git repo; no commit)

**Depends:** none

**Interfaces:**
- Consumes: nothing from other tasks.
- Produces: `~/.config/opencode/opencode.jsonc` containing the top-level key `"compaction": { "buffer": 850000 }`. Every later opencode session on this machine relies on it: MiniMax M3.1-Flash (1M window) auto-compacts near 150k context instead of ~850k; smaller-window zai models ignore a buffer at least as large as their window and keep the default 15%.

- [ ] **Step 1: Back up the config**

```bash
cp ~/.config/opencode/opencode.jsonc ~/.config/opencode/opencode.jsonc.bak-compaction
```

Expected: exit 0, backup file exists.

- [ ] **Step 2: Read the config, then insert the compaction block**

Read `~/.config/opencode/opencode.jsonc` first (it is JSONC, about 27 lines, top-level keys include `$schema`, `subagent_depth`, `experimental`, `plugin`, `mcp`). Insert this line immediately after the `"$schema"` line (a line ending in a comma), keeping the file's existing indentation style:

```jsonc
"compaction": { "buffer": 850000 },
```

Do not change any other line. The file stays valid JSONC (trailing commas and comments are allowed; the existing file already has both a `$schema` line ending in a comma and comment lines).

- [ ] **Step 3: Verify the key landed and opencode still parses the config**

```bash
grep -n "compaction" ~/.config/opencode/opencode.jsonc
```

Expected: exactly one line, `"compaction": { "buffer": 850000 },`.

```bash
cd /tmp/opencode && opencode run "Reply with just the word ok"
```

Expected: exit 0, a short reply, and no new WARN in the run output beyond the accepted pre-existing `subagent_depth` legacy-setting WARN (2026-10-21 choice). A malformed config makes opencode fail at startup, so exit 0 is the parse check; the WARN check catches an inert or mistyped `compaction` key, since opencode warns on unsupported config keys.

- [ ] **Step 4: Report (no commit)**

This task produces no commit: the file lives outside every git repo. Report the backup path, the inserted line, and both verification outputs. The reviewer re-reads the config file and re-runs the smoke command instead of reviewing a commit.

### Task 2: Step budgets and read discipline in the agent definitions

**Files:**
- Modify: `agents/executor.md` (42 lines now, 44 after this task; ceiling ~55)
- Modify: `agents/orchestrator.md` (54 lines now, 55 after this task; ceiling ~65)
- Modify: `agents/README.md` (57 lines, one paragraph extended in place)
- Modify: `CHANGELOG.md` (`[Unreleased]` section)

**Depends:** none

**Interfaces:**
- Consumes: nothing from other tasks.
- Produces: `agents/executor.md` with frontmatter `steps: 60`, `agents/orchestrator.md` with frontmatter `steps: 40`, and the prose changes below. Task 3 syncs these files to `~/.config/opencode/agents/`.

- [ ] **Step 1: Add the step budget to the executor frontmatter**

In `agents/executor.md`, insert a new line directly after line 5 (`model: minimax-coding-plan/MiniMax-M3.1-Flash`):

```yaml
steps: 60
```

- [ ] **Step 2: Add the tool-call batching rule to the executor**

In `agents/executor.md`, directly after the bullet that starts `After an edit, do not re-read the whole file` (line 36), insert this new bullet:

```markdown
- Batch independent tool calls in a single reply (several reads, or a grep plus the reads it feeds): every round-trip re-sends and re-bills the full session context, so one reply with N calls costs one step, not N.
```

- [ ] **Step 3: Extend the executor return rule with the step-budget exit**

In `agents/executor.md`, replace the line (line 42):

```markdown
Return: what changed (files + diff summary), what was verified (commands + results), any `ponytail:` deferrals, anything Unverified. One task, then stop.
```

with:

```markdown
Return: what changed (files + diff summary), what was verified (commands + results), any `ponytail:` deferrals, anything Unverified. One task, then stop. If the step budget (frontmatter `steps`) ends the run mid-task, close with an explicit continuation list of the remaining work so the orchestrator can dispatch it as a follow-up task.
```

- [ ] **Step 4: Add the step budget to the orchestrator frontmatter**

In `agents/orchestrator.md`, insert a new line directly after line 5 (`model: minimax-coding-plan/MiniMax-M3.1-Flash`):

```yaml
steps: 40
```

- [ ] **Step 5: Scope the orchestrator spec reads**

In `agents/orchestrator.md`, replace the first sentence of the numbered item at line 42:

```markdown
1. Read the plan (and any spec it references) in full before acting.
```

with:

```markdown
1. Read the plan in full; open the spec only for the sections a task cites.
```

The rest of that item (the explore-subagent sentence onward) stays unchanged.

- [ ] **Step 6: Extend the model-routing paragraph in agents/README.md and fix its validation command**

In `agents/README.md` line 25, append one sentence to the end of the "Model routing" paragraph (after `...(the old M3 `thinking` pins were dropped in the 2026-10-19 repin).`):

```markdown
Token guardrails (2026-12-01): the global opencode config pins a 850000-token compaction buffer so the 1M M3.1-Flash window compacts near 150k context instead of ~850k, and the MiniMax agents pin hard step budgets (`executor` 60, `orchestrator` 40): M3.1-Flash native reasoning accumulates in the sent context and re-bills every step, so long sessions compound (measured 2026-12-01: 87.7M tokens, 198 steps, 728k context).
```

In the same file, find the line near line 51 that starts `- Validate after editing:` and currently names the v1-era commands `opencode agent list` (parses) and `opencode debug agent <name>` (grep `Validate after editing` to get its exact text). Replace that list item with, keeping the leading `- ` bullet:

```markdown
- Validate after editing: `opencode debug agents` (parses and lists every installed agent).
```

This honors the active choice 2026-12-01-opencode-debug-agents-decision: maintenance notes name the v2 command. Line count stays 57 (in-place edits only).

- [ ] **Step 7: Add the changelog entry**

In `CHANGELOG.md` under `## [Unreleased]`: if a `### Fixed` section exists, add the entry at its top; if not, create `### Fixed` directly after the `### Added` block and add the entry there:

```markdown
- Token-burn guardrails for the MiniMax agents: hard step budgets in frontmatter (`executor` 60, `orchestrator` 40), plan-full but spec-section reads in the orchestrator, batched tool calls in the executor, guardrail note in `agents/README.md`; measured driver was MiniMax-M3.1-Flash reasoning blocks accumulating to a 728k-token context (87.7M tokens, 198 steps). Spec: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-design.md`.
```

- [ ] **Step 8: Verify structure and budgets**

```bash
wc -l agents/executor.md agents/orchestrator.md agents/README.md
```

Expected: `agents/executor.md` = 44, `agents/orchestrator.md` = 55, `agents/README.md` = 57 (ceilings: 55, 65, none).

```bash
grep -n "^steps:" agents/executor.md agents/orchestrator.md
```

Expected: `agents/executor.md:6:steps: 60` and `agents/orchestrator.md:6:steps: 40`.

```bash
bin/skillctl check
```

Expected: pass, no findings (the pre-commit hook also enforces the markdown rules on commit).

- [ ] **Step 9: Commit**

```bash
git add agents/executor.md agents/orchestrator.md agents/README.md CHANGELOG.md
git commit -m "fix(agents): cap subagent token burn with step budgets and read discipline" -- agents/executor.md agents/orchestrator.md agents/README.md CHANGELOG.md
```

Message trailers (Co-Authored-By, Agent-Role) per `STANDARDS.md`. Report the commit hash.

### Task 3: Sync agent definitions to the opencode config directory

**Files:**
- No repo files. Sync writes `~/.config/opencode/agents/executor.md` and `~/.config/opencode/agents/orchestrator.md` (outside any git repo; no commit).

**Depends:** Task 2

**Interfaces:**
- Consumes: the Task 2 outputs `agents/executor.md` (with `steps: 60`) and `agents/orchestrator.md` (with `steps: 40`).
- Produces: installed agent definitions in `~/.config/opencode/agents/` that match the repo source. All later full-cycle runs on this machine use them.

- [ ] **Step 1: Sync**

From the repo root:

```bash
bin/skillctl sync
```

Expected: exit 0; reports the copied skills, commands, and agents.

- [ ] **Step 2: Check for drift**

```bash
bin/skillctl sync --check
```

Expected: no MISSING, no STALE.

- [ ] **Step 3: Verify opencode parses the installed agent definitions**

```bash
opencode debug agents
```

Expected: exit 0; the output lists the `executor` and `orchestrator` agents with their frontmatter (model and `steps`), and shows no parse or validation errors. This is the v2 validation command per the active choice 2026-12-01-opencode-debug-agents-decision. (`bin/skillctl sync --check` in Step 2 already proves the installed copies match the repo source, so the step values verified in Task 2 carry over.)

- [ ] **Step 4: Report (no commit)**

Report the sync output and the debug-agents output. The reviewer re-runs `bin/skillctl sync --check` and `opencode debug agents`.

# The global opencode config and agent sync targets live outside git

- Date: 2026-12-01
- Status: active
- Source: `docs/artifacts/features/agent-token-burn/2026-12-01-agent-token-burn-report.md` (Tasks 1 and 3)

## Choice
The global opencode config (`~/.config/opencode/opencode.jsonc`, home of the 850000-token compaction buffer) and the agent sync targets (`~/.config/opencode/agents/`) live outside every git repo and produce no commits: tasks that change them are verified by file contents and verification command output, never by commit review, and no commits are fabricated for them. The skills repo holds only the source of truth for the agent definitions; the installed copies are sync output, refreshed with `bin/skillctl sync`, drift-checked with `bin/skillctl sync --check`, and validated with `opencode debug agents` (2026-12-01-opencode-debug-agents-decision). Config edits keep a backup beside the file (`opencode.jsonc.bak-compaction`). The durable repo-side record of a config guardrail is the note that names it (the token-guardrail sentence in `agents/README.md`), not a copy of the config.

## Alternatives rejected
- Fabricate or force a commit for the config/sync changes: the files live outside every repo; fabricated history misrepresents the change and the plan forbids it.
- Keep a repo-side copy of the opencode config as documentation: it is machine-local state with secrets (the homelab MCP block) and per-machine values; a copy drifts immediately and invites leakage.
- Commit the sync outputs: they are derived artifacts; drift checking is the verification, history adds nothing.

## Revisit when
opencode grows a per-project compaction or agent-config surface a repo could legitimately carry (then the source of truth can move in-repo), or the config needs cross-machine distribution (then design a secrets-free template plus a sync path rather than committing the live file), or skillctl grows a config-management mode.

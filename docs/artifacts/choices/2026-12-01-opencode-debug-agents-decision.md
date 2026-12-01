# opencode v2 agent validation uses `opencode debug agents`

- Date: 2026-12-01
- Status: active
- Source: `docs/artifacts/features/token-efficient-subagents/2026-12-01-token-efficient-subagents-report.md`

## Choice
Agent-definition validation on opencode v2 uses `opencode debug agents`: it lists every agent with its resolved model, mode, and permissions. The v1-era names `opencode agent list` and `opencode debug agent <name>` do not exist on v2 (verified on 2.2.2): both fall through to CLI help text and exit 0, so a scripted check built on them silently passes while verifying nothing. Plans and maintenance notes must name the v2 command.

## Alternatives rejected
- Keep the v1-era names in plans and docs: they exit 0 via help-text fallthrough, producing false-positive verification.
- Validate by parsing `~/.config/opencode/agents/*.md` frontmatter directly: duplicates opencode's own resolution (provider expansion, defaults) and drifts from what the harness actually loads.

## Revisit when
opencode renames or removes `opencode debug agents` (re-check on the next opencode major), or reintroduces per-agent debug output.

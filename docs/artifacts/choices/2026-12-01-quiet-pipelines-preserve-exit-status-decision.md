# Quiet verification pipelines preserve the command's exit status

- Date: 2026-12-01
- Status: active
- Source: `docs/artifacts/features/token-efficient-subagents/2026-12-01-token-efficient-subagents-report.md` (fix commits `8d12fa1` skills, `fbcbb26` matrium)

## Choice
Every quiet verification pipeline (`<cmd> 2>&1 | tee <log> | tail -n N`) must preserve the command's exit status: append `; test ${PIPESTATUS[0]} -eq 0` in the same shell invocation (bash), both in agent definitions that teach the pattern and in any project AGENTS.md that documents quiet build/test commands. Without the guard the pipeline returns `tail`'s exit status, so a failing build or test exits 0 and an exit-code-based check silently passes. Token reduction is quality-neutral: quiet output must never change what a check reports.

## Alternatives rejected
- `set -o pipefail`: session-global when set as a separate command (it changes every later pipeline in that shell) or a per-command prefix, and it returns the rightmost non-zero status rather than the status of the command under test.
- Drop the tail and stream full output: restores the streamed-output token cost the quiet form exists to remove.
- Rely on the agent grepping the tee log on failure: discipline-based; exit-code-based checks still silently pass, and nothing forces the grep.

## Revisit when
Commands must run under a shell without bash `PIPESTATUS` (POSIX sh, dash), or the harness gains structured exit-code capture for piped commands that makes the guard redundant. Known shape constraint: the guard works only when the pipeline and the test share one shell invocation; split invocations fail safe (exit 2, no silent pass) but with a cryptic message, so the inline `; test ...` form is the safe default wherever the command fence controls the whole invocation.

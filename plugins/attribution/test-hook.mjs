// plugins/attribution/test-hook.mjs
// Hermetic test for the commit-msg trailer rewrite: runs the real hook
// via sh against temp message files with a controlled environment.
// Run: node plugins/attribution/test-hook.mjs
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const HOOK_PATH = fileURLToPath(new URL("../../.githooks/commit-msg", import.meta.url))
const BLOCK = "Co-Authored-By: zai/GLM-5.3\nAgent-Role: executor"
const CANON = `${BLOCK}\n`
const TMP_ROOT = mkdtempSync(join(tmpdir(), "attrib-hook-"))

function runHook(content, { attribution = true, twice = false } = {}) {
  const file = join(TMP_ROOT, `msg-${Math.random().toString(36).slice(2)}`)
  writeFileSync(file, content)
  const env = { PATH: process.env.PATH, TMPDIR: TMP_ROOT }
  if (attribution) env.OPENCODE_ATTRIBUTION = BLOCK
  const result = spawnSync("sh", [HOOK_PATH, file], { env, encoding: "utf8" })
  let second = null
  if (twice && result.status === 0) {
    second = spawnSync("sh", [HOOK_PATH, file], { env, encoding: "utf8" })
  }
  return { status: result.status, output: readFileSync(file, "utf8"), second }
}

const cases = []

cases.push(["no env, no trailers: unchanged", () => {
  const r = runHook("feat(attribution): subject\n\nbody\n", { attribution: false })
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat(attribution): subject\n\nbody\n")
}])

cases.push(["no env, hand trailers: unchanged", () => {
  const r = runHook("feat: subject\n\nCo-Authored-By: wrong/Model\nAgent-Role: executor\n", { attribution: false })
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat: subject\n\nCo-Authored-By: wrong/Model\nAgent-Role: executor\n")
}])

cases.push(["env, no trailers: block appended", () => {
  const r = runHook("feat: subject\n\nbody\n")
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat: subject\n\nbody\n\n" + CANON)
}])

cases.push(["env, wrong hand trailers: replaced", () => {
  const r = runHook("feat: subject\n\nCo-Authored-By: Claude 3.5\nAgent-Role: planner\n")
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat: subject\n\n" + CANON)
}])

cases.push(["env, orphaned trailers: repaired", () => {
  const r = runHook("feat: subject\n\nCo-Authored-By: wrong/Model\n\nAgent-Role: executor\n")
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat: subject\n\n" + CANON)
}])

cases.push(["env, mixed trailer paragraph: signed-off kept", () => {
  const r = runHook("feat: subject\n\nbody\n\nSigned-off-by: ruben\nCo-Authored-By: wrong/Model\n")
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat: subject\n\nbody\n\nSigned-off-by: ruben\n" + CANON)
}])

cases.push(["env, body prose quoting trailer: untouched", () => {
  const r = runHook("feat: subject\n\nCo-Authored-By: quoted prose\n\nbody prose\n")
  assert.equal(r.status, 0)
  assert.equal(r.output, "feat: subject\n\nCo-Authored-By: quoted prose\n\nbody prose\n\n" + CANON)
}])

cases.push(["env, revert subject: skipped", () => {
  const r = runHook("Revert \"feat: subject\"\n\nThis reverts commit abc.\n")
  assert.equal(r.status, 0)
  assert.equal(r.output, "Revert \"feat: subject\"\n\nThis reverts commit abc.\n")
}])

cases.push(["env, idempotent under rerun", () => {
  const r = runHook("feat: subject\n\nbody\n", { twice: true })
  assert.equal(r.status, 0)
  assert.equal(r.second.status, 0)
  assert.equal(r.output, "feat: subject\n\nbody\n\n" + CANON)
}])

cases.push(["bad subject: rejected regardless of env", () => {
  const r = runHook("not a conventional subject\n")
  assert.equal(r.status, 1)
}])

let failed = 0
for (const [name, fn] of cases) {
  try {
    fn()
    console.log(`ok ${name}`)
  } catch (error) {
    failed++
    console.error(`FAIL ${name}: ${error && error.message}`)
  }
}
rmSync(TMP_ROOT, { recursive: true, force: true })
if (failed > 0) {
  console.error(`${failed} failure(s)`)
  process.exit(1)
}
console.log("all hook checks passed")

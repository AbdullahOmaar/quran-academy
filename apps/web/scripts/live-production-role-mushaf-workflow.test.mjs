import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const workflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8')
const followUpBranch = 'fix/wird-postdeploy-squash-pr-resolution-2026-12-25'

test('post-deploy classification resolves the exact merged PR from the deployed merge commit', () => {
  for (const marker of [
    '/pulls?state=closed&sort=updated&direction=desc&per_page=100',
    '.merge_commit_sha == $deployed_sha',
    '.merged_at != null',
    'merged_target_pr=',
    '.head.ref',
    '[ "$merged_pr_merge_sha" = "$DEPLOYED_HEAD_SHA" ]',
    'wird22_readonly=true',
    'wird28_postdeploy=true',
    'ui_ux_only=true',
    'Expected WIRD-22/WIRD-28 post-deploy proofs were not enabled for this merged batch'
  ]) {
    assert.ok(workflow.includes(marker), 'missing workflow contract: ' + marker)
  }
  assert.ok(workflow.split(followUpBranch).length - 1 >= 5)
  assert.ok(workflow.includes('jq -c --arg deployed_sha "$DEPLOYED_HEAD_SHA"'))
  assert.doesNotMatch(workflow, /commits\/\$DEPLOYED_HEAD_SHA\/pulls/)
  assert.doesNotMatch(workflow, /Merge pull request #\(\[0-9\]\+\) from/)
})

test('WIRD-28 uses the exact bundle from the live readiness summary in both capture paths', () => {
  assert.ok(workflow.includes('artifacts/live-production-readiness/summary.json'))
  assert.ok(workflow.includes('expectedSha'))
  assert.ok(workflow.includes('deployedSha'))
  assert.ok(workflow.includes('steps.live_bundle.outputs.bundle'))
  assert.equal(
    (workflow.match(/LIVE_EXPECTED_BUNDLE: \$\{\{ steps\.live_bundle\.outputs\.bundle \}\}/g) || []).length,
    2
  )
  assert.doesNotMatch(workflow, /LIVE_EXPECTED_BUNDLE: \/assets\/index-BGMXyEro\.js/)
})

test('the follow-up remains UI/UX-only and keeps live class/session writes gated off', () => {
  assert.ok(workflow.includes(followUpBranch))
  assert.ok(workflow.includes('UI/UX review PR only: live screenshots and read-only role checks; no live class/session writes.'))
  assert.ok(workflow.includes("github.event_name == 'workflow_run'"))
})

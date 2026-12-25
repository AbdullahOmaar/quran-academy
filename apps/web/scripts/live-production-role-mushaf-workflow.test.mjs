import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const workflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8')
const followUpBranch = 'fix/wird-postdeploy-readonly-2026-12-25'

test('post-deploy classification resolves the exact merged PR from the deployed merge commit', () => {
  for (const marker of [
    'git show -s --format=%B "$DEPLOYED_HEAD_SHA"',
    'Merge pull request #([0-9]+) from',
    '/pulls/$merged_pr_number',
    '.merge_commit_sha',
    '.head.ref',
    '.merged',
    '[ "$merged_pr_merged" = "true" ]',
    '[ "$merged_pr_merge_sha" = "$DEPLOYED_HEAD_SHA" ]',
    'wird22_readonly=true',
    'wird28_postdeploy=true',
    'ui_ux_only=true'
  ]) {
    assert.ok(workflow.includes(marker), `missing workflow contract: ${marker}`)
  }
  assert.ok((workflow.match(new RegExp(followUpBranch.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\    '.merged',
    'wird22_readonly=true',
    'wird28_postdeploy=true',
    followUpBranch
  ]) {
    assert.ok(workflow.includes(marker), `missing workflow contract: ${marker}`)
  }
})'), 'g')) || []).length >= 5)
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

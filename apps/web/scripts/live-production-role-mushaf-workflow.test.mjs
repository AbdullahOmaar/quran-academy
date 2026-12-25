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


test('WIRD-10/14/17 evidence closeout is forced UI/UX-only and never enters production-write mode',()=>{
 const batchBranch='evidence/wird-10-14-28-natural-readonly-closeout-2026-12-25';
 assert.ok(workflow.includes(batchBranch));
 const lines=workflow.split('\\n');
 const writeGuard=lines.find(line=>line.includes('if [ "$LIVE_DEMO_ALLOW_PRODUCTION_WRITES" = "true" ]'));
 assert.ok(writeGuard?.includes('[ "$PR_HEAD_REF" != "'+batchBranch+'" ]'),'branch must be excluded from production-write opt-in');
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && {'));
 assert.ok(prClassifier?.includes('[ "$PR_HEAD_REF" = "'+batchBranch+'" ]'),'PR event must be classified UI/UX-only');
 const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
 assert.ok(mergedClassifier?.includes('.head.ref == "'+batchBranch+'"'),'post-deploy workflow_run must retain UI/UX-only classification');
 const waitingCapture=lines.find(line=>line.includes("id: live_production_teacher_waiting"));
 const waitingCondition=lines[lines.indexOf(waitingCapture)+1];
 assert.ok(waitingCondition.includes(batchBranch),'teacher waiting capture is read-only and records the owner blocker');
 assert.ok(!lines.some(line=>line.includes('wird28_live_matrix')&&line.includes(batchBranch)),'do not run fault-injected WIRD-28 matrix as natural evidence');
});

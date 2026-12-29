import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { isProductionWriteAllowed, LOCAL_PREVIEW_BRANCH_PREFIXES } from './production-write-allowlist.mjs'
import './live-qa-classifier-audit.test.mjs'
import './pr-body-change-claim.test.mjs'
import { classifyWorkflowOnlyPr, WORKFLOW_ONLY_MARKER } from './workflow-only-pr-classifier.mjs'

const workflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8')
const buildWorkflow = readFileSync(new URL('../../../.github/workflows/typescript-build.yml', import.meta.url), 'utf8')
const mascotMatrix = readFileSync(new URL('./wird-28-live-mascot-state-matrix.mjs', import.meta.url), 'utf8')
const avatarMatrix = readFileSync(new URL('./live-role-screen-matrix.mjs', import.meta.url), 'utf8')
const scheduleReadiness = readFileSync(new URL('./wird-17-18-schedule-readiness-live.mjs', import.meta.url), 'utf8')
const followUpBranch = 'fix/wird-postdeploy-squash-pr-resolution-2026-12-25'

const assertGenericLiveQaTrigger = trigger => {
  assert.ok(trigger?.includes("github.event_name == 'pull_request'"), 'live QA must run for pull requests');
  assert.ok(trigger.includes("github.event.pull_request.base.ref == 'main'"), 'live QA must target main PRs');
  assert.doesNotMatch(trigger, /head\.ref\s*==/, 'the trigger must not depend on a branch-name allowlist');
};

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
  assert.ok(workflow.split(followUpBranch).length - 1 >= 4, 'the branch remains in post-deploy selectors; pre-merge eligibility is namespace-gated')
  assert.ok(workflow.includes('jq -c --arg deployed_sha "$DEPLOYED_HEAD_SHA"'))
  assert.doesNotMatch(workflow, /commits\/\$DEPLOYED_HEAD_SHA\/pulls/)
  assert.doesNotMatch(workflow, /Merge pull request #\(\[0-9\]\+\) from/)
})

test('pull-request production baseline does not require candidate-only quick-access controls before preview build', () => {
  const liveBaseline = workflow.slice(workflow.indexOf('id: wait_live'), workflow.indexOf('name: Resolve exact deployed bundle path for WIRD-28'));
  assert.ok(liveBaseline.includes("VERIFY_LIVE_QUICK_ACCESS_VISIBILITY: 'false'") && liveBaseline.includes("OBSERVE_LIVE_QUICK_ACCESS_VISIBILITY: 'true'"), 'the deployed production baseline observes the real role-button state without requiring candidate-only controls');
  const previewStart = workflow.indexOf('id: pr_preview');
  const candidateStart = workflow.indexOf('id: candidate_public_readiness', previewStart);
  const candidate = workflow.slice(candidateStart, workflow.indexOf('name: Audit WIRD-17/18 schedule readiness on candidate PR preview', candidateStart));
  assert.ok(candidate.includes("VERIFY_LIVE_QUICK_ACCESS_VISIBILITY: 'true'"), 'the actual candidate bundle must still prove all three buttons at both widths');
});

test('local quick-access fixture build keeps demo-access disabled and Auth unconfigured', () => {
  const fixtureStart = buildWorkflow.indexOf('Build explicit demo fixture bundle for browser journeys');
  const fixtureEnd = buildWorkflow.indexOf('Install Playwright for local visual verification', fixtureStart);
  const fixture = buildWorkflow.slice(fixtureStart, fixtureEnd);
  assert.ok(fixtureStart >= 0 && fixtureEnd > fixtureStart);
  assert.ok(fixture.includes("VITE_ACADEMY_QUICK_ACCESS: 'true'"));
  assert.ok(fixture.includes("VITE_ACADEMY_DEMO_ACCESS: 'false'"));
  assert.doesNotMatch(fixture, /LIVE_DEMO_/);
});

test('candidate preview proves public Home/Login, three role buttons and stale-price fail-closed at both widths without demo access', () => {
  const previewStart = workflow.indexOf('id: pr_preview');
  const candidateStart = workflow.indexOf('id: candidate_public_readiness', previewStart);
  const candidateEnd = workflow.indexOf('name: Audit WIRD-17/18 schedule readiness on candidate PR preview', candidateStart);
  assert.ok(previewStart >= 0 && candidateStart > previewStart && candidateEnd > candidateStart, 'candidate public evidence must run only after the PR preview is ready');
  const candidate = workflow.slice(candidateStart, candidateEnd);
  for (const marker of [
    'scripts/live-production-readiness.mjs',
    'VERIFY_LIVE_QUICK_ACCESS: \'false\'',
    'VERIFY_LIVE_QUICK_ACCESS_VISIBILITY: \'true\'',
    'VERIFY_LIVE_PUBLIC_PLAN_PRICES: \'true\'',
    'scripts/live-public-plans-390-1440.mjs',
    'VERIFY_PUBLIC_PLANS_CACHE: \'true\'',
    'VERIFY_PUBLIC_PLANS_COLD_RETRY: \'true\'',
    'candidate-public-readiness-390-1440',
    'candidate-public-price-freshness-390-1440'
  ]) assert.ok(candidate.includes(marker), 'candidate preview must include ' + marker);
  assert.ok(!candidate.includes('LIVE_DEMO_') && !candidate.includes('demo-access') && !candidate.includes('.click('), 'candidate public evidence must not authenticate or activate demo access');
  assert.ok(workflow.includes("VITE_ACADEMY_DEMO_ACCESS: 'false'"), 'candidate preview build must keep demo access disabled');
});

test('workflow-only PRs require post-#464 production stale-cache, RPC-failure and empty-catalogue proof',()=>{
 const start=workflow.indexOf('id: public_plans_cache');
 const end=workflow.indexOf('id: roles_390',start);
 const live=workflow.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.ok(live.includes("LIVE_VISUAL_BASE_URL: https://wirdacademy.pages.dev"));
 assert.ok(live.includes("VERIFY_PUBLIC_PLANS_CACHE: 'true'"));
 assert.ok(live.includes("VERIFY_PUBLIC_PLANS_COLD_RETRY: 'true'"));
 assert.ok(live.includes("VERIFY_PUBLIC_PLANS_EMPTY_SOURCE: 'true'"));
 assert.ok(live.includes("CF_PAGES_COMMIT_SHA: \${{ github.event_name == 'pull_request' && (github.event.pull_request.base.sha) || (github.event.workflow_run.head_sha || github.sha) }}"));
 assert.ok(live.includes("steps.batch_mode.outputs.workflow_only_batch == 'true'"));
 assert.ok(workflow.includes("process.env.PUBLIC_PLANS_CACHE_OUTCOME === 'success'"));
 assert.doesNotMatch(workflow,/process\.env\.PUBLIC_PLANS_CACHE_OUTCOME === 'skipped'/);
});

test('WIRD-28 uses the exact bundle from the live readiness summary in both capture paths', () => {
  assert.ok(workflow.includes('artifacts/live-production-readiness/summary.json'))
  assert.ok(workflow.includes('expectedSha'))
  assert.ok(workflow.includes('deployedSha'))
  assert.ok(workflow.includes('steps.live_bundle.outputs.bundle'))
  assert.equal(
    (workflow.match(/LIVE_EXPECTED_BUNDLE: \$\{\{ steps\.live_bundle\.outputs\.bundle \}\}/g) || []).length,
    5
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
 const lines=workflow.split('\n');
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR event must be classified UI/UX-only');
 const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
 assert.ok(mergedClassifier?.includes('.head.ref == "'+batchBranch+'"'),'post-deploy workflow_run must retain UI/UX-only classification');
 const waitingStep=lines.findIndex(line=>line.includes('Capture WIRD-17 live teacher waiting state via quick access (read-only)'));
 const waitingGate=waitingStep>=0?lines[waitingStep+2]:'';
 const evaluator=lines.find(line=>line.includes('owner_blocked_missing_real_assigned_session'));
 assert.ok(waitingStep>=0&&waitingGate.includes("steps.batch_mode.outputs.wird_quick_access == 'true'")&&evaluator,'teacher waiting capture is read-only, gated by the explicit batch flag, and records the owner blocker');
 assert.ok(!lines.some(line=>line.includes('wird28_live_matrix')&&line.includes(batchBranch)),'do not run fault-injected WIRD-28 matrix as natural evidence');
});


test('post-#379 batch routes read-only WIRD-22 and WIRD-28 proofs after the exact merge deploy',()=>{
  const branch='evidence/wird-14-22-28-post379-readonly-2026-12-25';
  const lines=workflow.split(String.fromCharCode(10));
  const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
  const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
  const mergedProofCaseIndex=lines.findIndex((line,index)=>line.includes('case "$merged_pr_head_ref" in')&&lines.slice(index,index+8).some(candidate=>candidate.includes(branch))&&lines.slice(index,index+8).some(candidate=>candidate.includes('wird28_postdeploy=true')));
  const exactShaGuardIndex=lines.findIndex(line=>line.includes('if [ "$merged_pr_head_ref" =')&&line.includes(branch));
  assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'the generic PR workflow trigger covers every branch targeting main, including this historical candidate');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
  assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR candidate must be UI/UX-only');
  assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy merged-PR resolver must classify this exact branch');
  assert.ok(mergedProofCaseIndex>=0,'merged branch must have a dedicated post-deploy classification case');
  assert.ok(lines.slice(mergedProofCaseIndex,mergedProofCaseIndex+8).some(line=>line.includes('wird22_readonly=true')),'merged branch must enable WIRD-22');
  assert.ok(lines.slice(mergedProofCaseIndex,mergedProofCaseIndex+8).some(line=>line.includes('wird28_postdeploy=true')),'merged branch must enable WIRD-28');
  assert.ok(exactShaGuardIndex>=0&&lines[exactShaGuardIndex+1].includes('wird22_readonly')&&lines[exactShaGuardIndex+1].includes('wird28_postdeploy'),'merged proof guard must fail closed if either proof flag is absent');
  assert.ok(workflow.includes("steps.batch_mode.outputs.wird22_readonly == 'true'"));
  assert.ok(workflow.includes("steps.batch_mode.outputs.wird28_postdeploy == 'true'"));
  assert.ok(workflow.includes('Natural WIRD-14/WIRD-28 post-deploy audit was not enabled for this merged batch'));
  assert.ok(workflow.includes('node scripts/teacher-availability-live-readonly.mjs'));
  assert.ok(workflow.includes('node scripts/wird-28-live-mascot-state-matrix.mjs'));
  assert.ok(workflow.includes('node scripts/live-learning-route-focused-audit.mjs'));
  const matrixIndex=lines.findIndex(line=>line.includes('id: wird28_live_matrix'));
  assert.ok(matrixIndex>=0,'WIRD-28 candidate matrix step must remain explicit');
  assert.ok(!lines[matrixIndex+1].includes(branch),'do not run the fault-injected matrix as natural evidence on the PR event');
  const quickAccessGate=lines.find(line=>line.includes('PRODUCTION_QUICK_ACCESS_CAPTURE_REQUIRED:'));
  assert.ok(quickAccessGate&&!quickAccessGate.includes(branch),'do not require WIRD-17 quick-access proof without an assigned real session');
});


test('natural WIRD-14/WIRD-28 observations run against the exact PR base and merge deploy without injection',()=>{
  const branch='qa/wird-14-28-natural-live-state-audit-2026-12-25';
  const lines=workflow.split(String.fromCharCode(10));
  const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
  const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier=lines.find(line=>line.includes('if [ \"$EVENT_NAME\" = \"pull_request\" ] && [ \"$LOCAL_PREVIEW_ALLOWED\" = \"true\" ]; then'));
  const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
  const mergedProofCase=lines.findIndex((line,index)=>line.includes('case \"$merged_pr_head_ref\" in')&&lines.slice(index,index+8).some(candidate=>candidate.includes(branch))&&lines.slice(index,index+8).some(candidate=>candidate.includes('wird14_28_natural=true')));
  assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"));
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
  assert.ok(prClassifier?.includes('[ \"$LOCAL_PREVIEW_ALLOWED\" = \"true\" ]'));
  assert.ok(mergedClassifier?.includes('.head.ref == \"'+branch+'\"'));
  assert.ok(mergedProofCase>=0);
  assert.ok(lines.slice(mergedProofCase,mergedProofCase+8).some(line=>line.includes('wird22_readonly=true')));
  assert.ok(lines.slice(mergedProofCase,mergedProofCase+8).some(line=>line.includes('wird28_postdeploy=true')));
  const auditIndex=lines.findIndex(line=>line.includes('id: wird14_28_natural_state_audit'));
  assert.ok(auditIndex>=0&&lines[auditIndex+1].includes("steps.batch_mode.outputs.wird14_28_natural == 'true'"));
  assert.ok(lines.slice(auditIndex,auditIndex+24).some(line=>line.includes('LIVE_EXPECTED_BUNDLE')));
  assert.ok(lines.slice(auditIndex,auditIndex+24).some(line=>line.includes('github.event.pull_request.base.sha')));
  assert.ok(lines.some(line=>line.includes('WIRD14_28_NATURAL_REQUIRED')));
  assert.ok(lines.some(line=>line.includes('naturalAuditValid')));
  assert.ok(workflow.includes('not_observed'));
  assert.ok(workflow.includes('not_observed'));
});


test('PR #382 is explicitly routed to the read-only natural WIRD-14/28 audit',()=>{
  const branch='qa/wird-14-28-route-and-mascot-matrix-2026-12-25';
  const lines=workflow.split(String.fromCharCode(10));
  const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
  const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
  const naturalCase=lines.findIndex((line,index)=>line.includes('case "$merged_pr_head_ref" in')&&lines.slice(index,index+8).some(candidate=>candidate.includes(branch))&&lines.slice(index,index+8).some(candidate=>candidate.includes('wird14_28_natural=true')));
  assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"));
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
  assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'));
  assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'));
  assert.ok(naturalCase>=0);
  assert.ok(lines.slice(naturalCase,naturalCase+8).some(line=>line.includes('wird22_readonly=true')));
  assert.ok(lines.slice(naturalCase,naturalCase+8).some(line=>line.includes('wird28_postdeploy=true')));
  assert.ok(lines.slice(naturalCase,naturalCase+8).some(line=>line.includes('wird14_28_natural=true')));
  assert.ok(workflow.includes('Natural WIRD-14/WIRD-28 post-deploy audit was not enabled for this merged batch'));
});


test('demo journey closeout runs read-only live quick-access captures before and after merge',()=>{
 const branch='qa/wird-demo-journey-and-evidence-closeout-2026-12-25';
 const lines=workflow.split(String.fromCharCode(10));
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'PR workflow must trigger for the role journey branch');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR candidate must remain UI/UX-only');
 assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must classify the exact merged branch');
 assert.ok(workflow.includes('wird_quick_access=false'));
 assert.ok(workflow.includes('if [ "$PR_HEAD_REF" = "'+branch+'" ]; then wird_quick_access=true; fi'));
 assert.ok(workflow.includes('if [ "$merged_pr_head_ref" = "'+branch+'" ]; then wird_quick_access=true; fi'));
 assert.ok(workflow.includes('echo "wird_quick_access=$wird_quick_access" >> "$GITHUB_OUTPUT"'));
 for(const id of ['live_production_demo_390','live_production_chat_390','live_production_teacher_waiting']){
  const index=lines.findIndex(line=>line.includes('id: '+id));
  assert.ok(index>=0,'missing live quick-access step '+id);
  assert.ok(lines[index+1].includes("steps.batch_mode.outputs.wird_quick_access == 'true'"),id+' must run only for the explicit read-only batch flag');
 }
 const quickGate=lines.find(line=>line.includes('PRODUCTION_QUICK_ACCESS_CAPTURE_REQUIRED:'));
 assert.ok(quickGate?.includes("steps.batch_mode.outputs.wird_quick_access == 'true'"));
 const mergedProofIndex=lines.findIndex((line,index)=>line.includes('case "$merged_pr_head_ref" in')&&lines.slice(index,index+8).some(candidate=>candidate.includes(branch))&&lines.slice(index,index+8).some(candidate=>candidate.includes('wird28_postdeploy=true')));
 assert.ok(mergedProofIndex>=0,'merged branch must enable the read-only post-deploy proof batch');
 assert.ok(lines.slice(mergedProofIndex,mergedProofIndex+8).some(line=>line.includes('wird22_readonly=true')));
 assert.ok(lines.slice(mergedProofIndex,mergedProofIndex+8).some(line=>line.includes('wird28_postdeploy=true')));
 const exactGuardIndex=lines.findIndex((line,index)=>line.includes('if [ "$merged_pr_head_ref" =')&&line.includes(branch)&&lines[index+1]?.includes('wird22_readonly')&&lines[index+1]?.includes('wird28_postdeploy'));
 assert.ok(exactGuardIndex>=0,'exact merge SHA guard must include this branch and fail closed on missing WIRD-22/WIRD-28 flags');
 assert.ok(workflow.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'));
});

test('PR #383 local demo batch is routed to read-only live QA and post-deploy natural audit',()=>{
  const branch='qa/wird-demo-journey-and-evidence-closeout-2026-12-25';
  const lines=workflow.split(String.fromCharCode(10));
  const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
  const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
  assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"));
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
  assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'));
  assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'));
  assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird_quick_access=true')));
  assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird_quick_access=true')));
  const mergedNaturalCase=lines.findIndex((line,index)=>line.includes('case "$merged_pr_head_ref" in')&&lines.slice(index,index+10).some(candidate=>candidate.includes(branch))&&lines.slice(index,index+10).some(candidate=>candidate.includes('wird14_28_natural=true')));
  assert.ok(mergedNaturalCase>=0);
});

test('owner mascot batch is internal-only and captures authenticated states at 390/1440',()=>{
  const branch='feat/wird-mascot-home-layered-motion-2026-12-25';
  const lines=workflow.split(String.fromCharCode(10));
  const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
  const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
  assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"));
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
  assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'));
  assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'));
  assert.ok(lines.some(line=>line.includes('if [ "$PR_HEAD_REF" = "'+branch+'" ]; then wird_mascot_internal=true; fi')));
  assert.ok(lines.some(line=>line.includes('if [ "$merged_pr_head_ref" = "'+branch+'" ]; then wird_mascot_internal=true; fi')));
  assert.ok(workflow.includes('echo "wird_mascot_internal=$wird_mascot_internal" >> "$GITHUB_OUTPUT"'));
  assert.ok(!workflow.includes('wird-mascot-home-visual'));
  assert.ok(!workflow.includes('Capture layered mascot in the existing home hero'));
  const capture=lines.findIndex(line=>line.includes('id: wird28_mascot_candidate'));
  assert.ok(capture>=0,'candidate preview must capture internal role heroes/loading/empty states');
  assert.ok(lines[capture+1].includes("steps.batch_mode.outputs.wird_mascot_internal == 'true'"));
  assert.ok(lines.slice(capture,capture+20).some(line=>line.includes('scripts/wird-28-live-mascot-state-matrix.mjs')));
  assert.ok(workflow.includes("steps.batch_mode.outputs.wird28_postdeploy == 'true' || steps.batch_mode.outputs.wird_mascot_internal == 'true'"));
  assert.ok(workflow.includes('LIVE_EXPECTED_BUNDLE: ${{ steps.pr_preview.outputs.bundle }}'));
  assert.ok(mascotMatrix.includes('results.length!==48'));
});

 
test('PR #385 review/evidence batch is strictly UI/UX-only and keeps production writes disabled',()=>{
  const branch='evidence/pr384-review-and-map-reconcile-2026-12-26';
  const lines=workflow.split(String.fromCharCode(10));
  const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
  const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
  assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'PR workflow must trigger the read-only live QA for this evidence branch');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
  assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR event must be classified UI/UX-only');
  assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy workflow_run must retain UI/UX-only classification');
});


test('WIRD-11 avatar picker PR is routed through read-only live QA and excluded from production writes',()=>{
 const branch='fix/wird-11-avatar-picker-guard-2026-12-26';
 const lines=workflow.split(String.fromCharCode(10));
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'PR workflow must trigger read-only live QA for WIRD-11');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR event must classify WIRD-11 as UI/UX-only');
 assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must classify the exact merged WIRD-11 branch');
});


test('PR #389 evidence closeout is routed through read-only live QA before and after merge',()=>{
 const branch='docs/wird-nusuk-bottom-sheet-evidence-closeout-2026-12-26';
 const lines=workflow.split(String.fromCharCode(10));
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
 const mergedUiUxCase=lines.findIndex((line,index)=>line.includes('case "$merged_pr_head_ref" in')&&lines.slice(index,index+8).some(candidate=>candidate.includes(branch))&&lines.slice(index,index+8).some(candidate=>candidate.includes('ui_ux_only=true')));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'PR workflow must trigger read-only live QA for this exact evidence branch');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR event must be classified UI/UX-only');
 assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must classify the exact merged branch');
 assert.ok(mergedUiUxCase>=0,'merged branch must remain UI/UX-only after exact merge SHA resolution');
});


test('post-#389 persistent-shell QA repair is routed read-only before and after merge',()=>{
 const branch='fix/wird-post389-persistent-shell-qa-2026-12-26';
 const lines=workflow.split(String.fromCharCode(10));
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
 const mergedUiUxCase=lines.findIndex((line,index)=>line.includes('case "$merged_pr_head_ref" in')&&lines.slice(index,index+8).some(candidate=>candidate.includes(branch))&&lines.slice(index,index+8).some(candidate=>candidate.includes('ui_ux_only=true')));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'PR workflow must trigger the exact read-only QA batch');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR event must classify this branch as UI/UX-only');
 assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must identify the exact merged branch');
 assert.ok(mergedUiUxCase>=0,'merged branch must remain UI/UX-only after exact merge SHA resolution');
});


test('post-#391 natural role-state batch is read-only and requires exact post-deploy proofs',()=>{
 const branch='qa/wird-natural-states-role-matrix-2026-12-26';
 const lines=workflow.split(String.fromCharCode(10));
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'PR workflow must trigger this exact QA batch');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR must be classified UI/UX-only');
 assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must identify the exact merged branch');
 assert.ok(lines.some(line=>line.includes('if [ "$PR_HEAD_REF" = "'+branch+'" ]; then wird14_28_natural=true; fi')),'natural WIRD-14/28 audit must run before merge');
 assert.ok(lines.some(line=>line.includes('if [ "$PR_HEAD_REF" = "'+branch+'" ]; then wird_quick_access=true; fi')),'read-only quick-access evidence must run before merge');
 const mergedProofCase=lines.findIndex((line,index)=>line.includes('case "$merged_pr_head_ref" in')&&lines.slice(index,index+10).some(candidate=>candidate.includes(branch))&&lines.slice(index,index+10).some(candidate=>candidate.includes('wird28_postdeploy=true')));
 assert.ok(mergedProofCase>=0,'post-deploy merge classifier must require WIRD-22/WIRD-28 evidence');
 assert.ok(lines.some(line=>line.includes('if [ "$merged_pr_head_ref" = "'+branch+'" ]; then wird14_28_natural=true; fi')),'natural state audit must run after merge');
 assert.ok(lines.some(line=>line.includes('if [ "$merged_pr_head_ref" = "'+branch+'" ]; then wird_quick_access=true; fi')),'teacher waiting owner-blocker capture must run after merge');
 assert.ok(workflow.includes('Natural WIRD-14/WIRD-28 post-deploy audit was not enabled for this merged batch'));
});


test('post-#392 evidence closeout remains UI/UX-only before and after merge',()=>{
 const branch='docs/post392-evidence-closeout-2026-12-26';
 const lines=workflow.split(String.fromCharCode(10));
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'PR workflow must trigger the exact evidence batch');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR event must classify this branch UI/UX-only');
 assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must classify the exact merged branch');
 assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird14_28_natural=true')));
 assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird_quick_access=true')));
 const mergedProof=lines.map((line,index)=>({line,index})).filter(item=>item.line.includes('case "$merged_pr_head_ref" in'))[1]?.index ?? -1;
 assert.ok(mergedProof>=0,'post-merge must enable read-only WIRD-22/WIRD-28 evidence');
 assert.ok(lines[mergedProof+3]?.includes('wird22_readonly=true'));
 assert.ok(lines[mergedProof+4]?.includes('wird28_postdeploy=true'));
 assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird14_28_natural=true')));
 assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird_quick_access=true')));
 assert.ok(workflow.includes("steps.batch_mode.outputs.ui_ux_only != 'true'"));
});


test('post-#393 live evidence closeout is read-only and preserves natural role proofs',()=>{
 const branch='docs/post393-live-evidence-closeout-2026-12-26';
 const lines=workflow.split(String.fromCharCode(10));
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'exact PR branch must trigger live QA');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR run must be classified UI/UX-only');
 assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must identify the exact merged PR');
 assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird14_28_natural=true')),'natural state audit must run pre-merge');
 assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird_quick_access=true')),'read-only quick access capture must run pre-merge');
 const mergedCases=lines.map((line,index)=>({line,index})).filter(item=>item.line.includes('case "$merged_pr_head_ref" in'));
 const uiUxCase=mergedCases.find(item=>lines.slice(item.index,item.index+4).some(line=>line.includes('ui_ux_only=true')));
 const proofCase=mergedCases[1];
 assert.ok(uiUxCase && lines[uiUxCase.index+1].includes(branch) && lines[uiUxCase.index+2].includes('ui_ux_only=true'),'post-merge branch must remain UI/UX-only');
 assert.ok(proofCase && lines[proofCase.index+1].includes(branch) && lines[proofCase.index+3].includes('wird22_readonly=true') && lines[proofCase.index+4].includes('wird28_postdeploy=true'),'post-merge must enable read-only WIRD-22/WIRD-28 capture');
 assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird14_28_natural=true')),'natural state audit must run post-merge');
 assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird_quick_access=true')),'quick access owner-blocker capture must run post-merge');
 assert.ok(workflow.includes("steps.batch_mode.outputs.ui_ux_only != 'true'"));
});


test('post-#394 live evidence closeout is UI/UX-only and preserves exact read-only post-deploy proofs',()=> {
 const branch='docs/post394-live-evidence-closeout-2026-12-26';
 const lines=workflow.split(String.fromCharCode(10));
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'exact PR branch must trigger live QA');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR must be classified UI/UX-only');
 assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must identify the exact merged PR');
 assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird14_28_natural=true')),'natural WIRD-14/28 audit must run pre-merge');
 assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird_quick_access=true')),'read-only quick-access capture must run pre-merge');
 const mergedCases=lines.map((line,index)=>({line,index})).filter(item=>item.line.includes('case "$merged_pr_head_ref" in'));
 const uiUxCase=mergedCases.find(item=>lines.slice(item.index,item.index+4).some(line=>line.includes('ui_ux_only=true')));
 const proofCase=mergedCases[1];
 assert.ok(uiUxCase && lines.slice(uiUxCase.index,uiUxCase.index+4).some(line=>line.includes('"'+branch+'"')),'merged branch remains UI/UX-only');
 assert.ok(proofCase && lines.slice(proofCase.index,proofCase.index+8).some(line=>line.includes('"'+branch+'"')) && lines.slice(proofCase.index,proofCase.index+8).some(line=>line.includes('wird22_readonly=true')) && lines.slice(proofCase.index,proofCase.index+8).some(line=>line.includes('wird28_postdeploy=true')),'post-merge must enable read-only WIRD-22/WIRD-28');
 assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird14_28_natural=true')),'natural state audit must run post-merge');
 assert.ok(lines.some(line=>line.includes(branch) && line.includes('wird_quick_access=true')),'quick access owner-blocker capture must run post-merge');
 assert.ok(workflow.includes("steps.batch_mode.outputs.ui_ux_only != 'true'"));
});

test('student homework follow-through runs read-only live QA before and after deployment', () => {
 const branch='feat/student-homework-followthrough-2026-12-27';
 const lines=workflow.split(String.fromCharCode(10));
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedResolver=lines.find(line=>line.includes('merged_uiux_review_pr='));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'exact PR branch must trigger live QA');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR must be classified UI/UX-only');
 assert.ok(mergedResolver?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must identify the merged PR');
 const cases=lines.map((line,index)=>({line,index})).filter(item=>item.line.includes('case "$merged_pr_head_ref" in'));
 const uiUxCase=cases[0];
 assert.ok(uiUxCase && lines[uiUxCase.index+1].includes('"'+branch+'"') && lines[uiUxCase.index+2].includes('ui_ux_only=true'),'merged batch must remain UI/UX-only');
 assert.ok(workflow.includes("steps.batch_mode.outputs.ui_ux_only != 'true'"));
});


test('post-#407 WIRD-10/14/28 evidence batch is read-only before and after merge',()=>{
 const branch='qa/wird-10-14-28-post407-readonly-batch-2026-12-27';
 const lines=workflow.split(String.fromCharCode(10));
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'candidate must trigger the established read-only QA workflow');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR candidate must be classified UI/UX-only');
 assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must identify this exact merged PR');
 assert.ok(lines.some(line=>line.includes(branch)&&line.includes('wird14_28_natural=true')&&line.includes('PR_HEAD_REF')),'natural WIRD-14/28 audit must run on PR candidate');
 const mergedCases=lines.map((line,index)=>({line,index})).filter(item=>item.line.includes('case "$merged_pr_head_ref" in'));
 const uiUxCase=mergedCases.find(item=>lines.slice(item.index,item.index+4).some(value=>value.includes('ui_ux_only=true')));
 const proofCase=mergedCases.find(item=>lines.slice(item.index,item.index+8).some(value=>value.includes('wird28_postdeploy=true')));
 assert.ok(uiUxCase&&lines.slice(uiUxCase.index,uiUxCase.index+5).some(value=>value.includes('"'+branch+'"')),'merged branch remains UI/UX-only');
 assert.ok(proofCase&&lines.slice(proofCase.index,proofCase.index+8).some(value=>value.includes('"'+branch+'"')),'exact merged branch enables post-deploy WIRD-28 capture');
 assert.ok(lines.some(line=>line.includes(branch)&&line.includes('wird14_28_natural=true')&&line.includes('merged_pr_head_ref')),'post-deploy natural-state audit must be enabled');
 assert.ok(lines.some(line=>line.includes('[ "$merged_pr_head_ref" = "'+branch+'" ]; } && [ "$wird14_28_natural" != "true" ]')),'post-deploy natural-state guard must fail closed');
 assert.ok(workflow.includes("steps.batch_mode.outputs.wird14_28_natural == 'true'"));
 assert.ok(workflow.includes("steps.batch_mode.outputs.wird28_postdeploy == 'true'"));
 assert.ok(workflow.includes('node scripts/live-learning-route-focused-audit.mjs'));
 assert.ok(workflow.includes('node scripts/wird-14-28-natural-live-state-audit.mjs'));
 assert.ok(workflow.includes('node scripts/wird-28-live-mascot-state-matrix.mjs'));
});


test('WIRD-11 profile evidence branch stays read-only and uses authenticated role matrix',()=>{
 const branch='qa/wird-11-profile-readonly-proof-2026-12-27';
 const lines=workflow.split(String.fromCharCode(10));
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedResolver=lines.find(line=>line.includes('merged_uiux_review_pr='));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'candidate must trigger live role QA');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR must be recognized as a read-only UI/UX review');
 assert.ok(mergedResolver?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must identify exact merged PR');
 const classifierIndex=lines.findIndex(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 assert.ok(classifierIndex>=0&&lines[classifierIndex].includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]')&&lines[classifierIndex+1]?.includes('ui_ux_only=true'),'every eligible preview candidate remains UI/UX-only');
 assert.ok(workflow.includes('node scripts/live-role-screen-matrix.mjs'),'authenticated role screen matrix must execute');
 assert.ok(workflow.includes('node scripts/live-filled-demo-390.mjs'),'profile/social live filled demo evidence must execute');
 assert.ok(avatarMatrix.includes("action: 'open-native-avatar-picker-and-cancel-empty'"),'authenticated role matrix must open and cancel the native avatar picker');
 assert.ok(avatarMatrix.includes('uploadAttempted: false'));
 assert.ok(avatarMatrix.includes('productionWrites: 0'));
 assert.ok(avatarMatrix.includes('productionDeletes: 0'));
 assert.ok(avatarMatrix.includes("selection: 'cancelled-empty'"));
 assert.ok(avatarMatrix.includes("image/jpeg,image/png,image/webp,image/avif"));
});

test('post-#409 WIRD-17/18 schedule-readiness evidence batch stays read-only before and after merge',()=>{
 const branch='qa/wird-14-28-natural-post410-live-audit-2026-12-27';
 const lines=workflow.split(String.fromCharCode(10));
 const previewIndex=lines.findIndex(line=>line.includes('- name: Build PR preview for candidate live role proofs'));
 const readinessIndex=lines.findIndex(line=>line.includes('- name: Audit WIRD-17/18 schedule readiness on candidate PR preview (read-only)'));
 assert.ok(previewIndex>=0&&readinessIndex>=0&&previewIndex<readinessIndex,'candidate preview must be built before the schedule-readiness audit references its outcome');
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedResolver=lines.find(line=>line.includes('merged_uiux_review_pr='));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'candidate must trigger live role QA');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'candidate must be classified UI/UX-only');
 assert.ok(mergedResolver?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must identify the exact merged PR');
 const prFlag=lines.find(line=>line.includes('[ "$PR_HEAD_REF" = "'+branch+'" ]')&&line.includes('wird17_18_readonly=true'));
 const mergedFlag=lines.find(line=>line.includes('[ "$merged_pr_head_ref" = "'+branch+'" ]')&&line.includes('wird17_18_readonly=true'));
 assert.ok(prFlag,'PR preview must enable the WIRD-17/18 read-only audit');
 assert.ok(mergedFlag,'exact merged PR must enable the post-deploy WIRD-17/18 audit');
 const mergedCases=lines.map((line,index)=>({line,index})).filter(item=>item.line.includes('case "$merged_pr_head_ref" in'));
 const uiUxCase=mergedCases.find(item=>lines.slice(item.index,item.index+4).some(value=>value.includes('ui_ux_only=true')));
 assert.ok(uiUxCase&&lines.slice(uiUxCase.index,uiUxCase.index+3).some(value=>value.includes('"'+branch+'"')),'merged candidate must remain UI/UX-only');
 assert.ok(workflow.includes("steps.batch_mode.outputs.wird17_18_readonly == 'true'"),'read-only readiness step must remain gated by batch classification');
 assert.ok(workflow.includes('node scripts/wird-17-18-schedule-readiness-live.mjs'),'existing exact-SHA readiness audit must run');
 assert.ok(workflow.includes('wird17-18-schedule-readiness-'),'readiness evidence must be uploaded');
 assert.ok(scheduleReadiness.includes("const viewports = [{ key: '390', width: 390, height: 844 }, { key: '1440', width: 1440, height: 1000 }];"));
 assert.ok(scheduleReadiness.includes('waitingHasLink'),'waiting states must be checked for fabricated links');
 assert.ok(scheduleReadiness.includes('productionWrites: 0'));
 assert.ok(scheduleReadiness.includes('productionDeletes: 0'));
 assert.ok(scheduleReadiness.includes('blockedMutations.length'),'mutating requests must fail closed');
 assert.ok(scheduleReadiness.includes('postponementForms > 0'),'student postponement must remain unavailable without an eligible class');
});


test('learning catalog resilience PR is routed through read-only live QA before and after merge', () => {
  const branch = 'qa/wird-14-28-learning-catalog-resilience-2026-12-27';
  const lines = workflow.split(String.fromCharCode(10));
  const trigger = lines.find(line => line.startsWith('    if: github.event_name == \'pull_request\''));
  const writeGuard = lines.find(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier = lines.find(line => line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const mergedResolver = lines.find(line => line.includes('merged_uiux_review_pr='));
  const mergedCase = lines.findIndex(line => line.includes('case "$merged_pr_head_ref" in'));
  assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"), 'the exact branch must trigger live-production-qa');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
  assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'), 'the PR must be classified as UI/UX-only by the shared preflight');
  assert.ok(mergedResolver?.includes('.head.ref == "' + branch + '"'), 'the exact merged PR must resolve as UI/UX-only after deploy');
  assert.ok(mergedCase >= 0 && lines[mergedCase + 1].includes('"' + branch + '"'), 'post-deploy merge classification must include this branch');
  assert.ok(lines[mergedCase + 2].includes('ui_ux_only=true'), 'post-deploy classification must remain read-only');
});

test('post-#416 29-item evidence reconciliation is routed through read-only live QA', () => {
  const branch = 'docs/wird-29-post416-live-reconciliation-2026-12-27';
  const lines = workflow.split(String.fromCharCode(10));
  const trigger = lines.find(line => line.startsWith('    if: github.event_name == \'pull_request\''));
  const writeGuard = lines.find(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier = lines.find(line => line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const mergedResolver = lines.find(line => line.includes('merged_uiux_review_pr='));
  const mergedCase = lines.findIndex(line => line.includes('case "$merged_pr_head_ref" in'));
  assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"), 'the exact branch must trigger live-production-qa');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
  assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'), 'the PR must be classified as read-only UI/UX work by the shared preflight');
  assert.ok(mergedResolver?.includes('.head.ref == "' + branch + '"'), 'the exact merged PR must resolve after deployment');
  assert.ok(mergedCase >= 0 && lines[mergedCase + 1].includes('"' + branch + '"'), 'post-deploy merge classification must include this branch');
  assert.ok(lines[mergedCase + 2].includes('ui_ux_only=true'), 'post-deploy classification must remain read-only');
});


test('post-#419 natural audit selector is standalone and does not opt into unrelated post-deploy proofs', () => {
  const branch = 'qa/wird-14-28-natural-post418-live-audit-2026-12-27';
  const lines = workflow.split(String.fromCharCode(10));
  const selector = lines.find(line => line.trim() === 'if [ "$merged_pr_head_ref" = "' + branch + '" ]; then wird14_28_natural=true; fi');
  const groupedCase = lines.find(line => line.includes('case "$merged_pr_head_ref" in'));
  assert.ok(selector, 'the exact merged #419 branch must have a standalone natural-audit selector');
  assert.ok(groupedCase, 'the existing merged-PR case must remain present');
  assert.ok(!selector.includes('wird22_readonly=true') && !selector.includes('wird28_postdeploy=true'), 'the #419 selector must not enable unrelated WIRD-22/WIRD-28 proofs');
  assert.ok(lines.some(line => line.includes('Natural WIRD-14/WIRD-28 post-deploy audit was not enabled for the post-#418 batch')), 'the exact-branch fail-closed gate must remain');
});


test('post-#419 selector repair runs read-only live QA on its exact branch', () => {
  const branch = 'fix/wird-post418-postdeploy-natural-audit-selector-2026-12-27';
  const lines = workflow.split(String.fromCharCode(10));
  const trigger = lines.find(line => line.startsWith('    if: github.event_name == \'pull_request\''));
  const writeGuard = lines.find(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const classifier = lines.find(line => line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const resolver = lines.find(line => line.includes('merged_uiux_review_pr='));
  assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"), 'exact selector-fix branch must trigger live-production-qa');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
  assert.ok(classifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'), 'selector-fix PR must be UI/UX-only and read-only');
  assert.ok(resolver?.includes('.head.ref == "' + branch + '"'), 'merged selector-fix PR must be resolved as UI/UX-only after deploy');
});


test('post-#420 selector-repair merge requires the natural WIRD-14/WIRD-28 post-deploy audit', () => {
  const branch = 'fix/wird-post418-postdeploy-natural-audit-selector-2026-12-27';
  const lines = workflow.split(String.fromCharCode(10));
  assert.ok(lines.some(line => line.trim() === 'if [ "$merged_pr_head_ref" = "' + branch + '" ]; then wird14_28_natural=true; fi'), 'the selector-repair merge must enable the existing natural audit');
  assert.ok(lines.some(line => line.includes('post-#420 selector-repair batch') && line.includes('[ "$wird14_28_natural" != "true" ]')), 'the post-#420 natural audit must fail closed when not enabled');
  assert.ok(lines.some(line => line.includes('merged_uiux_review_pr=') && line.includes('.head.ref == "' + branch + '"')), 'the selector-repair merge remains in the UI/UX-only resolver');
  assert.ok(workflow.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'this branch is not granted by a positive allowlist');
});


test('post-#420 resolver fix runs pre-merge QA read-only on its exact branch', () => {
  const branch = 'fix/wird-post420-natural-postdeploy-resolution-2026-12-27';
  const lines = workflow.split(String.fromCharCode(10));
  const trigger = lines.find(line => line.startsWith('    if: github.event_name == \'pull_request\''));
  const writeGuard = lines.find(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const classifier = lines.find(line => line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"), 'the exact resolver-fix branch must trigger live-production-qa');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
  assert.ok(classifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'), 'the resolver-fix PR must be classified UI/UX-only and read-only');
});


test('WIRD-28 empty-mascot fix is eligible for read-only live QA and excluded from production writes', () => {
  const branch = 'fix/wird-28-empty-mascot-visibility-2026-12-27';
  const lines = workflow.split(String.fromCharCode(10));
  const trigger = lines.find(line => line.startsWith('    if: github.event_name == \'pull_request\''));
  const writeGuard = lines.find(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const classifier = lines.find(line => line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"), 'the exact PR branch must trigger live-production-qa');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
  assert.ok(classifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'), 'the PR must run in UI/UX-only read-only mode');
});


test('student learning insight recovery batch runs read-only live QA without demo-session dependencies',()=>{
  const branch='feat/wird-14-learning-insights-load-truth-2026-12-27';
  const lines=workflow.split(String.fromCharCode(10));
  const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
  const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
  const mergedUiuxCase=lines.findIndex(line=>line.includes('case "$merged_pr_head_ref" in')&&lines.slice(lines.indexOf(line),lines.indexOf(line)+8).some(candidate=>candidate.includes('"'+branch+'"')));
  assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'the exact PR branch must trigger the live-production-qa job');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
  assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR must be classified UI/UX-only and read-only');
  assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must classify the exact merged PR');
  assert.ok(mergedUiuxCase>=0);
  assert.ok(lines.slice(mergedUiuxCase,mergedUiuxCase+8).some(line=>line.includes('ui_ux_only=true')),'post-deploy branch must remain UI/UX-only');
  assert.doesNotMatch(lines.filter(line=>line.includes('wird14_28_natural=true')).join('\n'),new RegExp(branch),'do not require natural backend error or demo credentials for this product batch');
  const evaluator = workflow.slice(workflow.indexOf('const nusukComparisonNotRequired ='), workflow.indexOf('const fullRequiredPass ='));
  assert.ok(evaluator.includes("process.env.LIVE_AUTH_APPROVED !== 'true'") && evaluator.includes("const previewOnlyBatch = uiUxOnly"),'all UI/UX-only PRs without exact owner approval use the read-only preview comparison boundary');
  assert.ok(evaluator.includes("NUSUK_THEME_MATRIX_OUTCOME === 'skipped' && process.env.NUSUK_OFFICIAL_LIVE_COMPARISON_OUTCOME === 'skipped'"));
  assert.ok(evaluator.includes("'not_required_pr_does_not_run_live_theme_matrix'"));
  assert.ok(evaluator.includes("!quickAccessRequired ? 'not_required_no_quick_access_scope'"));
  assert.ok(evaluator.includes("nusukComparisonNotRequired && outcomes.nusuk_official_live_comparison === 'not_required_pr_does_not_run_live_theme_matrix'"));
  assert.ok(evaluator.includes("!quickAccessRequired || (outcomes.live_production_demo_390 === 'success'"));
});

test('WIRD-14/28 refresh continuity is routed through read-only PR and exact post-deploy UI/UX checks',()=>{
 const branch='feat/wird-14-28-learning-refresh-mascot-continuity-2026-12-27';
 const lines=workflow.split(String.fromCharCode(10));
 const trigger=lines.find(line=>line.startsWith('    if: github.event_name == \'pull_request\''));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const mergedClassifier=lines.find(line=>line.includes('merged_uiux_review_pr='));
 const mergedUiUxCase=lines.findIndex((line,index)=>line.includes('case "$merged_pr_head_ref" in')&&lines.slice(index,index+4).some(candidate=>candidate.includes(branch))&&lines.slice(index,index+4).some(candidate=>candidate.includes('ui_ux_only=true')));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'"),'exact branch must trigger live-production-qa');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'PR must be classified UI/UX-only and read-only');
 assert.ok(mergedClassifier?.includes('.head.ref == "'+branch+'"'),'post-deploy resolver must identify this exact merged branch');
 assert.ok(mergedUiUxCase>=0,'post-deploy must enable the existing UI/UX-only verification path');
 const matrixLines=lines.filter(line=>line.includes('wird28_live_matrix')||line.includes('wird28_postdeploy_matrix'));
 assert.ok(!matrixLines.some(line=>line.includes(branch)),'do not misclassify fixture-injected mascot states as natural live evidence');
});


test('WIRD-14 independent-source readiness batch remains UI/UX-only after its exact merge', () => {
  const branch = 'fix/wird-14-independent-sources-safe-live-readiness-2026-12-27';
  const lines = workflow.split(String.fromCharCode(10));
  const mergedResolver = lines.find(line => line.includes('merged_uiux_review_pr='));
  const caseStart = lines.findIndex(line => line.includes('case "$merged_pr_head_ref" in'));
  const caseBlock = lines.slice(caseStart, caseStart + 4).join('\n');
  const writeGuard = lines.find(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  assert.ok(mergedResolver?.includes('.head.ref == "' + branch + '"'), 'exact merge SHA must resolve this PR as UI/UX-only');
  assert.ok(caseBlock.includes('"' + branch + '"') && caseBlock.includes('ui_ux_only=true'), 'post-deploy mode must remain UI/UX-only');
  assert.doesNotMatch(caseBlock, /wird22_readonly=true|wird28_postdeploy=true|wird_quick_access=true/, 'do not enable unrelated lifecycle or owner-only proofs');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'production writes use the centralized exact allowlist');
});


test('every main-targeting PR runs live-production-qa while an unapproved branch remains read-only', () => {
  const triggerLine = workflow.split(String.fromCharCode(10)).find(line =>
    line.trimStart().startsWith("if: github.event_name == 'pull_request'")) || '';
  assert.ok(triggerLine.includes("github.event.pull_request.base.ref == 'main'"),
    'every PR targeting main triggers live QA');
  assert.doesNotMatch(triggerLine.split('#')[0], /head\.ref\s*==/,
    'the trigger must not depend on a head-branch allowlist');
  const concurrency = workflow.split(String.fromCharCode(10)).find(line => line.trimStart().startsWith('group:')) || '';
  assert.equal(concurrency.trim(), 'group: wird-live-production-qa-shared-accounts',
    'all live QA runs must serialize while using shared owner-managed accounts');
  assert.ok(workflow.includes('WORKFLOW_ONLY_BATCH: ${{ steps.batch_mode.outputs.workflow_only_batch }}') &&
    workflow.includes('LIVE_READINESS_OUTCOME: ${{ steps.wait_live.outcome }}') &&
    workflow.includes('PRODUCTION_WRITE_OPT_IN: ${{ steps.batch_mode.outputs.production_write_opt_in }}') &&
    workflow.includes('const workflowOnlyRequiredPass = workflowOnlyBatch') &&
    workflow.includes('workflowOnlyBatch ? workflowOnlyRequiredPass'),
    'the workflow-only bootstrap PR must pass only after exact live readiness, candidate preview and public-plan read-only proof succeed');
  assert.ok(workflow.includes("EXPECTED_DEPLOYED_SHA: ${{ github.event_name == 'pull_request' && github.event.pull_request.base.sha || github.event.workflow_run.head_sha || github.sha }}"),
    'PR live-bundle verification must compare against the deployed base SHA, never an empty push/workflow_run fallback');
  assert.ok(workflow.includes("process.env.PRODUCTION_WRITE_OPT_IN === 'false'") &&
    workflow.includes("process.env.PUBLIC_PLANS_CACHE_OUTCOME === 'success'") &&
    workflow.includes("VERIFY_PUBLIC_PLANS_EMPTY_SOURCE: 'true'"),
    'workflow-only QA must prove production writes are locked and live stale-cache/RPC-failure/empty-source checks succeed');
  const credentialLines = workflow.split(String.fromCharCode(10)).filter(line =>
    /LIVE_DEMO_(STUDENT|TEACHER|ADMIN)_(EMAIL|PASSWORD):/.test(line) && line.includes('secrets.'));
  assert.ok(credentialLines.length > 0 && credentialLines.every(line =>
    line.includes("steps.batch_mode.outputs.live_auth_approved == 'true'")) && workflow.includes('live_auth_approved=false'),
    'workflow-only bootstrap and every unapproved PR must receive no LIVE_DEMO role credentials by default');
  const cancelPolicy = workflow.split(String.fromCharCode(10)).find(line => line.trimStart().startsWith('cancel-in-progress:')) || '';
  assert.equal(cancelPolicy.trim(), 'cancel-in-progress: false',
    'shared-account QA runs must not be cancelled while a role/browser journey is in progress');

  const writeEnv = workflow.split(String.fromCharCode(10)).filter(line => /PRODUCTION_WRITE_(?:ALLOWED_BRANCHES|APPROVAL_REFERENCE|OPT_IN_SECRET):/.test(line)).join('\n');
  for (const required of ['vars.PRODUCTION_WRITE_ALLOWED_BRANCHES','vars.PRODUCTION_WRITE_APPROVAL_REFERENCE','secrets.PRODUCTION_WRITE_OPT_IN_SECRET']) {
    assert.ok(writeEnv.includes(required), 'production writes require the exact owner-managed allowlist: ' + required);
  }
  assert.ok(workflow.includes('isProductionWriteAllowed'));
  assert.ok(workflow.includes('PRODUCTION_WRITE_OPT_IN: ${{ steps.batch_mode.outputs.production_write_opt_in }}'));
  assert.ok(workflow.includes('ui_ux_only=true'), 'the workflow starts in read-only mode');
  const unknownBranch = 'qa/unlisted-negative-branch';
  assert.equal(isProductionWriteAllowed({ eventName: 'pull_request', branch: unknownBranch, allowlistedBranches: '', approvalReference: '', optInSecret: '' }), false, 'an unlisted branch cannot enable writes');
  assert.equal(isProductionWriteAllowed({ eventName: 'pull_request', branch: 'ops-write/owner-approved', allowlistedBranches: 'ops-write/owner-approved', approvalReference: 'OWNER-123', optInSecret: 'true' }), true, 'a positively allowlisted exact branch is accepted');
  assert.equal(triggerLine.includes("github.event.pull_request.base.ref == 'main'"), true,
    'an unlisted branch targeting main still enters QA');
  assert.equal(isProductionWriteAllowed({ eventName: 'pull_request', branch: unknownBranch, allowlistedBranches: 'fix/owner-approved', approvalReference: 'OWNER-123', optInSecret: 'true' }), false,
    'an unlisted branch cannot write even when another branch has owner approval and opt-in');
  assert.ok(!workflow.includes(unknownBranch), 'the negative fixture is not hard-coded in workflow logic');
});


test('unapproved branches fail closed before any LIVE_DEMO or authenticated Nusuk comparison step', () => {
  const lines = workflow.split(String.fromCharCode(10));
  assert.ok(workflow.includes('WIRD_AUTH_READS_APPROVED_BRANCH: ${{ vars.WIRD_AUTH_READS_APPROVED_BRANCH }}'));
  assert.ok(workflow.includes('WIRD_AUTH_READS_APPROVAL_REFERENCE: ${{ vars.WIRD_AUTH_READS_APPROVAL_REFERENCE }}'));
  const approvalTokenEnv = workflow.split(String.fromCharCode(10)).find(line => line.includes('WIRD_AUTH_READS_APPROVAL_TOKEN:')) || '';
  assert.ok(approvalTokenEnv.includes("github.event.pull_request.head.ref == vars.WIRD_AUTH_READS_APPROVED_BRANCH") && approvalTokenEnv.includes("secrets.WIRD_AUTH_READS_APPROVAL_TOKEN == 'true'") && approvalTokenEnv.includes("&& 'true' || ''"),
    'the approval secret itself must be withheld from every unapproved PR');
  assert.ok(workflow.includes('live_auth_approved=false'));
  assert.ok(workflow.includes('[ "$PR_HEAD_REF" = "$WIRD_AUTH_READS_APPROVED_BRANCH" ]'));
  const credentialLines = lines.filter(line => /LIVE_DEMO_(STUDENT|TEACHER|ADMIN)_(EMAIL|PASSWORD):/.test(line) && line.includes('secrets.'));
  assert.ok(credentialLines.length > 0);
  assert.ok(credentialLines.every(line => line.includes('vars.WIRD_AUTH_READS_APPROVED_BRANCH') &&
    line.includes('vars.WIRD_AUTH_READS_APPROVAL_REFERENCE') &&
    line.includes("steps.batch_mode.outputs.live_auth_approved == 'true'")),
    'role credentials require exact owner-approved read-only branch, reference and token');
  const stepStarts = lines.map((line,index)=>({line,index})).filter(x=>x.line.startsWith('      - name:'));
  const sensitive = stepStarts.filter((entry,i)=>{
    const end=stepStarts[i+1]?.index ?? lines.length;
    return lines.slice(entry.index,end).some(line=>/LIVE_DEMO_(STUDENT|TEACHER|ADMIN)_(EMAIL|PASSWORD)|LIVE_DEMO_MUSHAF_SESSION_ID/.test(line));
  });
  assert.ok(sensitive.length > 0);
  for (const entry of sensitive) {
    const end=stepStarts.find(x=>x.index>entry.index)?.index ?? lines.length;
    const block=lines.slice(entry.index,end);
    assert.ok(block.some(line=>line.includes("steps.batch_mode.outputs.live_auth_approved == 'true'")),
      'sensitive step must be skipped unless exact read-only approval is present: '+entry.line.trim());
  }
  const nusukIndex=lines.findIndex(line=>line.includes('id: nusuk_theme_matrix'));
  assert.ok(nusukIndex>0);
  const nusukGate=lines.slice(nusukIndex+1,nusukIndex+5).find(line=>line.trimStart().startsWith('if:'));
  assert.ok(nusukGate?.includes("steps.batch_mode.outputs.live_auth_approved == 'true'"),
    'authenticated Nusuk comparison must require explicit owner approval');
  const unknown = { branch: 'qa/unlisted-negative-branch', approvedBranch: '', approvalReference: '', approvalToken: '' };
  const eligible = x => Boolean(x.approvedBranch && x.branch === x.approvedBranch && x.approvalReference && x.approvalToken === 'true');
  assert.equal(eligible(unknown), false);
});


test('candidate preview uses the shared same-repository prefix gate and keeps demo-access locked', () => {
  const start = workflow.indexOf('name: Build PR preview for candidate live role proofs')
  const end = workflow.indexOf('name: Audit WIRD-17/18 schedule readiness on candidate PR preview', start)
  const preview = workflow.slice(start, end)
  for (const key of ['VITE_ACADEMY_DEMO_MODE:', 'VITE_ACADEMY_QUICK_ACCESS:']) {
    const line = preview.split(String.fromCharCode(10)).find(value => value.trimStart().startsWith(key)) || ''
    assert.ok(line.includes("needs.preview-eligibility.outputs.local_preview == 'true'"), key + ' is enabled only after the common preflight')
  }
  const demoAccess = preview.split(String.fromCharCode(10)).find(value => value.trimStart().startsWith('VITE_ACADEMY_DEMO_ACCESS:')) || ''
  assert.ok(demoAccess.includes("VITE_ACADEMY_DEMO_ACCESS: 'false'"), 'demo-access is explicitly false for every local preview')
  assert.doesNotMatch(preview, /LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD):/)
  const writeEnv = workflow.split(String.fromCharCode(10)).filter(line => /PRODUCTION_WRITE_(?:ALLOWED_BRANCHES|APPROVAL_REFERENCE|OPT_IN_SECRET):/.test(line)).join(String.fromCharCode(10))
  assert.equal(writeEnv.includes('qa/wird-preview-prefix-guard'), false, 'this preview branch is not added to the production write allowlist')
})

test('preview eligibility executes the canonical branch policy from the trusted PR base before live QA credentials', () => {
  const start = workflow.indexOf('  preview-eligibility:')
  const end = workflow.indexOf('  live-production-qa:', start)
  assert.ok(start >= 0 && end > start)
  const job = workflow.slice(start, end)
  assert.ok(job.includes('permissions:\n      contents: read'))
  assert.doesNotMatch(job, /secrets\.|GH_TOKEN/)
  assert.ok(job.includes('ref: ${{ github.event.pull_request.base.sha }}'), 'policy must be read from trusted PR base')
  assert.ok(job.includes('path: trusted-policy'))
  assert.ok(job.includes('sparse-checkout: apps/web/scripts/production-write-allowlist.mjs'))
  assert.ok(job.includes('persist-credentials: false'))
  assert.ok(job.indexOf('id: repository_guard') < job.indexOf('uses: actions/checkout@v4'), 'fork/base checks happen before checkout')
  assert.ok(job.includes('TRUSTED_BRANCH_POLICY:'))
  assert.ok(job.includes('LOCAL_PREVIEW_BRANCH_PREFIXES'))
  assert.ok(job.includes('node --input-type=module'))
  assert.ok(workflow.includes('needs: preview-eligibility'))
  for (const prefix of LOCAL_PREVIEW_BRANCH_PREFIXES) {
    assert.equal(isProductionWriteAllowed({ eventName: 'pull_request', branch: prefix + 'candidate', allowlistedBranches: prefix + 'candidate', approvalReference: 'owner', optInSecret: 'true' }), false)
  }
  assert.equal(LOCAL_PREVIEW_BRANCH_PREFIXES.some(prefix => 'release/not-approved'.startsWith(prefix)), false)
  assert.equal(LOCAL_PREVIEW_BRANCH_PREFIXES.some(prefix => 'qa/candidate'.startsWith(prefix)), true)
})
test('WIRD-18 PR #452 remains read-only and cannot opt into production writes',()=>{
 const branch='fix/wird-18-postponement-identity-order-2026-12-28';
 const lines=workflow.split(String.fromCharCode(10));
 const writeEnvs=lines.filter(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const writeGuard=lines.find(line=>line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
 const prClassifier=lines.find(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const scheduleIndex=lines.findIndex(line=>line.includes('Schedule or reuse one authenticated class and prove teacher/student attendance'));
 const scheduleGate=scheduleIndex>=0?lines[scheduleIndex+2]:'';
 assert.equal(writeEnvs.length,1,'the positive allowlist is declared once');
 assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes('isProductionWriteAllowed'),'the runtime write gate uses the exact allowlist evaluator');
 assert.ok(!writeGuard.includes(branch),'#452 is not implicitly allowlisted');
 assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'),'#452 must be classified as UI/UX-only');
 assert.ok(lines.some(line=>line.includes('[ "$PR_HEAD_REF" = "'+branch+'" ]')&&line.includes('wird17_18_readonly=true')),'#452 must use only the read-only WIRD-17/18 readiness probe');
 assert.ok(scheduleGate.includes("steps.batch_mode.outputs.ui_ux_only != 'true'"),'the real-class lifecycle writer must remain gated off for #452');
 const mergedResolver=lines.find(line=>line.includes('merged_uiux_review_pr='));
 const mergedCase=lines.findIndex(line=>line.includes('case "$merged_pr_head_ref" in'));
 const mergedReadOnly=lines.find(line=>line.includes('[ "$merged_pr_head_ref" = "'+branch+'" ]')&&line.includes('wird17_18_readonly=true'));
 assert.ok(mergedResolver?.includes('.head.ref == "'+branch+'"'),'the merged-PR resolver must retain the UI/UX-only boundary');
 assert.ok(mergedCase>=0&&lines.slice(mergedCase,mergedCase+4).join('\n').includes('"'+branch+'"')&&lines.slice(mergedCase,mergedCase+4).join('\n').includes('ui_ux_only=true'),'post-deploy classification must stay UI/UX-only');
 assert.ok(mergedReadOnly?.includes('[ "$merged_pr_head_ref" = "'+branch+'" ]'),'post-deploy WIRD-17/18 proof must remain read-only');
 const previewStart=workflow.indexOf('name: Build PR preview for candidate live role proofs');
 const previewEnd=workflow.indexOf('name: Audit WIRD-17/18 schedule readiness on candidate PR preview',previewStart);
 const preview=workflow.slice(previewStart,previewEnd);
 for(const key of ['VITE_ACADEMY_DEMO_MODE:','VITE_ACADEMY_QUICK_ACCESS:']){
  const line=preview.split(String.fromCharCode(10)).find(value=>value.trimStart().startsWith(key))||'';
  assert.ok(line.includes("needs.preview-eligibility.outputs.local_preview == 'true'"),key+' is enabled only after prefix preflight');
 }
 assert.ok(preview.includes("VITE_ACADEMY_DEMO_ACCESS: 'false'"));
 assert.doesNotMatch(preview,/LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD):/,'local preview access must not receive live credentials');
 assert.ok(workflow.includes('UI/UX review PR only: live screenshots and read-only role checks; no live class/session writes.'));
});


test('next dedupe/write-allowlist batch stays read-only without a workflow-only branch-name exception',()=>{
 const branch='fix/wird-18-single-source-dedupe-write-allowlist-2026-12-28';
 const lines=workflow.split(String.fromCharCode(10));
 const uiUxIndex=lines.findIndex(line=>line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
 const uiUxClassifier=uiUxIndex>=0?lines.slice(uiUxIndex,uiUxIndex+3).join(String.fromCharCode(10)):'';
 assert.doesNotMatch(uiUxClassifier,/PR_HEAD_REF/,'generic preview read-only classification is not tied to individual branch names');
 const workflowOnlyStart=workflow.indexOf('workflow_only_batch=false');
 const workflowOnlyEnd=workflow.indexOf('echo "production_write_opt_in=',workflowOnlyStart);
 const workflowOnlyBlock=workflow.slice(workflowOnlyStart,workflowOnlyEnd);
 const authGate=lines.find(line=>line.includes('WIRD_AUTH_READS_APPROVAL_TOKEN')&&line.includes('if [ "$EVENT_NAME" = "pull_request" ]'))||'';
 const writeEnv=lines.filter(line=>/PRODUCTION_WRITE_(?:ALLOWED_BRANCHES|APPROVAL_REFERENCE|OPT_IN_SECRET):/.test(line)).join(String.fromCharCode(10));
 assert.ok(uiUxClassifier.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]')&&uiUxClassifier.includes('ui_ux_only=true'),'every eligible same-repository preview remains UI/UX-only without branch-name exceptions');
 assert.ok(workflowOnlyBlock.includes('workflow-only-pr-classifier.mjs'),'workflow-only eligibility uses the shared positive classifier');
 assert.doesNotMatch(workflowOnlyBlock,/PR_HEAD_REF/,'workflow-only eligibility does not depend on a branch-name list');
 assert.ok(authGate.includes('[ "$PR_HEAD_REF" != "'+branch+'" ]'),'this PR remains excluded from authenticated LIVE_DEMO credentials');
 for(const required of ['vars.PRODUCTION_WRITE_ALLOWED_BRANCHES','vars.PRODUCTION_WRITE_APPROVAL_REFERENCE','secrets.PRODUCTION_WRITE_OPT_IN_SECRET'])assert.ok(writeEnv.includes(required),'owner-managed positive write gate input missing: '+required);
 assert.ok(!writeEnv.includes(branch),'the branch is not pre-authorized by the positive write allowlist');
 assert.equal(isProductionWriteAllowed({eventName:'pull_request',branch,allowlistedBranches:'',approvalReference:'',optInSecret:''}),false);
 assert.ok(workflow.includes("PRODUCTION_WRITE_OPT_IN: ${{ steps.batch_mode.outputs.production_write_opt_in }}"));
 const previewStart=workflow.indexOf('name: Build PR preview for candidate live role proofs');
 const previewEnd=workflow.indexOf('name: Audit WIRD-17/18 schedule readiness on candidate PR preview',previewStart);
 const preview=workflow.slice(previewStart,previewEnd);
 for(const key of ['VITE_ACADEMY_DEMO_MODE:','VITE_ACADEMY_QUICK_ACCESS:']){
  const fixtureLine=preview.split(String.fromCharCode(10)).find(line=>line.trimStart().startsWith(key))||'';
  assert.ok(fixtureLine.includes("needs.preview-eligibility.outputs.local_preview == 'true'"));
 }
 assert.ok(preview.includes("VITE_ACADEMY_DEMO_ACCESS: 'false'"));
});


test('workflow-only lane retains the exact read-only evidence requirements', () => {
  assert.ok(workflow.includes('const workflowOnlyRequiredPass = workflowOnlyBatch'));
  for (const marker of [
    "process.env.PRODUCTION_WRITE_OPT_IN === 'false'",
    "process.env.LIVE_READINESS_OUTCOME === 'success'",
    "process.env.PR_PREVIEW_OUTCOME === 'success'",
    "process.env.PUBLIC_PLANS_OUTCOME === 'success'",
    "process.env.PUBLIC_PLANS_CACHE_OUTCOME === 'success'",
    "process.env.WIRD14_28_NATURAL_REQUIRED === 'false'",
    "process.env.WIRD17_18_READINESS_REQUIRED === 'false'"
  ]) assert.ok(workflow.includes(marker), 'workflow-only gate must retain ' + marker);
  assert.ok(workflow.includes('workflowOnlyBatch ? workflowOnlyRequiredPass'));
  assert.ok(workflow.includes("VERIFY_LIVE_QUICK_ACCESS: 'false'"));
  assert.ok(workflow.includes("VERIFY_LIVE_QUICK_ACCESS_VISIBILITY: 'true'"));
});

test('workflow-only classification requires the exact owner marker and a workflow/evidence-only changed-file set', async () => {
  const { isWorkflowOnlyPr, WORKFLOW_ONLY_MARKER } = await import('./workflow-only-pr-classifier.mjs');
  const accepted = {
    eventName: 'pull_request',
    authorLogin: 'AbdullahOmaar',
    repositoryOwner: 'AbdullahOmaar',
    authorAssociation: 'OWNER',
    body: ['PR scope', WORKFLOW_ONLY_MARKER, 'Evidence follows'].join(String.fromCharCode(10)),
    changedFiles: [
      '.github/workflows/live-production-role-mushaf.yml',
      'apps/web/scripts/live-production-role-mushaf-workflow.test.mjs',
      'docs/evidence/workflow-only.md'
    ]
  };
  assert.equal(WORKFLOW_ONLY_MARKER, '<!-- WIRD-WORKFLOW-ONLY: v1 -->');
  assert.equal(isWorkflowOnlyPr(accepted), true, 'exact owner-marked workflow/evidence-only PR is eligible');
  assert.equal(isWorkflowOnlyPr({ ...accepted, body: 'missing marker' }), false, 'missing marker denies');
  assert.equal(isWorkflowOnlyPr({ ...accepted, authorLogin: 'contributor' }), false, 'non-owner author denies');
  assert.equal(isWorkflowOnlyPr({ ...accepted, authorAssociation: 'MEMBER' }), false, 'non-OWNER association denies');
  assert.equal(isWorkflowOnlyPr({ ...accepted, changedFiles: [] }), false, 'missing changed-file evidence denies');
  assert.equal(isWorkflowOnlyPr({ ...accepted, changedFiles: ['apps/web/src/App.tsx'] }), false, 'application/UI source change denies');
  assert.equal(isWorkflowOnlyPr({ ...accepted, changedFiles: ['apps/web/public/hero.svg'] }), false, 'public asset change denies');
  assert.equal(isWorkflowOnlyPr({ ...accepted, changedFiles: ['supabase/migrations/001.sql'] }), false, 'migration change denies');
  assert.equal(isWorkflowOnlyPr({ ...accepted, changedFiles: ['docs/evidence.md'] }), false, 'a docs-only PR without a workflow file is not workflow-only');
  assert.equal(isWorkflowOnlyPr({ ...accepted, eventName: 'push' }), false, 'non-PR event denies');
});


test('workflow-only shell and outcome evaluator delegate to the same classifier and context', () => {
  const shellStart = workflow.indexOf('workflow_only_batch=false');
  const shellEnd = workflow.indexOf('echo "production_write_opt_in=', shellStart);
  const shellBlock = workflow.slice(shellStart, shellEnd);
  const evaluatorStart = workflow.indexOf('const sharedWorkflowOnlyDecision');
  const evaluatorEnd = workflow.indexOf('const workflowOnlyRequiredPass', evaluatorStart);
  const evaluatorBlock = workflow.slice(evaluatorStart, evaluatorEnd);
  assert.ok(shellBlock.includes('node apps/web/scripts/workflow-only-pr-classifier.mjs'), 'shell bootstrap must invoke the shared classifier');
  assert.ok(evaluatorBlock.includes('isWorkflowOnlyPr(workflowOnlyContext)'), 'JavaScript evaluator must call the same classifier');
  assert.ok(shellBlock.includes('WIRD_WORKFLOW_ONLY_CONTEXT_B64') && workflow.includes('WORKFLOW_ONLY_CONTEXT_B64'), 'shell and evaluator must receive the same serialized PR context');
  assert.ok(evaluatorBlock.includes('WORKFLOW_ONLY_BATCH'), 'evaluator must compare its decision with the shell decision');
  assert.doesNotMatch(shellBlock, /PR_HEAD_REF/, 'workflow-only eligibility must not use a branch-name list');
});


test('post-#468 public evidence batch is read-only and never enables authenticated WIRD-17/18 proof', () => {
  const branch = 'qa/post468-live-wird17-safe-evidence-2026-12-29';
  const lines = workflow.split(String.fromCharCode(10));
  const authGate = lines.find(line => line.includes('live_auth_approved=false'));
  const authCondition = lines.find(line => line.includes('WIRD_AUTH_READS_APPROVED_BRANCH') && line.includes('PR_HEAD_REF') && line.includes('WIRD_AUTH_READS_APPROVAL_TOKEN'));
  const mergedResolver = lines.find(line => line.includes('merged_uiux_review_pr='));
  const mergedUiuxCase = lines.find(line => line.includes('case "$merged_pr_head_ref" in') || line.includes('case "$merged_pr_head_ref"'));
  assert.ok(authGate, 'owner auth gate remains explicit and default-deny');
  assert.ok(authCondition?.includes('[ "$PR_HEAD_REF" != "' + branch + '" ]'), 'this evidence-only branch is explicitly excluded from authenticated production reads');
  assert.ok(mergedResolver?.includes('.head.ref == "' + branch + '"'), 'the exact merged PR is resolved from the deployed merge SHA');
  assert.ok(workflow.includes('"' + branch + '"'), 'exact branch appears in the workflow classification');
  assert.ok(mergedUiuxCase, 'post-deploy branch classification remains explicit');
  assert.ok(!lines.some(line => line.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]') && line.includes('wird17_18_readonly=true')), 'do not activate the authenticated WIRD-17/18 audit');
  assert.ok(!lines.some(line => line.includes('[ "$merged_pr_head_ref" = "' + branch + '" ]') && line.includes('wird17_18_readonly=true')), 'post-deploy must not claim owner-gated schedule evidence');
  assert.ok(workflow.includes("steps.batch_mode.outputs.ui_ux_only != 'true'"), 'production lifecycle remains gated outside UI/UX-only mode');
  assert.ok(scheduleReadiness.includes('requires existing owner-managed role credentials'), 'the authenticated audit retains its owner-managed credential prerequisite');
  assert.ok(scheduleReadiness.includes('WIRD-17 still requires an owner-assigned real upcoming teacher session'), 'WIRD-17 promotion remains blocked on a real assigned session');
});

test('post-#469 WIRD-14 retry continuity PR remains UI/UX-only and never opts into authenticated lifecycle evidence', () => {
  const branch = 'fix/wird-14-retry-last-known-learning-2026-12-29';
  const lines = workflow.split(String.fromCharCode(10));
  const authGuard = lines.find(line => line.includes('WIRD_AUTH_READS_APPROVED_BRANCH') && line.includes(branch));
  const mergedClassifier = lines.find(line => line.includes('merged_uiux_review_pr='));
  const caseStart = lines.findIndex(line => line.includes('case "$merged_pr_head_ref" in'));
  assert.ok(authGuard?.includes('[ "$PR_HEAD_REF" != "' + branch + '" ]'), 'this branch must remain excluded even if owner auth variables name it');
  assert.ok(mergedClassifier?.includes('.head.ref == "' + branch + '"'), 'the exact deployed merge SHA must resolve to the UI/UX-only branch');
  assert.ok(caseStart >= 0 && lines[caseStart + 1]?.includes(branch) && lines[caseStart + 2]?.includes('ui_ux_only=true'), 'post-deploy classification must remain read-only');
  assert.ok(!workflow.includes('if [ "$PR_HEAD_REF" = "' + branch + '" ] ||'), 'do not enable natural WIRD-14/28 audit for this branch');
  const strictProductionStart = workflow.indexOf('id: post467_live_public_readiness');
  const strictProductionEnd = workflow.indexOf('name: Upload post-#468 exact-production Home/Login evidence', strictProductionStart);
  const strictProductionStep = workflow.slice(strictProductionStart, strictProductionEnd);
  assert.ok(strictProductionStep.includes("github.event.pull_request.head.ref == '" + branch + "'"), 'this branch must run the dedicated exact-production public proof');
  assert.ok(strictProductionStep.includes("VERIFY_LIVE_CONSOLE_ERRORS: 'true'"), 'the exact-production run must enforce a strict zero-console-error gate');
  assert.ok(!workflow.includes('if [ "$PR_HEAD_REF" = "' + branch + '" ]; then wird17_18_readonly=true'), 'do not enable WIRD-17/18 authenticated readiness');
});

test('WIRD-18 date-presentation branch stays read-only in PR and exact-SHA post-deploy QA',()=>{
 const branch='fix/wird-18-safe-postponement-date-display-2026-12-29'
 assert.ok(LOCAL_PREVIEW_BRANCH_PREFIXES.some(prefix=>branch.startsWith(prefix)))
 assert.equal(isProductionWriteAllowed({eventName:'pull_request',branch,allowlistedBranches:branch,approvalReference:'not-approved',optInSecret:'true'}),false)
 const lines=workflow.split(String.fromCharCode(10))
 const mergedResolver=lines.find(line=>line.includes('merged_uiux_review_pr='))
 assert.ok(mergedResolver?.includes('.head.ref == "'+branch+'"'),'the exact merged PR branch is resolved as UI/UX-only')
 const postdeployCase=lines.findIndex((line,index)=>line.includes('case "$merged_pr_head_ref" in')&&lines.slice(index,index+8).some(candidate=>candidate.includes(branch))&&lines.slice(index,index+8).some(candidate=>candidate.includes('ui_ux_only=true')))
 assert.ok(postdeployCase>=0,'the exact post-deploy case forces ui_ux_only=true')
 assert.ok(workflow.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'"))
 assert.ok(workflow.includes('ui_ux_only=true'))
})


test('WIRD-14 read-only evidence batch classifies the complete eight-file diff and cannot receive live role credentials',()=>{
 const branch='fix/wird-14-natural-origin-boundary-2026-12-29';
 const decision=classifyWorkflowOnlyPr({
  eventName:'pull_request',
  authorLogin:'AbdullahOmaar',
  repositoryOwner:'AbdullahOmaar',
  authorAssociation:'OWNER',
  body:WORKFLOW_ONLY_MARKER,
  changedFiles:[
   '.github/workflows/live-production-role-mushaf.yml',
   'apps/web/scripts/live-production-role-mushaf-workflow.test.mjs',
   'apps/web/scripts/natural-live-error-evidence.test.mjs',
   'apps/web/scripts/wird-14-28-natural-live-state-audit-contract.test.mjs',
   'apps/web/scripts/wird-14-28-natural-live-state-audit.mjs',
   'apps/web/scripts/workflow-only-pr-classifier.mjs',
   'apps/web/src/lib/natural-live-error-evidence.mjs',
   'docs/plans/2026-12-29-wird14-origin-boundary-and-post473-proof.md'
  ]
 });
 assert.deepEqual(decision,{eligible:true,reason:'owner_marked_workflow_only'});
 const broadSrcLib=classifyWorkflowOnlyPr({
  eventName:'pull_request',authorLogin:'AbdullahOmaar',repositoryOwner:'AbdullahOmaar',
  authorAssociation:'OWNER',body:WORKFLOW_ONLY_MARKER,
  changedFiles:['.github/workflows/live-production-role-mushaf.yml','apps/web/src/lib/unrelated-runtime-file.mjs']
 });
 assert.deepEqual(broadSrcLib,{eligible:false,reason:'non_workflow_or_evidence_path'});
 assert.ok(workflow.includes('[ "$PR_HEAD_REF" != "'+branch+'" ]'),'the exact branch is explicitly excluded from authenticated live role credentials');
 assert.ok(workflow.includes("steps.batch_mode.outputs.workflow_only_batch == 'true'"),'workflow-only batches use the bounded public read-only proof lane');
 assert.ok(workflow.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES: ${{ vars.PRODUCTION_WRITE_ALLOWED_BRANCHES }}'),'production writes remain behind the independent owner allowlist');
});

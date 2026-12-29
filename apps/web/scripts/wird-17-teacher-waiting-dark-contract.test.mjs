import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const scheduleWaitingState = readFileSync(new URL('../src/ScheduleWaitingState.tsx', import.meta.url), 'utf8');
const sessionUtils = readFileSync(new URL('../src/lib/session-utils.ts', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles/04-social-learning-and-bottom-sheets.css', import.meta.url), 'utf8');
const script = readFileSync(new URL('./wird-17-teacher-waiting-dark.mjs', import.meta.url), 'utf8');
const workflow = readFileSync(new URL('../../../.github/workflows/typescript-build.yml', import.meta.url), 'utf8');
const liveWorkflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8');
const scheduleAudit = readFileSync(new URL('./wird-17-18-schedule-readiness-live.mjs', import.meta.url), 'utf8');
const naturalAudit = readFileSync(new URL('./wird-14-28-natural-live-state-audit.mjs', import.meta.url), 'utf8');

test('WIRD-17 reuses the real teacher meeting state and never fabricates a join URL', () => {
  assert.match(app, /function MeetingJoinControl\(\{session,role,presentation='inline'\}/);
  assert.match(app, /meetingStateLabel\(session,verification,false\)/);
  assert.match(sessionUtils, /Waiting for the teacher link/);
  assert.match(app, /meeting-state-card/);
  assert.match(script, /meetingUrl:\s*''/);
  assert.match(script, /fixtureId\s*=\s*'wird17-waiting-dark-fixture'/);
  assert.match(script, /localStorage\.setItem\('ward-sessions-v1'/);
  assert.match(script, /data-server-verified/);
  assert.match(script, /joinAnchors\.length/);
  assert.doesNotMatch(script, /verifyAcademySessionMeetingJoin\s*\(/);
});

test('WIRD-17 dark fixture refuses production and non-loopback origins', () => {
  assert.match(script, /const configuredOrigin = process\.env\.WIRD_PREVIEW_URL \|\| 'http:\/\/127\.0\.0\.1:4173'/);
  assert.match(script, /const previewUrl = new URL\(configuredOrigin\)/);
  assert.match(script, /previewUrl\.protocol !== 'http:'/);
  assert.match(script, /\['127\.0\.0\.1', 'localhost'\]\.includes\(previewUrl\.hostname\)/);
  assert.match(script, /previewUrl\.username \|\| previewUrl\.password/);
  assert.match(script, /previewUrl\.pathname !== '\/' \|\| previewUrl\.search \|\| previewUrl\.hash/);
  assert.match(script, /sourceClassification: 'local-preview-fixture'/);
  assert.doesNotMatch(script, /https:\/\/wirdacademy\.pages\.dev/);
});

test('WIRD-17 evidence covers Arabic and English dark state at 390 and 1440 with contrast and shell assertions', () => {
  assert.match(script, /\{ width: 390, height: 844 \}/);
  assert.match(script, /\{ width: 1440, height: 900 \}/);
  assert.match(script, /inspect\(page, viewport\.width, viewport\.height, 'ar'\)/);
  assert.match(script, /inspect\(page, viewport\.width, viewport\.height, 'en'\)/);
  assert.match(script, /ratio < 4\.5/);
  assert.match(script, /bgLum > 0\.15/);
  assert.match(script, /mobile-bottom-nav/);
  assert.match(script, /productionWrites:\s*0/);
  assert.match(script, /productionDeletes:\s*0/);
  assert.match(css, /\.meeting-hidden-state/);
  assert.match(css, /body\[data-theme="dark"\] \.meeting-state-card \.meeting-hidden-state/);
  assert.match(css, /background:var\(--card-bg-raised/);
});

test('WIRD-17 is committed and the general build workflow has no repository writer',()=>{
 assert.match(workflow,/build:\n\s*runs-on: ubuntu-24.04/)
 assert.match(workflow,/build:[\s\S]*?permissions:\n\s+contents:\s+read/)
 assert.doesNotMatch(workflow,/contents:\s+write|github\.head_ref|git push origin|archive-wird14-evidence/)
 assert.match(workflow,/Capture WIRD-14 learning loading\/empty\/error matrix at 390px/)
 assert.match(workflow,/Capture WIRD-17 teacher waiting state in local preview only[\s\S]*?node scripts\/wird-17-teacher-waiting-dark\.mjs/)
 assert.match(workflow,/WIRD_PREVIEW_URL: http:\/\/127\.0\.0\.1:4173/)
 assert.match(workflow,/Upload WIRD-17 local dark waiting-state fixture[\s\S]*?name: wird17-teacher-waiting-dark/)
})

test('WIRD-17/18 use explicit role-aware waiting states without inventing sessions or meeting links', () => {
  const waiting = scheduleWaitingState;
  assert.match(app, /const ScheduleWaitingState=lazy\(\(\)=>import\('\.\/ScheduleWaitingState'\)\)/);
  assert.match(waiting, /teacher-next-class/);
  assert.match(waiting, /student-next-class/);
  assert.match(waiting, /student-classes/);
  assert.match(waiting, /teacher-calendar/);
  assert.match(waiting, /student-postponement/);
  assert.match(waiting, /data-schedule-waiting-state/);
  assert.doesNotMatch(waiting, /MeetingJoinControl|session-join-link|href=/);
  assert.match(app, /ScheduleWaitingState role="teacher" context="next-class"/);
  assert.match(app, /ScheduleWaitingState role="student" context="next-class"/);
  assert.match(app, /ScheduleWaitingState role="student" context="classes"/);
  assert.match(app, /const upcomingStudentSessions=getUpcomingSessions\(mySessions\)/);
  assert.match(app, /!upcomingStudentSessions\.length&&<ScheduleWaitingState role="student" context="classes"\/>/);
  assert.doesNotMatch(app, /!mySessions\.some\(s=>s\.status==='planned'\|\|s\.status==='active'\)/);
  assert.match(app, /ScheduleWaitingState role="student" context="postponement"/);
});

test('calendar distinguishes no upcoming assigned sessions from an empty selected date', () => {
  const start = app.indexOf('function CalendarView(');
  const end = app.indexOf('\nfunction Journal(', start);
  const calendar = app.slice(start, end);
  assert.match(calendar, /const upcomingSessions=getUpcomingSessions\(sessions\)/);
  assert.match(calendar, /const upcomingSessions=getUpcomingSessions\(sessions\),hasUpcomingSessions=!!upcomingSessions\.length/);
  assert.match(calendar, /layout==='calendar'&&\(role==='teacher'\|\|role==='student'\)&&!hasUpcomingSessions&&<ScheduleWaitingState/);
  assert.match(calendar, /if\(!selectedDateValue\)return <div className="calendar-layout">\{!hasUpcomingSessions&&\(role==='teacher'\|\|role==='student'\)&&<ScheduleWaitingState role=\{role\} context="calendar"\/>\}/, 'the no-timezone early return must retain the student/teacher waiting state');
  assert.match(calendar, /لن نستخدم توقيت جهازك لعرض التقويم/);
  assert.match(calendar, /uiText\('لا توجد حصص','No classes'\)/, 'an empty selected day uses the existing localized empty-day copy');
  assert.match(scheduleWaitingState, /if\(role!=='teacher'&&role!=='student'\)return <WirdEmpty/, 'admin and undefined roles retain the ordinary empty state');
  assert.match(scheduleWaitingState, /nextSession\?text\('لا توجد حصص في هذا اليوم','No classes on this day'\)/, 'an empty selected date is distinct from no upcoming assigned sessions');
  assert.match(scheduleWaitingState, /'student-calendar':\[text\('لا توجد حصص قادمة','No upcoming classes'\)/, 'no upcoming student sessions retain the waiting state copy');
  assert.match(calendar, /renderEvents\(selectedSessions\)/, 'the selected date renders only its actual saved sessions');
});

test('WIRD-18 keeps postponement unavailable until a real planned class exists', () => {
  assert.match(app, /upcomingStudentSessions\.some\(s=>s\.status==='planned'\)\?<details className="form-disclosure"/);
  assert.match(app, /ScheduleWaitingState role="student" context="postponement"/);
  assert.match(app, /onSubmit=\{submitPostponement\}/);
  assert.match(app, /يوجد بالفعل طلب تأجيل معلق لهذه الحصة/);
  assert.match(app, /hasScheduleConflict\(sessions/);
});

test('WIRD-17/18 post-deploy audit pins the exact release and remains read-only', () => {
  assert.match(scheduleAudit, /const roles = \['student', 'teacher'\]/);
  assert.match(scheduleAudit, /key: '390', width: 390, height: 844/);
  assert.match(scheduleAudit, /key: '1440', width: 1440, height: 1000/);
  assert.match(scheduleAudit, /version\.sha !== expectedCommit/);
  assert.match(scheduleAudit, /bundles\[0\] !== expectedBundle/);
  assert.match(scheduleAudit, /blockedMutations\.length/);
  assert.match(scheduleAudit, /productionWrites: 0/);
  assert.match(scheduleAudit, /productionDeletes: 0/);
  assert.match(liveWorkflow, /id: wird17_18_schedule_readiness[\s\S]*?node scripts\/wird-17-18-schedule-readiness-live\.mjs/);
  assert.match(liveWorkflow, /role_bottom_sheet_matrix[\s\S]*?node scripts\/role-bottom-sheet-matrix\.mjs/);
  assert.match(liveWorkflow, /role_screen_matrix[\s\S]*?node scripts\/live-role-screen-matrix\.mjs/);
  assert.match(liveWorkflow, /PR_HEAD_REF\" != \"feat\/wird-17-18-schedule-readiness-2026-12-26\"/);
  assert.match(liveWorkflow, /fix\/wird-calendar-timezone-waiting-state-2026-12-26/);
  assert.match(liveWorkflow, /merged_pr_head_ref[\s\S]*?fix\/wird-calendar-timezone-waiting-state-2026-12-26[\s\S]*?wird17_18_readonly=true/);
  const previewBuildIndex = liveWorkflow.indexOf('id: pr_preview');
  const previewAuditIndex = liveWorkflow.indexOf('id: wird17_18_preview_schedule_readiness');
  assert.ok(previewBuildIndex >= 0 && previewAuditIndex > previewBuildIndex, 'candidate schedule audit must run after the preview is ready');
  assert.match(liveWorkflow, /id: wird17_18_preview_schedule_readiness[\s\S]*?github\.event_name == 'pull_request'[\s\S]*?node scripts\/wird-17-18-schedule-readiness-live\.mjs/);
  assert.match(liveWorkflow, /id: wird17_18_schedule_readiness[\s\S]*?github\.event_name == 'workflow_run'/);
    assert.ok(liveWorkflow.includes("VISUAL_BASE_URL: ${{ (github.event_name == 'pull_request' || (github.event_name == 'push' && (github.ref_name == 'feat/wird-14-17-18-28-local-failure-regression-2026-12-28' || github.ref_name == 'chore/live-production-qa-any-main-pr-readonly-2026-12-28'))) && 'http://127.0.0.1:4173' || 'https://wirdacademy.pages.dev' }}"), 'candidate preview uses localhost only for PR and its explicit push verification');
});


test('post-409 WIRD-17/18 schedule audit branch is consistently read-only and post-deploy routed', () => {
  const branch = 'qa/wird-14-28-natural-post410-live-audit-2026-12-27';
  const lines = liveWorkflow.split(String.fromCharCode(10));
  const qaJobStart = liveWorkflow.indexOf('live-production-qa:');
  const qaJobEnd = liveWorkflow.indexOf('\n    runs-on:', qaJobStart);
  const qaJobHeader = liveWorkflow.slice(qaJobStart, qaJobEnd);
  const writeGuard = lines.find(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier = lines.find(line => line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const mergedResolver = lines.find(line => line.includes('merged_uiux_review_pr='));
  const batchMode = lines.find(line => line.includes('wird17_18_readonly=true'));
  const postDeployMode = lines.find(line => line.includes('[ "$merged_pr_head_ref" = "' + branch + '" ]') && line.includes('wird17_18_readonly=true'));
  assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'") && !qaJobHeader.includes('head.ref =='), 'all main-targeting PRs trigger live QA');
  assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES') && liveWorkflow.includes('isProductionWriteAllowed'), 'production writes use the centralized exact-match allowlist');
  assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'), 'PR is read-only through the shared approved-prefix preflight');
  assert.ok(mergedResolver?.includes('.head.ref == "' + branch + '"'), 'post-deploy resolver must identify the exact merged PR');
  assert.ok(batchMode?.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]'), 'PR must select WIRD-17/18 read-only audit mode');
  assert.ok(postDeployMode?.includes('[ "$merged_pr_head_ref" = "' + branch + '" ]'), 'post-deploy must select WIRD-17/18 read-only audit mode');
  assert.ok(liveWorkflow.includes('id: wird17_18_schedule_readiness'));
  assert.ok(liveWorkflow.includes('id: wird17_18_preview_schedule_readiness'));
  assert.ok(liveWorkflow.includes('Upload candidate WIRD-17/18 schedule readiness evidence'));
  assert.ok(liveWorkflow.includes('node scripts/wird-17-18-schedule-readiness-live.mjs'));
  assert.match(scheduleAudit, /key: '390', width: 390, height: 844/);
  assert.match(scheduleAudit, /key: '1440', width: 1440, height: 1000/);
  assert.match(scheduleAudit, /productionWrites: 0/);
  assert.match(scheduleAudit, /productionDeletes: 0/);
});


test('post-410 WIRD-14/28 natural-state batch is routed read-only before and after deployment', () => {
  const branch = 'qa/wird-14-28-natural-post410-live-audit-2026-12-27';
  const naturalSelectors = liveWorkflow.split(String.fromCharCode(10)).filter(line => line.includes('wird14_28_natural=true'));
  assert.ok(naturalSelectors.some(line => line.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]')), 'PR must enable the natural WIRD-14/28 audit');
  assert.ok(naturalSelectors.some(line => line.includes('[ "$merged_pr_head_ref" = "' + branch + '" ]')), 'post-deploy resolver must enable the natural WIRD-14/28 audit');
  assert.ok(liveWorkflow.includes('id: wird14_28_natural_state_audit'));
  assert.ok(liveWorkflow.includes('node scripts/wird-14-28-natural-live-state-audit.mjs'));
  assert.ok(liveWorkflow.includes('LIVE_EXPECTED_COMMIT: ${{ github.event_name == \'pull_request\' && (github.event.pull_request.base.sha) || (github.event.workflow_run.head_sha || github.sha) }}'), 'natural audit pins the deployed base or exact workflow-run head');
  const writeGuard = liveWorkflow.split(String.fromCharCode(10)).find(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES') && liveWorkflow.includes('isProductionWriteAllowed'), 'production writes use the centralized exact-match allowlist');
});


test('post-412 29-item evidence reconciliation stays read-only and receives schedule readiness QA', () => {
  const branch = 'docs/wird-29-post412-evidence-reconcile-2026-12-27';
  const lines = liveWorkflow.split(String.fromCharCode(10));
  const qaJobStart = liveWorkflow.indexOf('live-production-qa:');
  const qaJobEnd = liveWorkflow.indexOf('\n    runs-on:', qaJobStart);
  const qaJobHeader = liveWorkflow.slice(qaJobStart, qaJobEnd);
  const writeGuard = lines.find(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier = lines.find(line => line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const mergedResolver = lines.find(line => line.includes('merged_uiux_review_pr='));
  const batchMode = lines.find(line => line.includes('wird17_18_readonly=true'));
  const postDeployMode = lines.find(line => line.includes('[ "$merged_pr_head_ref" = "' + branch + '" ]') && line.includes('wird17_18_readonly=true'));
  assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'") && !qaJobHeader.includes('head.ref =='), 'all main-targeting PRs trigger live QA');
  assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES') && liveWorkflow.includes('isProductionWriteAllowed'), 'production writes use the centralized exact-match allowlist');
  assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'), 'branch is read-only through the shared approved-prefix preflight');
  assert.ok(mergedResolver?.includes('.head.ref == "' + branch + '"'), 'post-deploy resolver must identify the exact merged branch');
  assert.ok(batchMode?.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]'), 'PR must select WIRD-17/18 read-only audit mode');
  assert.ok(postDeployMode?.includes('[ "$merged_pr_head_ref" = "' + branch + '" ]'), 'post-deploy must select WIRD-17/18 read-only audit mode');
  assert.ok(liveWorkflow.includes('id: wird17_18_preview_schedule_readiness'));
  assert.ok(liveWorkflow.includes('id: wird17_18_schedule_readiness'));
  assert.match(scheduleAudit, /productionWrites: 0/);
  assert.match(scheduleAudit, /productionDeletes: 0/);
});


test('post-413 WIRD-14/28 natural-state audit is routed read-only before and after deployment', () => {
  const branch = 'qa/wird-14-28-natural-post413-live-audit-2026-12-27';
  const lines = liveWorkflow.split(String.fromCharCode(10));
  const qaJobStart = liveWorkflow.indexOf('live-production-qa:');
  const qaJobEnd = liveWorkflow.indexOf('\n    runs-on:', qaJobStart);
  const qaJobHeader = liveWorkflow.slice(qaJobStart, qaJobEnd);
  const writeGuard = lines.find(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier = lines.find(line => line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const mergedResolver = lines.find(line => line.includes('merged_uiux_review_pr='));
  const naturalSelectors = lines.filter(line => line.includes('wird14_28_natural=true'));
  assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'") && !qaJobHeader.includes('head.ref =='), 'all main-targeting PRs trigger live QA');
  assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES') && liveWorkflow.includes('isProductionWriteAllowed'), 'production writes use the centralized exact-match allowlist');
  assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'), 'branch is read-only through the shared approved-prefix preflight');
  assert.ok(mergedResolver?.includes('.head.ref == "' + branch + '"'), 'post-deploy resolver must identify the exact merged branch');
  assert.ok(naturalSelectors.some(line => line.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]')), 'PR must run the natural WIRD-14/28 audit');
  assert.ok(naturalSelectors.some(line => line.includes('[ "$merged_pr_head_ref" = "' + branch + '" ]')), 'post-deploy must run the natural WIRD-14/28 audit');
  assert.match(liveWorkflow, /node scripts\/wird-14-28-natural-live-state-audit\.mjs/);
  assert.match(naturalAudit, /version\.sha!==expectedCommit/);
  assert.match(naturalAudit, /bundles\[0\]!==expectedBundle/);
  assert.match(naturalAudit, /classification:'natural_live_observation_no_response_interception'/);
  assert.match(naturalAudit, /blockedMutations\.length/);
  assert.match(naturalAudit, /productionWrites:0/);
  assert.match(naturalAudit, /productionDeletes:0/);
  assert.doesNotMatch(naturalAudit, /route\.fulfill|route\.fetch/);
});


test('post-414 WIRD-14/17/18/28 batch runs both exact-SHA audits read-only before and after deployment', () => {
  const branch = 'qa/wird-14-17-18-28-post414-readonly-audit-2026-12-27';
  const lines = liveWorkflow.split(String.fromCharCode(10));
  const qaJobStart = liveWorkflow.indexOf('live-production-qa:');
  const qaJobEnd = liveWorkflow.indexOf('\n    runs-on:', qaJobStart);
  const qaJobHeader = liveWorkflow.slice(qaJobStart, qaJobEnd);
  const writeGuard = lines.find(line => line.includes('PRODUCTION_WRITE_ALLOWED_BRANCHES:'));
  const prClassifier = lines.find(line => line.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'));
  const mergedResolver = lines.find(line => line.includes('merged_uiux_review_pr='));
  const prNatural = lines.find(line => line.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]') && line.includes('wird14_28_natural=true'));
  const prSchedule = lines.find(line => line.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]') && line.includes('wird17_18_readonly=true'));
  const postDeployModes = lines.find(line => line.includes('[ "$merged_pr_head_ref" = "' + branch + '" ]') && line.includes('wird14_28_natural=true') && line.includes('wird17_18_readonly=true'));
  const requiredNaturalGate = lines.find(line => line.includes('[ "$merged_pr_head_ref" = "' + branch + '" ]') && line.includes('wird14_28_natural" != "true"'));
  assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'") && !qaJobHeader.includes('head.ref =='), 'all main-targeting PRs trigger live QA');
  assert.ok(writeGuard?.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES') && liveWorkflow.includes('isProductionWriteAllowed'), 'production writes use the centralized exact-match allowlist');
  assert.ok(prClassifier?.includes('[ "$LOCAL_PREVIEW_ALLOWED" = "true" ]'), 'branch is read-only through the shared approved-prefix preflight');
  assert.ok(mergedResolver?.includes('.head.ref == "' + branch + '"'), 'post-deploy resolver must find the exact merged PR');
  assert.ok(prNatural, 'PR must enable natural WIRD-14/28 audit');
  assert.ok(prSchedule, 'PR must enable WIRD-17/18 read-only schedule audit');
  assert.ok(postDeployModes, 'post-deploy must enable both audits for this exact branch');
  assert.ok(requiredNaturalGate, 'post-deploy natural audit must be required, not optional');
  assert.match(liveWorkflow, /WIRD17_18_READINESS_REQUIRED/);
  assert.match(liveWorkflow, /WIRD17_18_READINESS_OUTCOME/);
  assert.match(liveWorkflow, /scheduleReadinessValid/);
  assert.match(liveWorkflow, /wird17_18_schedule_readiness: scheduleReadinessValid/);
  assert.match(scheduleAudit, /scope: 'authenticated_read_only_schedule_readiness'/);
  assert.match(scheduleAudit, /productionWrites: 0/);
  assert.match(scheduleAudit, /productionDeletes: 0/);
});


test('post-414 live evidence outcome evaluator is valid JavaScript before Actions executes it', () => {
  const stepStart = liveWorkflow.indexOf('name: Evaluate independent live evidence outcomes');
  assert.ok(stepStart >= 0, 'live evidence evaluator step must exist');
  const evaluatorStep = liveWorkflow.slice(stepStart);
  const marker = "node --input-type=module <<'NODE'";
  const sourceStart = evaluatorStep.indexOf(marker);
  assert.ok(sourceStart >= 0, 'live evidence evaluator heredoc must exist');
  const bodyStart = sourceStart + marker.length;
  const terminator = /\n[ \t]*NODE(?:\n|$)/m.exec(evaluatorStep.slice(bodyStart));
  const bodyEnd = terminator ? bodyStart + terminator.index : -1;
  assert.ok(bodyEnd > bodyStart, 'live evidence evaluator heredoc must terminate');
  const source = evaluatorStep.slice(bodyStart, bodyEnd);
  const checked = spawnSync(process.execPath, ['--check', '--input-type=module'], {
    input: source,
    encoding: 'utf8'
  });
  assert.equal(checked.status, 0, checked.stderr || checked.stdout || 'inline evaluator syntax check failed');
});


test('WIRD-18 teacher metrics UI fix runs live QA in the read-only UI/UX-only lane', () => {
  const branch = 'fix/wird-18-teacher-dashboard-stats-dedup-2026-12-27';
  const qaJobStart = liveWorkflow.indexOf('live-production-qa:');
  const qaJobEnd = liveWorkflow.indexOf('\n    runs-on:', qaJobStart);
  const qaJobHeader = liveWorkflow.slice(qaJobStart, qaJobEnd);
  assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'") && !qaJobHeader.includes('head.ref =='), 'all main-targeting PRs receive live-production-qa through the generic trigger');
  assert.ok(!liveWorkflow.includes('[ "$PR_HEAD_REF" != "' + branch + '" ]'), 'production writes must not depend on a branch denylist');
  assert.ok(liveWorkflow.includes('needs: preview-eligibility') && liveWorkflow.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'), 'the workflow classifies this PR as read-only through the shared approved-prefix preflight');
});

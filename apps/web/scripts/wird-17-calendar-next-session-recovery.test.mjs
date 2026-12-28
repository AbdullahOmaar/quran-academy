import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const waiting = readFileSync(new URL('../src/ScheduleWaitingState.tsx', import.meta.url), 'utf8')
const workflow = readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml', import.meta.url), 'utf8')
const branch = 'fix/wird-17-calendar-next-session-recovery-2026-12-27'

const calendarStart = app.indexOf('function CalendarView(')
const calendarEnd = app.indexOf('\nconst visibleHomeworkTitle=', calendarStart)
const calendar = app.slice(calendarStart, calendarEnd)

test('an empty selected date offers the next real upcoming session from the existing scoped list', () => {
  assert.match(calendar, /const upcomingSessions=getUpcomingSessions\(sessions\)/)
  assert.match(calendar, /const listSessions=upcomingSessions\.filter\(s=>s\.date>=selectedDateValue\)/)
  assert.match(calendar, /:<ScheduleWaitingState role=\{role\} context="calendar" nextSession=\{listSessions\[0\]\} onSelect=\{setSelectedDate\}\/>/)
  assert.match(calendar, /listSessions\.length\?listSessions\.map/)
  assert.match(calendar, /key===selectedDateValue\?renderEvents\(\[\]\)/)
})

test('the calendar recovery is limited to the student and teacher routes and never fabricates a session', () => {
  assert.equal((app.match(/<CalendarView sessions=\{mySessions\} role=\{user\.role\}/g)||[]).length, 2)
  assert.match(waiting, /if\(role!=='teacher'&&role!=='student'\)/, 'admin and undefined roles keep the ordinary empty state')
  assert.match(calendar, /getUpcomingSessions\(sessions\)/)
  assert.doesNotMatch(calendar, /createAcademySession|saveAcademySession|insert\(|update\(|delete\(/)
  assert.doesNotMatch(calendar, /https:\/\/.*meet|zoom\.us/)
})

test('no-upcoming and timezone-unavailable states remain fail-closed', () => {
  assert.match(calendar, /!hasUpcomingSessions&&\(role==='teacher'\|\|role==='student'\)\?\s*<ScheduleWaitingState/)
  assert.match(calendar, /if\(!selectedDateValue\)/)
  assert.match(calendar, /Academy timezone is unavailable; the device timezone will not be used for the calendar/)
})

test('the existing lazy waiting state renders a safe title, saved date and time with a non-form action', () => {
  assert.match(waiting, /nextSession\?:SessionRecord/)
  assert.match(waiting, /onSelect\?:\(date:string\)=>void/)
  assert.match(waiting, /safeSessionText\(nextSession\.title/)
  assert.match(waiting, /nextSession\.date/)
  assert.match(waiting, /formatTime\(nextSession\.time\)/)
  assert.match(waiting, /className="plain-link"/)
  assert.match(waiting, /onClick=\{\(\)=>onSelect\(nextSession\.date\)\}/)
  assert.doesNotMatch(waiting, /<form|data-os223-presentation/)
})

test('the exact PR is read-only UI/UX classified for both PR and post-deploy runs', () => {
  const lines = workflow.split('\n')
  const qaJobStart = workflow.indexOf('live-production-qa:');
  const qaJobEnd = workflow.indexOf('\n    runs-on:', qaJobStart);
  const qaJobHeader = workflow.slice(qaJobStart, qaJobEnd)
  const writeGuard = lines.find(line => line.includes('if [ "$LIVE_DEMO_ALLOW_PRODUCTION_WRITES" = "true" ]'))
  const prClassifier = lines.find(line => line.includes('if [ "$EVENT_NAME" = "pull_request" ] && {'))
  const mergedResolver = lines.find(line => line.includes('merged_uiux_review_pr='))
  const mergedCaseIndex = lines.findIndex((line, index) => line.includes('case "$merged_pr_head_ref" in') && lines.slice(index, index + 8).some(candidate => candidate.includes(branch)) && lines.slice(index, index + 8).some(candidate => candidate.includes('ui_ux_only=true')))
  assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'") && !qaJobHeader.includes('head.ref =='), 'all main-targeting PRs trigger required live QA')
  assert.ok(writeGuard?.includes('[ "$PR_HEAD_REF" != "' + branch + '" ]'), 'production-write opt-in must exclude this branch')
  assert.ok(prClassifier?.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]'), 'PR event must classify this branch UI/UX-only')
  assert.ok(mergedResolver?.includes('.head.ref == "' + branch + '"'), 'post-deploy resolver must identify this exact merged PR')
  assert.ok(mergedCaseIndex >= 0, 'post-deploy case must preserve UI/UX-only classification')
  assert.ok(mergedResolver?.includes('.head.ref == "fix/wird-14-learning-insights-source-truth-2026-12-27"'), 'the previous #436 merge must remain UI/UX-only in the exact-SHA resolver')
  assert.ok(lines.slice(mergedCaseIndex, mergedCaseIndex + 8).some(candidate => candidate.includes('fix/wird-14-learning-insights-source-truth-2026-12-27')), 'the previous #436 merge must remain excluded from production-write mode')
  assert.ok(!workflow.includes('if [ "$PR_HEAD_REF" = "' + branch + '" ]; then wird17_18_readonly=true; fi'))
  assert.ok(!workflow.includes('if [ "$merged_pr_head_ref" = "' + branch + '" ]; then wird17_18_readonly=true; fi'))
  const previewOnly = lines.find(line => line.includes('const previewOnlyBatch ='))
  const nusukNotRequired = lines.find(line => line.includes('const nusukComparisonNotRequired ='))
  assert.ok(previewOnly?.includes(branch), 'candidate UI proof must use the explicit preview-only mode')
  assert.ok(nusukNotRequired?.includes(branch), 'the PR may skip raw Nusuk live comparison without claiming sign-off')
  const nusukMatrixStart = workflow.indexOf('id: nusuk_theme_matrix')
  const nusukMatrixEnd = workflow.indexOf('      - name: Upload Nusuk parity diagnostics', nusukMatrixStart)
  const nusukMatrixCondition = workflow.slice(nusukMatrixStart, nusukMatrixEnd).split('\n').find(line => line.trim().startsWith('if:'))
  assert.ok(nusukMatrixCondition?.includes(branch), 'authenticated Nusuk theme capture must be skipped for this no-production-auth PR')
  const visualModeLines = lines.filter(line => line.includes('VISUAL_DEMO_ONLY:') && line.includes('github.event_name == \'pull_request\''))
  assert.ok(visualModeLines.length > 0 && visualModeLines.every(line => line.includes(branch)), 'visual-only mode must be enabled for this PR branch')
  const previewFlags = lines.filter(line => ['VITE_ACADEMY_DEMO_MODE:', 'VITE_ACADEMY_DEMO_ACCESS:', 'VITE_ACADEMY_QUICK_ACCESS:'].some(name => line.includes(name)))
  assert.equal(previewFlags.length, 3, 'all three local preview fixture flags must be explicit')
  assert.ok(previewFlags.every(line => line.includes("github.event_name == 'pull_request'") && line.includes(branch) && line.includes("&& 'true' || 'false'")), 'local quick-access fixtures are enabled only for this candidate PR preview')
  const credentialLines = lines.filter(line => line.includes('github.event_name == \'pull_request\'') && line.includes('secrets.LIVE_DEMO_'))
  assert.ok(credentialLines.length > 0 && credentialLines.every(line => line.includes(branch)), 'all PR demo credentials and write opt-in must be blank for this branch')
  const sessionStep = lines.findIndex(line => line.includes('id: live_session_id'))
  assert.ok(sessionStep >= 0 && lines.slice(sessionStep, sessionStep + 3).some(line => line.includes('steps.batch_mode.outputs.ui_ux_only != \'true\'')), 'owner-controlled class/session creation must remain excluded in UI/UX-only mode')
  const lessonStep = lines.findIndex(line => line.includes('id: live_lesson_assessment'))
  const mushafStep = lines.findIndex(line => line.includes('id: mushaf_sync'))
  assert.ok(lines.slice(lessonStep, lessonStep + 4).some(line => line.includes('steps.batch_mode.outputs.ui_ux_only != \'true\'')), 'lesson/assessment session workflow must remain owner-gated')
  assert.ok(lines.slice(mushafStep, mushafStep + 4).some(line => line.includes('steps.batch_mode.outputs.ui_ux_only != \'true\'')), 'Mushaf session workflow must remain owner-gated')
})

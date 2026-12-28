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
  const branch = 'feat/wird-14-17-18-28-local-failure-regression-2026-12-28'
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


test('waiting states never expose forms, links, backend diagnostics, or fabricated sessions', async () => {
  const waiting = readFileSync(new URL('../src/ScheduleWaitingState.tsx', import.meta.url), 'utf8')
  const utils = readFileSync(new URL('../src/lib/session-utils.ts', import.meta.url), 'utf8')
  assert.match(waiting, /if\(role!=='teacher'&&role!=='student'\)/)
  assert.match(waiting, /context==='postponement'\?'student-postponement'/)
  assert.match(waiting, /The postponement form is available only for a real scheduled class/)
  assert.match(waiting, /nextSession&&onSelect&&<button/)
  assert.match(waiting, /safeSessionText\(nextSession\.title/)
  assert.doesNotMatch(waiting, /<form|<a\s|href=|error\.message|PGRST|PostgrestException/)
  assert.match(utils, /export function safeSessionText/)
  assert.match(app, /upcomingStudentSessions\.some\(s=>s\.status==='planned'\)\?<details className="form-disclosure"/)
  assert.match(app, /getUpcomingSessions\(sessions\)/)
  assert.doesNotMatch(calendar, /createAcademySession|saveAcademySession|insert\(|update\(|delete\(/)
})


test('the exact regression PR receives required preview QA without demo credentials or session IDs', () => {
  const branch = 'feat/wird-14-17-18-28-local-failure-regression-2026-12-28'
  const lines = workflow.split('\n')
  const job = lines.find(line => line.startsWith('    if: github.event_name'))
  const classifier = lines.find(line => line.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]'))
  const previewMode = lines.find(line => line.includes('VISUAL_DEMO_ONLY:') && line.includes(branch))
  const credentialLines = lines.filter(line => line.includes('LIVE_DEMO_') && line.includes('secrets.') && line.includes('pull_request') && !line.includes('LIVE_DEMO_MUSHAF_SESSION_ID'))
  assert.ok(job?.includes("github.event.pull_request.base.ref == 'main'") && !job.includes('head.ref'), 'live-production-qa runs for every PR targeting main without a branch allowlist')
  assert.ok(classifier, 'the PR must remain in the UI/UX-only lane')
  assert.ok(previewMode, 'visual checks must use the candidate preview fixture')
  assert.ok(credentialLines.length > 0 && credentialLines.every(line => line.includes("head.ref != '" + branch + "'")), 'no demo credential secret may be passed to this PR')
  const liveSessionStep = lines.findIndex(line => line.includes('id: live_session_id'))
  assert.ok(liveSessionStep >= 0 && lines[liveSessionStep + 1]?.includes("steps.batch_mode.outputs.ui_ux_only != 'true'"), 'the authenticated session handoff must not run in the read-only UI/UX lane')
  assert.ok(!lines.some(line => line.trimStart().startsWith('LIVE_DEMO_MUSHAF_SESSION_ID:')), 'no Mushaf session ID environment variable may be passed to this PR')
  assert.ok(!lines.some(line => line.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]; then wird17_18_readonly=true')), 'owner-authenticated schedule audit must not be enabled without owner sessions')
  assert.ok(workflow.includes("const previewOnlyBatch = uiUxOnly && process.env.EVENT_NAME === 'pull_request' && [ 'fix/wird-14-independent-sources-safe-live-readiness-2026-12-27', 'fix/wird-17-calendar-next-session-recovery-2026-12-27', '" + branch + "' ].includes(process.env.PR_HEAD_REF)"), 'the QA evaluator must accept only the explicit preview-only evidence lane')
  assert.ok(workflow.includes("process.env.PR_HEAD_REF === '" + branch + "'") || workflow.includes("'" + branch + "'].includes(process.env.PR_HEAD_REF)"), 'Nusuk comparison skip must be explicitly classified as not required')
  const nusukStep = lines.findIndex(line => line.includes('id: nusuk_theme_matrix'))
  assert.ok(lines.slice(nusukStep, nusukStep + 3).some(line => line.includes("github.event.pull_request.head.ref == '" + branch + "'")), 'Nusuk live auth must be skipped for this credential-free preview PR')
})

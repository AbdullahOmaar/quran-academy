import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const sessionUtils = readFileSync(new URL('../src/lib/session-utils.ts', import.meta.url), 'utf8')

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

test('every unapproved PR is fail-closed before authenticated LIVE_DEMO QA', () => {
  const lines = workflow.split('\n')
  const qaJobStart = workflow.indexOf('live-production-qa:')
  const qaJobEnd = workflow.indexOf('\n    runs-on:', qaJobStart)
  const qaJobHeader = workflow.slice(qaJobStart, qaJobEnd)
  assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'") && !qaJobHeader.includes('head.ref'), 'all main-targeting PRs trigger required live QA')

  assert.ok(workflow.includes('WIRD_AUTH_READS_APPROVED_BRANCH: ${{ vars.WIRD_AUTH_READS_APPROVED_BRANCH }}'))
  assert.ok(workflow.includes('WIRD_AUTH_READS_APPROVAL_REFERENCE: ${{ vars.WIRD_AUTH_READS_APPROVAL_REFERENCE }}'))
  const approvalTokenEnv = lines.find(line => line.includes('WIRD_AUTH_READS_APPROVAL_TOKEN:')) || ''
  assert.ok(approvalTokenEnv.includes("github.event.pull_request.head.ref == vars.WIRD_AUTH_READS_APPROVED_BRANCH") &&
    approvalTokenEnv.includes("secrets.WIRD_AUTH_READS_APPROVAL_TOKEN == 'true'") &&
    approvalTokenEnv.includes("&& 'true' || ''"),
    'the approval secret itself is withheld from every unapproved PR')
  assert.ok(workflow.includes('[ "$PR_HEAD_REF" = "$WIRD_AUTH_READS_APPROVED_BRANCH" ]') &&
    workflow.includes('[ -n "$WIRD_AUTH_READS_APPROVAL_REFERENCE" ]') &&
    workflow.includes('[ "$WIRD_AUTH_READS_APPROVAL_TOKEN" = "true" ]'),
    'authenticated QA requires exact owner branch, documented approval reference and owner token')

  const credentialLines = lines.filter(line => /secrets\.LIVE_DEMO_(?:STUDENT|TEACHER|ADMIN)_(?:EMAIL|PASSWORD)/.test(line))
  assert.ok(credentialLines.length > 0 && credentialLines.every(line =>
    line.includes("steps.batch_mode.outputs.live_auth_approved == 'true'") && line.includes("|| ''")),
    'all LIVE_DEMO role credentials resolve empty unless the owner auth gate is true')
  const visualModeLines = lines.filter(line => line.includes('VISUAL_DEMO_ONLY:') && line.includes("github.event_name == 'pull_request'"))
  assert.ok(visualModeLines.length > 0 && visualModeLines.every(line =>
    line.includes("steps.batch_mode.outputs.live_auth_approved != 'true'")),
    'unapproved PRs remain visual-preview-only')

  const stepStarts = []
  for (let i = 0; i < lines.length; i++) if (lines[i].startsWith('      - name:') || lines[i].startsWith('      - uses:')) stepStarts.push(i)
  const authSteps = stepStarts.map((start, index) => {
    const end = stepStarts[index + 1] ?? lines.length
    return lines.slice(start, end)
  }).filter(block => block.some(line => line.trimStart().startsWith('LIVE_DEMO_') && line.includes(':')))
    .filter(block => !block[0].includes('Detect the owner-approved UI/UX-only batch'))
  assert.ok(authSteps.length > 0 && authSteps.every(block => {
    const condition = block.find(line => line.trim().startsWith('if:')) || ''
    return condition.trim().startsWith('if: false') || condition.includes("steps.batch_mode.outputs.live_auth_approved == 'true'")
  }), 'no step carrying LIVE_DEMO_* environment can execute for an unapproved PR')

  const previewLearning = workflow.split('      - name: Audit student learning routes in candidate preview')[1]?.split('      - name:')[0] || ''
  const previewScroll = workflow.split('      - name: Prove 390px bottom-nav end-scroll clearance in candidate preview')[1]?.split('      - name:')[0] || ''
  assert.doesNotMatch(previewLearning + previewScroll, /LIVE_DEMO_[A-Z0-9_]+:/,
    'unauthenticated candidate preview steps carry no LIVE_DEMO environment at all')

  const nusukStart = workflow.indexOf('id: nusuk_theme_matrix')
  const nusukEnd = workflow.indexOf('      - name: Upload Nusuk parity diagnostics', nusukStart)
  const nusukStep = workflow.slice(nusukStart, nusukEnd)
  assert.ok(nusukStep.includes("steps.batch_mode.outputs.live_auth_approved == 'true'"),
    'authenticated Nusuk capture cannot run without the exact owner approval')
  const compareStart = workflow.indexOf('      - name: Compare official Nusuk reference assets against live Wird at 390px')
  const compareEnd = workflow.indexOf('      - name:', compareStart + 10)
  const compareStep = workflow.slice(compareStart, compareEnd)
  assert.ok(compareStep.includes("steps.batch_mode.outputs.live_auth_approved == 'true'") &&
    compareStep.includes("steps.nusuk_theme_matrix.outcome == 'success'"),
    'official Nusuk comparison is gated behind approved authenticated theme evidence')

  for (const id of ['live_real_class', 'live_session_id', 'live_lesson_assessment', 'mushaf_sync']) {
    const start = workflow.indexOf('id: ' + id)
    assert.ok(start >= 0, 'required lifecycle step exists: ' + id)
    const block = workflow.slice(start, workflow.indexOf('      - name:', start))
    assert.ok(block.includes("steps.batch_mode.outputs.ui_ux_only != 'true'"),
      'production lifecycle step stays outside the default read-only UI/UX lane: ' + id)
  }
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


test('workflow-only audit and security PRs use the shared fail-closed classifier without auth', () => {
  const shellStart = workflow.indexOf('workflow_only_batch=false');
  const shellEnd = workflow.indexOf('echo "production_write_opt_in=', shellStart);
  const shell = workflow.slice(shellStart, shellEnd);
  const evaluatorStart = workflow.indexOf('const sharedWorkflowOnlyDecision');
  const evaluatorEnd = workflow.indexOf('const workflowOnlyRequiredPass', evaluatorStart);
  const evaluator = workflow.slice(evaluatorStart, evaluatorEnd);
  assert.ok(shell.includes('workflow-only-pr-classifier.mjs') &&
    evaluator.includes('isWorkflowOnlyPr(workflowOnlyContext)') &&
    workflow.includes('WORKFLOW_ONLY_CONTEXT_B64'),
    'audit, security-only and provenance PRs are evaluated by the shared exact-context classifier');
  assert.doesNotMatch(shell, /PR_HEAD_REF/, 'workflow-only classification has no branch-name allowlist');
  assert.ok(workflow.includes("steps.batch_mode.outputs.workflow_only_batch != 'true'"),
    'workflow-only batches are excluded from authenticated and lifecycle steps');
})

test('date-only rendering rejects impossible Gregorian dates and accepts leap days only in leap years',()=>{
 const valid=value=>{try{return new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value}catch{return false}}
 assert.equal(valid('2026-02-30'),false)
 assert.equal(valid('2026-13-01'),false)
 assert.equal(valid('2025-02-29'),false)
 assert.equal(valid('2024-02-29'),true)
 assert.equal(valid('2026-12-28'),true)
 assert.equal(valid('28-12-2026'),false)
 assert.ok(sessionUtils.includes("new Date(date as string).toISOString().slice(0,10)===date"))
 assert.ok(sessionUtils.includes('safeSessionDay(date:unknown,fallback:string)'))
})

test('time-only metadata retains strict 24-hour HH:mm validation and a safe fallback',()=>{
 const strictTime=/^([01]\d|2[0-3]):[0-5]\d$/
 for(const value of ['09:30','23:59'])assert.equal(strictTime.test(value),true)
 for(const value of ['24:00','09:60','9:30','09:3',''])assert.equal(strictTime.test(value),false)
 assert.ok(sessionUtils.includes("typeof time==='string'&&")&&sessionUtils.includes('formatTime(time):missingTime'))
})

test('academy-local session timing fails closed when timezone metadata is missing',()=>{
 const start= sessionUtils.match(/export function academyDateTimeEpoch\([\\s\\S]*?\\n}/)?.[0]||''
 assert.match(start,/if\\(!timezone\\)return Number\\.NaN/)
 assert.doesNotMatch(start,/new Date\\(date\\+'T'\\+time/)
 assert.match(sessionUtils,/export function sessionStartEpoch\\(session:SessionRecord\\)\\{const persisted=Date\\.parse\\(session\\.startsAt\\|\\|''\\);return Number\\.isFinite\\(persisted\\)\\?persisted:academyDateTimeEpoch/)
 assert.match(sessionUtils,/academyLocalDateTimeToUtc\\(date\\+'T'\\+time,timezone\\)/)
})

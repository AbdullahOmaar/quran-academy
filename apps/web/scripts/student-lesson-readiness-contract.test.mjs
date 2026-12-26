import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = path => readFile(new URL(path, import.meta.url), 'utf8')

test('student lesson prep is rendered only on an assigned planned student lesson', async () => {
  const app = await read('../src/App.tsx')
  const reader = await read('../src/LiveMushafPanel.tsx')
  const page = app.slice(app.indexOf('function SessionDetailPage'), app.indexOf('function SessionDetailRoute'))
  assert.match(page, /if\(!mine\)return <WirdEmpty/)
  assert.match(page, /studentPrep=!isTeacher&&!isAdmin&&session\.status==='planned'/)
  assert.match(page, /studentId:user\.id,authenticated:Boolean\(user\.authUserId\),assessments/)
  assert.match(reader, /studentPrep && <StudentLessonPrepCard \{\.\.\.studentPrep\}\/>/)
})

test('lesson prep reuses the daily-Wird homework selector and the shared top-two focus derivation', async () => {
  const card = await read('../src/StudentLessonPrepCard.tsx')
  const daily = await read('../src/lib/student-daily-wird.js')
  const focus = await read('../src/lib/student-learning-insights.ts')
  assert.match(card, /selectLatestAssignedHomework\(studentAssessments\)/)
  assert.match(daily, /Select the newest real assessment, then use only its homework/)
  assert.match(card, /deriveStudentFocus\(studentId/)
  assert.match(focus, /\.slice\(0, 2\)/)
  assert.match(card, /item\.correctionPlan/)
})

test('lesson prep reads only the authenticated student error scope and never exposes private teacher notes', async () => {
  const card = await read('../src/StudentLessonPrepCard.tsx')
  const sync = await read('../src/lib/sync.tsx')
  assert.match(card, /loadLearningAssessmentErrors\(studentId\)/)
  assert.match(card, /item\.studentId === studentId/)
  assert.match(sync, /\.eq\('recitation_assessments\.student_id',studentId\)/)
  assert.match(sync, /correction_plan,student_feedback,created_at/)
  assert.doesNotMatch(sync.slice(sync.indexOf('export async function loadLearningAssessmentErrors'), sync.indexOf('export async function createLearningAssessmentError')), /private_note|privateNote/)
  assert.doesNotMatch(card, /privateNote|private_note|error\.message/)
})

test('lesson prep has designed loading, retry, unavailable and empty states without raw backend messages', async () => {
  const card = await read('../src/StudentLessonPrepCard.tsx')
  assert.match(card, /status === 'loading'/)
  assert.match(card, /status === 'error'/)
  assert.match(card, /status === 'unavailable'/)
  assert.match(card, /setRetryKey\(value => value \+ 1\)/)
  assert.match(card, /status === 'ready' && focus\.length === 0/)
  assert.match(card, /قريبًا/)
  assert.doesNotMatch(card, /cause\.message|error\.message|friendlyUiError/)
})

test('empty student calendar days can jump to a real upcoming session without changing session data', async () => {
  const app = await read('../src/App.tsx')
  const start = app.indexOf('function CalendarView')
  const end = app.indexOf('function Journal', start)
  const calendar = app.slice(start, end)
  assert.match(calendar, /role==='student'&&!selectedSessions\.length&&nextVisibleUpcomingSession/)
  assert.match(calendar, /upcomingSessions\.find\(session=>session\.date>=selectedDateValue\)/)
  assert.match(calendar, /setSelectedDate\(nextVisibleUpcomingSession\.date\)/)
  assert.match(calendar, /nextVisibleUpcomingSession&&<Suspense/)
  assert.match(calendar, /ScheduleWaitingState role="student" context="calendar" nextClass=/)
  assert.match(await read('../src/ScheduleWaitingState.tsx'), /nextClass&&onSelectNext/)
  assert.doesNotMatch(calendar, /insert\(|\.update\(|\.upsert\(/)
})

test('390px lesson visual suite asserts the planned student prep card and role isolation', async () => {
  const visual = await read('./lesson-detail-visual.mjs')
  assert.match(visual, /hasPrepCard:Boolean\(document\.querySelector\('\.student-lesson-prep-card'\)\)/)
  assert.match(visual, /student planned lesson: lesson prep card\/link missing or raw error exposed/)
  assert.match(visual, /student lesson prep card leaked into another role/)
  assert.match(visual, /planned-only lesson prep card leaked into a non-planned session/)
})

test('live production QA includes this branch and explicitly keeps it UI-only/read-only', async () => {
  const workflow = await read('../../../.github/workflows/live-production-role-mushaf.yml')
  const branch = 'feat/student-lesson-readiness-2026-12-26'
  assert.ok(workflow.includes("github.event.pull_request.head.ref == '" + branch + "'"))
  assert.ok(workflow.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]'))
  assert.match(workflow, /ui_ux_only=true/)
  assert.match(workflow, /steps\.batch_mode\.outputs\.ui_ux_only != 'true'/)
})

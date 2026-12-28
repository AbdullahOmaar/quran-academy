import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = path => readFile(new URL(path, import.meta.url), 'utf8')

test('readiness card is lazy and limited to the owning student planned-session detail', async () => {
  const app = await read('../src/App.tsx')
  const mushaf = await read('../src/LiveMushafPanel.tsx')
  const panel = await read('../src/StudentLearningInsightsPanel.tsx')
  const loop = await read('../src/LearningLoopPanel.tsx')
  assert.match(app, /if\(!mine\)return <WirdEmpty/)
  assert.match(app, /<LiveMushafPanel user=\{user\} session=\{session\}\/>/)
  assert.match(mushaf, /const \{ id: studentId, role \} = user/)
  assert.match(mushaf, /const \{ id: sessionId, teacherId, status: sessionStatus \} = session/)
  assert.match(mushaf, /const StudentLessonPrepCard = lazy\(\(\) => import\('\.\/StudentLessonPrepCard'\)\)/)
  assert.match(mushaf, /role === 'student' && sessionStatus === 'planned'/)
  assert.match(mushaf, /StudentLessonPrepCard studentId=\{studentId\} session=\{session\}/)
  assert.doesNotMatch(app, /StudentLessonPrepSlot/)
  assert.doesNotMatch(panel, /StudentLessonPrepCard/)
  assert.doesNotMatch(loop, /StudentLessonPrepCard/)
})

test('homework is queried for the current student and filtered again before display', async () => {
  const loader = await read('../src/lib/sync-learning.ts')
  const card = await read('../src/StudentLessonPrepCard.tsx')
  assert.match(card, /loadLearningHomework\(studentId\)/)
  const inbox = await read('../src/lib/homework-inbox.mjs')
  assert.match(card, /selectStudentLessonHomework\(homeworkResult\.value, studentId\)/)
  assert.match(inbox, /item\?\.studentId === studentId/)
  assert.match(inbox, /needs_revision: 0, overdue: 1, assigned: 2, submitted: 3/)
  assert.match(inbox, /\.filter\(item => homeworkLifecycleState\(item\) === 'reviewed'\)/)
  assert.match(loader, /export async function loadLearningHomework\(studentId\?:string\)/)
  assert.match(loader, /studentId\?assignmentsQuery\.eq\('student_id',studentId\)/)
  assert.match(loader, /await waitForAcademyAuthSession\(\)/)
  assert.match(loader, /client\.auth\.getUser\(\)/)
  assert.match(loader, /homework_assignments_with_state/)
  assert.match(card, /homework\.title/)
  assert.match(card, /homework\.instructions/)
  assert.match(card, /موعد التسليم/)
  assert.match(card, /latestStudentVisibleFeedback\(homework\)/)
  assert.match(card, /\/student\/learning\?assignment=/)
  assert.match(card, /homeworkStateLabel\(homeworkState\)/)
})

test('review priorities reuse the evidence-ranked top two and current student assessment boundary', async () => {
  const helper = await read('../src/lib/student-learning-insights.ts')
  const sync = await read('../src/lib/sync.tsx')
  const card = await read('../src/StudentLessonPrepCard.tsx')
  const assessmentLoader = sync.slice(sync.indexOf('export async function loadLearningAssessments'), sync.indexOf('export async function loadLearningAssessmentErrors'))
  const errorLoader = sync.slice(sync.indexOf('export async function loadLearningAssessmentErrors'), sync.indexOf('export async function createLearningAssessmentError'))
  assert.match(card, /loadLearningAssessments\(studentId\)/)
  assert.match(card, /loadLearningAssessmentErrors\(studentId\)/)
  assert.match(assessmentLoader, /if\(studentId\)query=query\.eq\('student_id',studentId\)/)
  assert.match(errorLoader, /if\(studentId\)query=query\.eq\('recitation_assessments\.student_id',studentId\)/)
  assert.match(helper, /export function deriveStudentRecurringFocus/)
  assert.match(helper, /input\.assessments\.filter\(item => item\.studentId === studentId\)/)
  assert.match(helper, /input\.errors\.filter\(item => assessmentIds\.has\(item\.assessmentId\)\)/)
  assert.match(helper, /\.filter\(item => item\.occurrences > 1 \|\| item\.repeats > item\.occurrences\)/)
  assert.match(helper, /\.slice\(0, 2\)/)
  assert.match(card, /deriveStudentRecurringFocus\(\{ studentId, assessments: assessmentsResult\.value, errors: errorsResult\.value \}\)/)
  assert.match(card, /focus\.map/)
  assert.match(card, /item\.correctionPlan/)
})

test('student error query is authenticated, scoped to the requested student, and excludes private teacher notes', async () => {
  const sync = await read('../src/lib/sync.tsx')
  const loader = sync.slice(sync.indexOf('export async function loadLearningAssessmentErrors'), sync.indexOf('export async function createLearningAssessmentError'))
  assert.match(loader, /await waitForAcademyAuthSession\(\)/)
  assert.match(loader, /client\.auth\.getUser\(\)/)
  assert.match(loader, /\.eq\('recitation_assessments\.student_id',studentId\)/)
  assert.match(loader, /correction_plan,student_feedback,created_at/)
  assert.doesNotMatch(loader, /private_note|privateNote/)
})

test('unavailable readiness data uses a designed coming-soon state with no raw backend errors', async () => {
  const card = await read('../src/StudentLessonPrepCard.tsx')
  assert.match(card, /الواجبات قريبًا/)
  assert.match(card, /نقاط المراجعة قريبًا/)
  assert.match(card, /لا يوجد واجب قادم مسجل حتى الآن/)
  assert.match(card, /لا توجد أخطاء متكررة مسجلة حتى الآن/)
  assert.match(card, /className="student-lesson-prep-card"/)
  assert.match(card, /to="\/student\/learning"/)
  assert.doesNotMatch(card, /cause\.message|error\.message|privateNote|private_note/)
})

test('lesson preparation loads homework and review focus independently and retries unavailable sections', async () => {
  const card = await read('../src/StudentLessonPrepCard.tsx')
  const workflow = await read('../../../.github/workflows/live-production-role-mushaf.yml')
  assert.match(card, /Promise\.allSettled\(\[/)
  assert.match(card, /homeworkResult\.status === 'fulfilled'/)
  assert.match(card, /assessmentsResult\.status === 'fulfilled' && errorsResult\.status === 'fulfilled'/)
  assert.match(card, /setHomeworkDataState\('unavailable'\)/)
  assert.match(card, /setFocusDataState\('unavailable'\)/)
  assert.match(card, /homeworkDataState === 'unavailable'/)
  assert.match(card, /focusDataState === 'unavailable'/)
  assert.equal((card.match(/setReloadToken\(value => value \+ 1\)/g) || []).length, 2)
  assert.match(card, /\[studentId, reloadToken\]/)
  assert.match(workflow, /feat\/student-lesson-prep-resilient-load-2026-12-27/)
  assert.match(workflow, /feat\/student-lesson-prep-resilient-load-2026-12-27/)
})

test('390px and 1440px browser checks require the card on planned student detail and no duplicate learning-page card', async () => {
  const visual = await read('./lesson-detail-visual.mjs')
  assert.match(visual, /student planned lesson: readiness card missing from session detail/)
  assert.match(visual, /student planned lesson: learning link missing/)
  assert.match(visual, /student learning page: contextual readiness card must not be duplicated/)
  assert.match(visual, /student-lesson-prep-1440\.png/)
  assert.match(visual, /role==='student'&&phase\.status==='planned'/)
  assert.match(visual, /\/student\/learning/)
})

test('live production QA keeps this branch UI-only and excludes production writes', async () => {
  const workflow = await read('../../../.github/workflows/live-production-role-mushaf.yml')
  const branch = 'feat/student-lesson-readiness-2026-12-26'
  const qaJobStart = workflow.indexOf('live-production-qa:');
  const qaJobEnd = workflow.indexOf('\n    runs-on:', qaJobStart);
  const qaJobHeader = workflow.slice(qaJobStart, qaJobEnd);
  assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'") && !qaJobHeader.includes('head.ref =='))
  assert.ok(workflow.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]'))
  assert.match(workflow, /ui_ux_only=true/)
  assert.match(workflow, /steps\.batch_mode\.outputs\.ui_ux_only != 'true'/)
})

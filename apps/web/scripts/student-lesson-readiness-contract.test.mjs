import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = path => readFile(new URL(path, import.meta.url), 'utf8')

test('lesson readiness is exposed only in the authenticated student learning loop', async () => {
  const loop = await read('../src/LearningLoopPanel.tsx')
  const panel = await read('../src/StudentLearningInsightsPanel.tsx')
  assert.match(loop, /user\.role==='student'&&<StudentLearningInsightsPanel studentId=\{user\.id\}/)
  assert.match(loop, /sessionOptions=\{sessionOptions\}/)
  assert.doesNotMatch(loop, /user\.role==='teacher'&&<StudentLearningInsightsPanel|user\.role==='admin'&&<StudentLearningInsightsPanel/)
  assert.match(panel, /sessionOptions[\s\S]*?item\.studentId === studentId && item\.status === 'planned' && Date\.parse\(item\.startsAt\) > Date\.now\(\)/)
  assert.match(panel, /\.sort\(\(a, b\) => Date\.parse\(a\.startsAt\) - Date\.parse\(b\.startsAt\)\)\[0\]/)
})

test('lesson readiness selects the next outstanding student homework without substituting unrelated records', async () => {
  const panel = await read('../src/StudentLearningInsightsPanel.tsx')
  assert.match(panel, /item\.studentId === studentId && !\['completed', 'cancelled', 'reviewed'\]\.includes\(item\.status\)/)
  assert.match(panel, /\.sort\(\(a, b\) => Date\.parse\(a\.dueAt\) - Date\.parse\(b\.dueAt\)\)\[0\]/)
  const card = await read('../src/StudentLessonPrepCard.tsx')
  assert.match(card, /homework\.title/)
  assert.match(card, /homework\.instructions/)
  assert.match(card, /موعد التسليم/)
})

test('recurring focus is student-scoped, evidence-based, and limited to the top two categories', async () => {
  const helper = await read('../src/lib/student-learning-insights.ts')
  const card = await read('../src/StudentLessonPrepCard.tsx')
  assert.match(helper, /input\.assessments\.filter\(item => item\.studentId === studentId\)/)
  assert.match(helper, /input\.errors\.filter\(item => assessmentIds\.has\(item\.assessmentId\)\)/)
  assert.match(helper, /\.filter\(item => item\.occurrences > 1 \|\| item\.repeats > item\.occurrences\)/)
  assert.match(helper, /\.slice\(0, 2\)/)
  assert.match(helper, /correctionPlan/)
  assert.match(card, /focus\.map/)
  assert.match(card, /item\.correctionPlan/)
})

test('student error query uses authenticated student scope and excludes private teacher notes', async () => {
  const sync = await read('../src/lib/sync.tsx')
  const loader = sync.slice(sync.indexOf('export async function loadLearningAssessmentErrors'), sync.indexOf('export async function createLearningAssessmentError'))
  assert.match(loader, /await waitForAcademyAuthSession\(\)/)
  assert.match(loader, /client\.auth\.getUser\(\)/)
  assert.match(loader, /\.eq\('recitation_assessments\.student_id',studentId\)/)
  assert.match(loader, /correction_plan,student_feedback,created_at/)
  assert.doesNotMatch(loader, /private_note|privateNote/)
})

test('lesson readiness has designed empty states and never exposes raw backend messages', async () => {
  const card = await read('../src/StudentLessonPrepCard.tsx')
  assert.match(card, /لا توجد حصة قادمة مسجلة حاليًا/)
  assert.match(card, /لا يوجد واجب قادم مسجل حتى الآن/)
  assert.match(card, /لا توجد أخطاء متكررة مسجلة حتى الآن/)
  assert.match(card, /className="student-lesson-prep-card"/)
  assert.doesNotMatch(card, /cause\.message|error\.message|privateNote|private_note/)
})

test('390px visual suite checks readiness on its real student learning route, not the session detail route', async () => {
  const visual = await read('./lesson-detail-visual.mjs')
  assert.match(visual, /if\(facts\.hasPrepCard\)failures\.push\(role\+.*not session details/)
  assert.match(visual, /origin\+'\/student\/learning'/)
  assert.match(visual, /student learning page: completed lesson was incorrectly shown as upcoming/)
  assert.match(visual, /student learning page: planned lesson readiness card\/link\/geometry invalid/)
  assert.match(visual, /getAttribute\('href'\)/)
  assert.match(visual, /\/student\?tab=calendar/)
  assert.match(visual, /ward-learning-loop-v2/)
  assert.match(visual, /saved\.data\.sessionOptions=/)
})

test('live production QA includes this branch and explicitly keeps it UI-only/read-only', async () => {
  const workflow = await read('../../../.github/workflows/live-production-role-mushaf.yml')
  const branch = 'feat/student-lesson-readiness-2026-12-26'
  assert.ok(workflow.includes("github.event.pull_request.head.ref == '" + branch + "'"))
  assert.ok(workflow.includes('[ "$PR_HEAD_REF" = "' + branch + '" ]'))
  assert.match(workflow, /ui_ux_only=true/)
  assert.match(workflow, /steps\.batch_mode\.outputs\.ui_ux_only != 'true'/)
})

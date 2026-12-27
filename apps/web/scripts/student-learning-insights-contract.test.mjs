import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = path => readFile(new URL(path, import.meta.url), 'utf8')

test('student insights are derived from the authenticated student plan and assessment scope', async () => {
  const source = await read('../src/lib/student-learning-insights.ts')
  assert.match(source, /plan\.studentId === studentId/)
  assert.match(source, /planIds\.has\(day\.planId\)/)
  assert.match(source, /assessmentIds\.has\(item\.assessmentId\)/)
  assert.match(source, /day\.status === 'completed'/)
})

test('streak uses consecutive academy date-only keys and tolerates a not-yet-completed today', async () => {
  const source = await read('../src/lib/student-learning-insights.ts')
  assert.match(source, /completedDates\.has\(todayKey\) \? todayKey : shiftDate\(todayKey, -1\)/)
  assert.match(source, /cursor = shiftDate\(cursor, -1\)/)
})

test('monthly assessment and error summaries use the academy timezone and expose an honest empty state', async () => {
  const source = await read('../src/lib/student-learning-insights.ts')
  assert.match(source, /academyDateKey\(new Date\(item\.createdAt\), input\.academyTimezone\)/)
  assert.match(source, /monthPrefix/)
  assert.match(source, /hasActivity: monthDays\.length > 0 \|\| monthAssessments\.length > 0 \|\| monthErrors\.length > 0/)
})

test('repeated-error focus is student-scoped, grouped by teacher category, and limited to two', async () => {
  const source = await read('../src/lib/student-learning-insights.ts')
  assert.match(source, /assessments\.filter\(item => item\.studentId === studentId\)/)
  assert.match(source, /errors\.filter\(item => assessmentIds\.has\(item\.assessmentId\)\)/)
  assert.match(source, /const key = error\.category \|\| 'other'/)
  assert.match(source, /\.slice\(0, 2\)/)
  assert.match(source, /correctionPlan/)
  assert.match(source, /latestCorrectionAt/)
  assert.doesNotMatch(source, /privateNote/)
})

test('30-juz map uses only approved Hafs memorization assessments and fails closed otherwise', async () => {
  const source = await read('../src/lib/student-learning-insights.ts')
  assert.match(source, /assessment\.approvalStatus !== 'approved'/)
  assert.match(source, /assessment\.riwayahCode !== 'hafs'/)
  assert.match(source, /assessment\.memorizationScore/)
  assert.match(source, /mapPassageToJuz/)
  assert.match(source, /evidence\.verses\.add\(key\)/)
  assert.match(source, /averageMemorizationScore/)
  assert.match(source, /assessment\.memorizationScore < 1 \|\| assessment\.memorizationScore > 5/)
})
test('monthly recap image is generated locally and only on explicit user actions', async () => {
  const source = await read('../src/StudentMonthlyRecapCard.tsx')
  assert.match(source, /canvas\.toBlob/)
  assert.match(source, /navigator\.share\(shareData\)/)
  assert.match(source, /navigator\.canShare\(shareData\)/)
  assert.match(source, /onClick=\{\(\) => void handleDownload\(\)\}/)
  assert.match(source, /onClick=\{\(\) => void handleShare\(\)\}/)
  assert.match(source, /createObjectURL/)
  assert.doesNotMatch(source, /useEffect|supabase|fetch\(/i)
})

test('student panel renders evidence-ranked recurring focus with correction plans and an honest empty state', async () => {
  const source = await read('../src/StudentLearningInsightsPanel.tsx')
  assert.match(source, /insights\.focus\.map/)
  assert.match(source, /item\.correctionPlan/)
  assert.match(source, /item\.passages\.map/)
  assert.match(source, /categoryLabels: Record<string, string>/)
  assert.match(source, /tajweed: ar\('تجويد','Tajweed'\)/)
  assert.match(source, /No repeated patterns have been established/)
  assert.match(source, /import WirdEmpty from '\.\/WirdEmpty'/)
  assert.match(source, /<WirdEmpty title=\{ar\('لا توجد نقاط تركيز بعد','No focus points yet'\)\}/)
  assert.match(source, /<WirdEmpty title=\{ar\('بانتظار توقيت الأكاديمية','Waiting for academy time'\)\}/)
  assert.match(source, /insights\.month\.hasActivity/)
  assert.match(source, /<StudentMonthlyRecapCard monthKey=\{insights\.month\.monthKey\}/)
  assert.match(source, /<WirdEmpty title=\{ar\('ملخص الشهر لم يكتمل بعد','Your monthly recap is not ready yet'\)\}/)
})

test('student insights panel is not rendered for teacher or admin roles', async () => {
  const source = await read('../src/LearningLoopPanel.tsx')
})

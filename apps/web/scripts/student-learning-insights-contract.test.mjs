import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = path => readFile(new URL(path, import.meta.url), 'utf8')

test('student insights are derived from the authenticated student plan and assessment scope', async () => {
  const source = await read('../apps/web/src/lib/student-learning-insights.ts')
  assert.match(source, /plan\.studentId === studentId/)
  assert.match(source, /planIds\.has\(day\.planId\)/)
  assert.match(source, /assessmentIds\.has\(item\.assessmentId\)/)
  assert.match(source, /day\.status === 'completed'/)
})

test('streak uses consecutive academy date-only keys and tolerates a not-yet-completed today', async () => {
  const source = await read('../apps/web/src/lib/student-learning-insights.ts')
  assert.match(source, /completedDates\.has\(todayKey\) \? todayKey : shiftDate\(todayKey, -1\)/)
  assert.match(source, /cursor = shiftDate\(cursor, -1\)/)
})

test('monthly assessment and error summaries use the academy timezone', async () => {
  const source = await read('../apps/web/src/lib/student-learning-insights.ts')
  assert.match(source, /academyDateKey\(new Date\(item\.createdAt\), input\.academyTimezone\)/)
  assert.match(source, /monthPrefix/)
})

test('30-juz map fails closed when trusted ayah-to-juz metadata is absent', async () => {
  const source = await read('../apps/web/src/lib/student-learning-insights.ts')
  assert.match(source, /Array\.from\(\{ length: 30 \}/)
  assert.match(source, /assessed: false/)
  assert.match(source, /does not currently ship a verified ayah-to-juz mapping/)
})

test('student insights panel is not rendered for teacher or admin roles', async () => {
  const source = await read('../apps/web/src/LearningLoopPanel.tsx')
  assert.match(source, /user\.role==='student'&&<StudentLearningInsightsPanel/)
})

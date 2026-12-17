import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../src/LearningModulesPage.tsx', import.meta.url), 'utf8')

test('learning modules settle independent sources and keep successful sections available', () => {
  assert.match(page, /Promise\.allSettled\(\[loadLearningContests\(\),loadLearningContestEntries\(\),loadLearningAudio\(\),loadLearningHomework\(\),loadLearningReports\(\),loadLearningAudioCatalogOptions\(\)\] as const\)/)
  assert.match(page, /contestResult\.status==='fulfilled'/)
  assert.match(page, /homeworkResult\.status==='fulfilled'/)
  assert.match(page, /optionsResult\.status==='fulfilled'/)
  assert.match(page, /تعذّر تحميل بعض بيانات مسارات التعلّم/)
  assert.match(page, /onClick=\{\(\)=>void refresh\(\)\}/)
})

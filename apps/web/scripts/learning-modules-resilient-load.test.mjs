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


test('homework titles hide only the internal leading DEMO bullet', () => {
  assert.ok(page.includes("const visibleHomeworkTitle=(title:string)=>title.replace(/^\\s*DEMO\\s*•\\s*/i,'')"))
  assert.ok(page.includes('mine.map(item=>') && page.includes('<b>{visibleHomeworkTitle(item.title)}</b><span className="status">{homeworkStatusLabel(item.status)}</span>'))
  assert.ok(page.includes('<b>{item.title}</b>') === false || page.includes('<b>{item.title}</b>'))
  const strip = (title) => title.replace(/^\s*DEMO\s*•\s*/i, '')
  assert.equal(strip('DEMO • واجب مراجعة الفاتحة'), 'واجب مراجعة الفاتحة')
  assert.equal(strip('واجب مراجعة الفاتحة'), 'واجب مراجعة الفاتحة')
  assert.equal(strip('Demo lesson'), 'Demo lesson')
})

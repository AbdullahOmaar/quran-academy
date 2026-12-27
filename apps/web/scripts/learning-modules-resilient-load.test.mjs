import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { collectLearningLoadFailures } from '../src/lib/learning-load-state.mjs'

const page = readFileSync(new URL('../src/LearningModulesPage.tsx', import.meta.url), 'utf8')
const labels = ['contests', 'entries', 'audio', 'homework', 'reports', 'audio catalog options']
const fulfilled = (value = []) => ({ status: 'fulfilled', value })
const rejected = () => ({ status: 'rejected', reason: new Error('synthetic backend rejection') })

test('every independent learning source rejection enters the retryable partial-load state', () => {
  for (let index = 0; index < labels.length; index += 1) {
    const results = labels.map((_, current) => fulfilled())
    results[index] = rejected()
    assert.deepEqual(collectLearningLoadFailures(results), [labels[index]])
  }
})

test('mixed results preserve only the rejected source labels and all-success is clear', () => {
  const results = [fulfilled(), rejected(), fulfilled(), rejected(), fulfilled(), rejected()]
  assert.deepEqual(collectLearningLoadFailures(results), ['entries', 'homework', 'audio catalog options'])
  assert.deepEqual(collectLearningLoadFailures(labels.map(() => fulfilled())), [])
})

test('all six synthetic backend rejections are represented without exposing exception text', () => {
  const failures = collectLearningLoadFailures(labels.map(() => rejected()))
  assert.deepEqual(failures, labels)
  assert.equal(failures.some((label) => label.includes('synthetic')), false)
})

test('a missing settled result fails closed instead of hiding a partial load', () => {
  assert.deepEqual(collectLearningLoadFailures([fulfilled()]), labels.slice(1))
})

test('the page applies the tested mapper while retaining successful section updates and generic retry UX', () => {
  assert.match(page, /collectLearningLoadFailures\(results\)/)
  assert.match(page, /if\(contestResult\.status==='fulfilled'\)setContests\(contestResult\.value\)/)
  assert.match(page, /if\(optionsResult\.status==='fulfilled'\)setAudioOptions\(optionsResult\.value\)/)
  assert.match(page, /تعذّر تحميل بعض بيانات مسارات التعلّم/)
  assert.match(page, /onClick=\{\(\)=>void refresh\(\)\}/)
  assert.doesNotMatch(page, /setError\([^\n]*(?:\.message|String\(error\))/)
})

test('homework titles hide only the internal leading DEMO bullet', () => {
  assert.ok(page.includes("const visibleHomeworkTitle=(title:string)=>title.replace(/^\\s*DEMO\\s*•\\s*/i,'')"))
  assert.ok(page.includes('<b>{visibleHomeworkTitle(item.title)}</b>'))
  const strip = (title) => title.replace(/^\s*DEMO\s*•\s*/i, '')
  assert.equal(strip('DEMO • واجب مراجعة الفاتحة'), 'واجب مراجعة الفاتحة')
  assert.equal(strip('واجب مراجعة الفاتحة'), 'واجب مراجعة الفاتحة')
  assert.equal(strip('Demo lesson'), 'Demo lesson')
})

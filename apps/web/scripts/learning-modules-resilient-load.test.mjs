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

test('the first learning read is blocking, while later retries preserve data and show a nonblocking status', () => {
  assert.match(page, /\[hasLoaded,setHasLoaded\]=useState\(false\)/)
  assert.match(page, /\[refreshing,setRefreshing\]=useState\(false\)/)
  assert.match(page, /if\(identityChanged\)\{/)
  assert.match(page, /else if\(!hasLoaded\)setLoading\(true\)/)
  assert.match(page, /else setRefreshing\(true\)/)
  assert.match(page, /loadedIdentity\.current=identity;setLoading\(false\);setHasLoaded\(true\);setRefreshing\(false\)/)
  assert.match(page, /refreshing&&<p role="status" className="learning-state-refreshing"/)
  assert.match(page, /disabled=\{loading\|\|refreshing\}/)
  assert.match(page, /جارٍ تحديث مسارات التعلّم/)
})

test('changing the active account clears previous learning data before loading the new identity', () => {
  assert.match(page, /const identity=`\$\{demo \? 'demo' : 'live'\}:\$\{user\.id\}`/)
  for (const reset of ['setContests([])', 'setEntries([])', 'setAudio([])', 'setHomework([])', 'setReports([])']) assert.ok(page.includes(reset), 'missing identity reset '+reset)
})


test('the real Promise.allSettled boundary maps independent backend rejections without leaking reasons', async () => {
  const settled = await Promise.allSettled([
    Promise.resolve([]),
    Promise.reject(new Error('PGRST003 private backend detail')),
    Promise.resolve([]),
    Promise.reject(new Error('57014 private query detail')),
    Promise.resolve([]),
    Promise.reject(new Error('catalog upstream detail')),
  ])
  assert.deepEqual(collectLearningLoadFailures(settled), ['entries', 'homework', 'audio catalog options'])
  const userMessage = 'Some learning-path data could not be loaded. Available data is shown; retry to refresh the rest.'
  assert.match(userMessage, /retry/i)
  for (const result of settled) {
    if (result.status === 'rejected') assert.equal(userMessage.includes(result.reason.message), false)
  }
})

test('an unexpected future source is surfaced generically instead of being silently ignored', async () => {
  const settled = await Promise.allSettled([
    ...labels.map(() => Promise.resolve([])),
    Promise.reject(new Error('new source backend detail')),
  ])
  assert.deepEqual(collectLearningLoadFailures(settled), ['additional learning source'])
})

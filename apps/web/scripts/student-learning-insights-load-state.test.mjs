import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolveStudentInsightsLoadState } from '../src/lib/learning-load-state.mjs'

const fulfilled = value => ({ status: 'fulfilled', value })
const rejected = reason => ({ status: 'rejected', reason })

test('student insights are ready only when plans, assessments and errors all load', () => {
  assert.equal(resolveStudentInsightsLoadState([fulfilled([]), fulfilled([]), fulfilled([])]), 'ready')
})

test('one or two failed critical sources are explicitly partial, not zero-progress', () => {
  assert.equal(resolveStudentInsightsLoadState([rejected(new Error('private')), fulfilled([]), fulfilled([])]), 'partial')
  assert.equal(resolveStudentInsightsLoadState([fulfilled([]), rejected(new Error('private')), rejected(new Error('private'))]), 'partial')
})

test('all failed or missing critical sources are unavailable', () => {
  assert.equal(resolveStudentInsightsLoadState([rejected(new Error('private')), rejected(new Error('private')), rejected(new Error('private'))]), 'unavailable')
  assert.equal(resolveStudentInsightsLoadState([fulfilled([]), fulfilled([])]), 'unavailable')
  assert.equal(resolveStudentInsightsLoadState([]), 'unavailable')
})

test('the panel distinguishes loading, partial, unavailable, timezone and derivation failure', async () => {
  const panel = await readFile(new URL('../src/StudentLearningInsightsPanel.tsx', import.meta.url), 'utf8')
  const loop = await readFile(new URL('../src/LearningLoopPanel.tsx', import.meta.url), 'utf8')
  assert.match(loop, /resolveStudentInsightsLoadState\(results\)/)
  assert.match(loop, /setLearningInsightsLoadState\('loading'\)/)
  assert.match(loop, /loadState=\{learningInsightsLoadState\}/)
  assert.match(loop, /onRetry=\{\(\) =>/)
  assert.match(panel, /loadState === 'loading'/)
  assert.match(panel, /loadState === 'unavailable'/)
  assert.match(panel, /loadState === 'partial'/)
  assert.match(panel, /derivationFailed/)
  assert.match(panel, /Waiting for academy time/)
  assert.match(panel, /WirdMascot variant="loading"/)
  assert.match(panel, /WirdMascot variant="error"/)
  assert.doesNotMatch(panel, /error\.message|String\(error\)/)
})


test('retry keeps the settled student insight panel visible instead of reverting to blocking loading', async () => {
  const loop = await readFile(new URL('../src/LearningLoopPanel.tsx', import.meta.url), 'utf8')
  const panel = await readFile(new URL('../src/StudentLearningInsightsPanel.tsx', import.meta.url), 'utf8')
  assert.match(loop, /if\(!learningInsightsHasLoaded\)setLearningInsightsLoadState\('loading'\)/)
  assert.match(loop, /setLearningInsightsRefreshing\(true\)/)
  assert.match(loop, /setLearningInsightsHasLoaded\(true\)/)
  assert.match(loop, /finally\{setLearningInsightsRefreshing\(false\)\}/)
  assert.match(loop, /refreshing=\{learningInsightsRefreshing\}/)
  assert.match(panel, /refreshing: boolean/)
  assert.match(panel, /refreshing && <p role="status"/)
  assert.match(panel, /loaded data stays visible until the update finishes/)
  assert.match(panel, /Retrying while keeping your previous data visible/)
})

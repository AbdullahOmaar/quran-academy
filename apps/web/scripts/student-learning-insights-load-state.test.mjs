import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolveStudentInsightsLoadState, resolveStudentInsightsSourceAvailability, resolveStudentInsightsSectionAvailability, resolveStudentInsightsRetrySnapshot } from '../src/lib/learning-load-state.mjs'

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

test('first-load failures stay unavailable while retries retain previously successful sources as partial', () => {
  const failed = [rejected(new Error('private')), rejected(new Error('private')), rejected(new Error('private'))]
  assert.deepEqual(resolveStudentInsightsRetrySnapshot(failed), {
    loadState: 'unavailable',
    sourceAvailability: { plans: false, assessments: false, errors: false },
  })
  assert.deepEqual(resolveStudentInsightsRetrySnapshot(failed, { plans: true, assessments: true, errors: true }), {
    loadState: 'partial',
    sourceAvailability: { plans: true, assessments: true, errors: true },
  })
  assert.deepEqual(resolveStudentInsightsRetrySnapshot([fulfilled([]), rejected(new Error('private')), fulfilled([])], { plans: true, assessments: true, errors: true }), {
    loadState: 'partial',
    sourceAvailability: { plans: true, assessments: true, errors: true },
  })
  assert.deepEqual(resolveStudentInsightsRetrySnapshot([fulfilled([]), rejected(new Error('private')), fulfilled([])]), {
    loadState: 'partial',
    sourceAvailability: { plans: true, assessments: false, errors: true },
  })
  assert.deepEqual(resolveStudentInsightsRetrySnapshot([fulfilled([]), fulfilled([]), fulfilled([])], { plans: true, assessments: true, errors: true }), {
    loadState: 'ready',
    sourceAvailability: { plans: true, assessments: true, errors: true },
  })
})

test('the panel distinguishes loading, partial, unavailable, timezone and derivation failure', async () => {
  const panel = await readFile(new URL('../src/StudentLearningInsightsPanel.tsx', import.meta.url), 'utf8')
  const loop = await readFile(new URL('../src/LearningLoopPanel.tsx', import.meta.url), 'utf8')
  assert.match(loop, /resolveStudentInsightsRetrySnapshot\(\s*results,/)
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
  assert.match(loop, /if\(identityChanged\|\|!learningInsightsHasLoaded\)setLearningInsightsLoadState\('loading'\)/)
  assert.match(loop, /setLearningInsightsRefreshing\(true\)/)
  assert.match(loop, /setLearningInsightsHasLoaded\(true\)/)
  assert.match(loop, /finally\{setLearningInsightsRefreshing\(false\)\}/)
  assert.match(loop, /refreshing=\{learningInsightsRefreshing\}/)
  assert.match(panel, /refreshing: boolean/)
  assert.match(panel, /refreshing && <p role="status"/)
  assert.match(panel, /loaded data stays visible until the update finishes/)
  assert.match(panel, /Retrying while keeping your previous data visible/)
})


test('source availability is tracked independently and missing results fail closed', () => {
  assert.deepEqual(
    resolveStudentInsightsSourceAvailability([fulfilled([]), rejected(new Error('private')), fulfilled([])]),
    { plans: true, assessments: false, errors: true },
  )
  assert.deepEqual(
    resolveStudentInsightsSourceAvailability([rejected(new Error('private')), fulfilled([]), rejected(new Error('private'))]),
    { plans: false, assessments: true, errors: false },
  )
  assert.deepEqual(
    resolveStudentInsightsSourceAvailability([fulfilled([])]),
    { plans: true, assessments: false, errors: false },
  )
})

test('each insight section is guarded by the sources it actually depends on', async () => {
  const panel = await readFile(new URL('../src/StudentLearningInsightsPanel.tsx', import.meta.url), 'utf8')
  const loop = await readFile(new URL('../src/LearningLoopPanel.tsx', import.meta.url), 'utf8')
  assert.match(panel, /resolveStudentInsightsSectionAvailability\(sourceAvailability, daysLoadState\)/)
  assert.match(panel, /const juzAvailable = sectionAvailability\.juz/)
  assert.match(panel, /const focusAvailable = sectionAvailability\.focus/)
  assert.match(panel, /const monthlyAvailable = sectionAvailability\.monthly/)
  assert.match(panel, /لن نعرضها كإنجاز صفري/)
  assert.match(panel, /not shown as zero/)
  assert.match(panel, /unverified coverage is hidden/)
  assert.match(loop, /loadedPlanDaysFor=useRef\(''\)/)
  assert.match(loop, /if\(active\)\{setDays\(rows\);loadedPlanDaysFor\.current=selectionKey;setPlanDaysLoadState\('ready'\)\}/)
  assert.match(loop, /if\(active\)\{setPlanDaysLoadState\('unavailable'\)/)
  assert.match(loop, /sourceAvailability=\{learningInsightsSources\}/)
  assert.match(loop, /identityChanged\?\{plans:false,assessments:false,errors:false\}:learningInsightsSources/)
  assert.match(loop, /daysLoadState=\{planDaysLoadState\}/)
  assert.match(loop, /if\(!retrySnapshot\.sourceAvailability\.plans\)\{setPlans\(\[\]\);setSelectedPlan\(''\)\}/)
})


test('each insight section stays available when its own source succeeds, independent of unrelated failures', () => {
  for (const plans of [false, true]) {
    for (const assessments of [false, true]) {
      for (const errors of [false, true]) {
        for (const daysLoadState of ['loading', 'ready', 'unavailable']) {
          const actual = resolveStudentInsightsSectionAvailability({ plans, assessments, errors }, daysLoadState)
          const daily = plans && daysLoadState === 'ready'
          assert.deepEqual(actual, {
            daily,
            juz: assessments,
            focus: assessments && errors,
            monthly: daily && assessments,
          }, JSON.stringify({ plans, assessments, errors, daysLoadState }))
        }
      }
    }
  }
})

test('assessment-backed juz coverage remains available when plans fail, without fabricating daily or monthly progress', () => {
  assert.deepEqual(
    resolveStudentInsightsSectionAvailability({ plans: false, assessments: true, errors: true }, 'unavailable'),
    { daily: false, juz: true, focus: true, monthly: false },
  )
})

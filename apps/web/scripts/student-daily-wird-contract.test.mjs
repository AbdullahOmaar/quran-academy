import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import {
  addReviewDay, getReviewStreak, hasReviewedAssessmentToday, normalizeReviewDays, reviewStorageKey,
  selectLatestAssignedHomework,
} from '../src/lib/student-daily-wird.js'

test('uses only the newest real assessment homework and never falls back to an older task', () => {
  const rows = [
    { id: 'old', date: '2026-12-20', homework: 'راجع سورة الملك' },
    { id: 'new', date: '2026-12-25', homework: 'ثبّت آخر خمس آيات' },
  ]
  assert.equal(selectLatestAssignedHomework(rows).assessmentId, 'new')
  assert.equal(selectLatestAssignedHomework([rows[0], { id: 'new', date: '2026-12-25', homework: '' }]), null)
})

test('unapproved demo assessments are never shown as a student assignment', () => {
  assert.equal(selectLatestAssignedHomework([
    { id: 'real', date: '2026-12-20', homework: 'راجع الجزء' },
    { id: 'demo', date: '2026-12-26', note: 'DEMO فقط غير معتمد', homework: 'تدريب تجريبي' },
  ]).assessmentId, 'real')
})

test('opening the app earns no review credit; only explicit review days advance the streak', () => {
  const initial = ['2026-12-23', '2026-12-24']
  assert.equal(getReviewStreak(initial, '2026-12-25'), 2)
  const marked = addReviewDay(initial.map(day => ({ day, assessmentId: 'a1' })), '2026-12-25', 'a1')
  assert.equal(getReviewStreak(marked, '2026-12-25'), 3)
  assert.equal(hasReviewedAssessmentToday(marked, '2026-12-25', 'a1'), true)
  assert.equal(hasReviewedAssessmentToday(marked, '2026-12-25', 'a2'), false)
  assert.deepEqual(addReviewDay(marked, '2026-12-25', 'a1'), marked)
})

test('streak tolerates a not-yet-reviewed today but resets after a missed academy-local day', () => {
  assert.equal(getReviewStreak(['2026-12-23', '2026-12-24'], '2026-12-25'), 2)
  assert.equal(getReviewStreak(['2026-12-22', '2026-12-24'], '2026-12-25'), 1)
  assert.equal(getReviewStreak([], 'invalid'), 0)
})

test('review history is normalized and scoped by student identity', () => {
  assert.deepEqual(normalizeReviewDays(['2026-12-25', 'bad', '2026-12-25', '2026-12-24']).map(row => row.day), ['2026-12-24', '2026-12-25'])
  assert.notEqual(reviewStorageKey('student-a'), reviewStorageKey('student-b'))
})

test('home card is wired to student assessments and local-only explicit acknowledgement', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
  const card = await readFile(new URL('../src/W.tsx', import.meta.url), 'utf8')
  assert.match(app, /<W key=\{user\.id\} entries=\{myWirdEntries\} assessments=\{myAssessments\} studentId=\{user\.id\}/)
  assert.match(card, /selectLatestAssignedHomework/)
  assert.match(card, /localStorage\.setItem/)
  assert.match(card, /onClick=\{markReviewed\}/)
  assert.match(card, /academyDateKey\(new Date\(\),/)
  assert.doesNotMatch(card, /fetch\(|createClient|\.from\(/)
})

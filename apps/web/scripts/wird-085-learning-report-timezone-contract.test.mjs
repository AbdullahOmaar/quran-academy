import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const schema = read('../../../supabase/schema.sql')
const sync = read('../src/lib/sync-learning.ts')
const timezone = read('../src/lib/timezone.ts')
const page = read('../src/LearningModulesPage.tsx')
const panel = read('../src/LearningLoopPanel.tsx')

const sessionsTable = schema.slice(schema.indexOf('create table quran_academy.sessions ('), schema.indexOf('create table quran_academy.homework_assignments ('))
const recordsTable = schema.slice(schema.indexOf('create table quran_academy.learning_records ('), schema.indexOf('create table quran_academy.recitation_assessments ('))

test('periodic report selects the canonical session and learning-record status columns', () => {
  assert.match(sessionsTable, /status quran_academy\.session_status/)
  assert.doesNotMatch(sessionsTable, /approval_status/)
  assert.match(recordsTable, /approval_status quran_academy\.approval_status/)
  assert.doesNotMatch(recordsTable, /\n\s*status\s/)
  assert.match(sync, /from\('sessions'\)\.select\('id,status'\)/)
  assert.match(sync, /from\('learning_records'\)\.select\('id,approval_status'\)/)
  assert.doesNotMatch(sync, /from\('sessions'\)\.select\('id,approval_status'\)/)
  assert.doesNotMatch(sync, /from\('learning_records'\)\.select\('id,status'\)/)
  assert.match(sync, /r\.status==='completed'/)
  assert.match(sync, /r\.approval_status==='approved'/)
})

test('report query bounds are inclusive-start/exclusive-end in the academy timezone', () => {
  assert.match(sync, /from\('academies'\)\.select\('timezone'\)/)
  assert.match(sync, /academyLocalDateRangeToUtc\(periodStart,periodEnd,academy\.timezone\)/)
  for (const field of ['starts_at', 'created_at', 'submitted_at']) {
    assert.match(sync, new RegExp('\\.gte\\(\\'' + field + '\\',startInclusiveUtc\\)'))
    assert.match(sync, new RegExp('\\.lt\\(\\'' + field + '\\',endExclusiveUtc\\)'))
  }
  assert.match(sync, /new Date\(r\.due_at\)<new Date\(endExclusiveUtc\)/)
  assert.match(timezone, /export function academyLocalDateRangeToUtc/)
  assert.match(timezone, /addAcademyCalendarDays\(endDate,1\)/)
  assert.match(timezone, /academyLocalDayStartUtc/)
  assert.match(timezone, /minute<360/)
})

test('learning report and plan date defaults follow the academy calendar, not the browser timezone', () => {
  assert.match(page, /academyDateKey\(new Date\(\),effectiveTimezone\)/)
  assert.match(page, /addAcademyCalendarDays\(today,-7\)/)
  assert.match(page, /academyTimezone=\{effectiveTimezone\|\|undefined\}/)
  assert.match(page, /timeZone:'UTC'/, 'date-only report labels must not shift with the viewer timezone')
  assert.doesNotMatch(page, /Date\.now\(\)-7\*86400000/)
  assert.match(panel, /academyDateKey\(new Date\(\),academyTimezone\)/)
  assert.match(panel, /startDateTouched/)
  assert.match(panel, /addAcademyCalendarDays\(day\.planDate,1\)/)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const schema = read('../../../supabase/schema.sql')
const sync = read('../src/lib/sync-learning.ts')
const timezone = read('../src/lib/timezone.ts')
const page = read('../src/LearningModulesPage.tsx')
const panel = read('../src/LearningLoopPanel.tsx')
const executableTimezoneSource = timezone.replace("import { readLanguage } from '../i18n'", "const readLanguage = () => 'en'")
const compiledTimezone = ts.transpile(executableTimezoneSource, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext })
const timezoneRuntime = await import('data:text/javascript;base64,' + Buffer.from(compiledTimezone).toString('base64'))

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
  assert.match(page, /timeZone='UTC'/, 'date-only report labels default to UTC-stable calendar parsing')
  assert.match(page, /dateOnly\(r\.generatedAt,effectiveTimezone\|\|'UTC'\)/)
  assert.doesNotMatch(page, /Date\.now\(\)-7\*86400000/)
  assert.match(panel, /academyDateKey\(new Date\(\),academyTimezone\)/)
  assert.match(panel, /startDateTouched/)
  assert.match(panel, /addAcademyCalendarDays\(day\.planDate,1\)/)
})

test('academy date helpers handle local-midnight rollover and DST day lengths', () => {
  assert.equal(timezoneRuntime.academyDateKey(new Date('2026-12-17T22:30:00.000Z'), 'Africa/Cairo'), '2026-12-18')
  assert.equal(timezoneRuntime.addAcademyCalendarDays('2026-12-31', 1), '2027-01-01')
  const spring = timezoneRuntime.academyLocalDateRangeToUtc('2026-03-08', '2026-03-08', 'America/New_York')
  const autumn = timezoneRuntime.academyLocalDateRangeToUtc('2026-11-01', '2026-11-01', 'America/New_York')
  assert.equal((Date.parse(spring.endExclusiveUtc) - Date.parse(spring.startInclusiveUtc)) / 3600000, 23)
  assert.equal((Date.parse(autumn.endExclusiveUtc) - Date.parse(autumn.startInclusiveUtc)) / 3600000, 25)
  const skippedMidnight = timezoneRuntime.academyLocalDateRangeToUtc('2018-11-04', '2018-11-04', 'America/Sao_Paulo')
  assert.equal((Date.parse(skippedMidnight.endExclusiveUtc) - Date.parse(skippedMidnight.startInclusiveUtc)) / 3600000, 23)
  assert.throws(() => timezoneRuntime.academyLocalDateRangeToUtc('2026-12-18', '2026-12-17', 'Africa/Cairo'))
})

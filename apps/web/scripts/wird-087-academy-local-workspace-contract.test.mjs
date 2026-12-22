import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const timezoneSource = read('../src/lib/timezone.ts')
const app = read('../src/App.tsx') + '\n' + read('../src/components/NotificationPopover.tsx')
const operations = read('../src/AdminOperationsCenter.tsx')
const sessions = read('../src/lib/session-utils.ts')
const sync = read('../src/lib/sync.tsx')

const runtimeFor = async language => {
  const executable = timezoneSource.replace("import { readLanguage } from '../i18n'", `const readLanguage = () => '${language}'`)
  const compiled = ts.transpile(executable, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext })
  return import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'))
}
const en = await runtimeFor('en')
const ar = await runtimeFor('ar')

test('workspace date labels use academy calendar dates across a browser midnight boundary', () => {
  const instant = '2026-12-17T22:30:00.000Z'
  const cairo = en.academyDateLabel(instant, 'Africa/Cairo', 'en')
  const losAngeles = en.academyDateLabel(instant, 'America/Los_Angeles', 'en')
  assert.match(cairo, /Dec 18, 2026/)
  assert.match(losAngeles, /Dec 17, 2026/)
  assert.notEqual(cairo, losAngeles)
})

test('missing or invalid academy timezone and malformed instants produce localized safe labels', () => {
  const instant = '2026-12-17T22:30:00.000Z'
  assert.equal(en.academyDateLabel(instant, undefined, 'en'), 'Timezone not configured.')
  assert.equal(en.academyDateLabel(instant, 'Not/A_Timezone', 'en'), 'Timezone unavailable.')
  assert.equal(en.academyDateLabel('not-a-date', 'Africa/Cairo', 'en'), 'Date unavailable.')
  assert.equal(ar.academyDateLabel(instant, undefined, 'ar'), 'التوقيت غير مهيأ.')
  assert.equal(ar.academyDateLabel(instant, 'Not/A_Timezone', 'ar'), 'التوقيت غير متاح.')
})

test('the configured Egypt academy has a safe Cairo fallback when its timezone row is empty', () => {
  assert.ok(timezoneSource.includes("DEFAULT_ACADEMY_TIMEZONE='Africa/Cairo'"))
  assert.ok(sync.includes("academyTimezone=String(academy.data?.timezone||'').trim()||DEFAULT_ACADEMY_TIMEZONE"))
  assert.ok(!sync.includes("if(!academyTimezone)throw"))
})

test('the authenticated shell omits dates while notifications, profile posts, and admin attendance remain academy-local', () => {
  assert.doesNotMatch(app, /academyDateLabel\(new Date\(\)\.toISOString\(\),academyTimezone,language/)
  assert.doesNotMatch(app, /className="top-date"|className="topbar-greeting"/)
  assert.match(app, /formatDate=\{value=>academyDateTimeLabel\(value,academyTimezone,language\)\}/)
  assert.match(app, /p\.formatDate\(n\.createdAt\)/)
  assert.match(app, /academyDateLabel\(post\.createdAt,academyTimezone,language\)/)
  assert.match(app, /academyDateTimeLabel\(record\.markedAt,academyTimezone\|\|sessions\.find/)
  assert.equal((app.match(/academyTimezone=\{academyTimezone\|\|sessions\.find\(session=>session\.academyTimezone\)\?\.academyTimezone\} workspaceState=/g)||[]).length, 3)
  assert.match(app, /teacherToday=\(\(\)=>\{try\{return teacherTimezone\?academyDateKey\(new Date\(\),teacherTimezone\):''\}catch\{return ''\}\}\)\(\)/)
})

test('admin today never falls back to the viewer timezone and date-only sessions remain stable', () => {
  assert.match(operations, /function dateKey\(timezone\?:string\)\{if\(!timezone\)return '';try\{return academyDateKey\(new Date\(\),timezone\)\}catch\{return ''\}\}/)
  assert.doesNotMatch(operations, /resolvedOptions\(\)\.timeZone/)
  assert.match(operations, /active==='today'&&!today/)
  assert.match(sessions, /date\+'T12:00:00Z'/)
  assert.match(sessions, /timeZone:'UTC'/)
  assert.match(sessions, /export function academyTodayKey\(timezone\?:string\)\{\s*if\(!timezone\)return '';[\s\S]*catch\{return ''\}\n\}/)
  assert.doesNotMatch(sessions, /academyTodayKey\(timezone\?:string\)\{[\s\S]*?dateKey\(new Date\(\)\)/)
})

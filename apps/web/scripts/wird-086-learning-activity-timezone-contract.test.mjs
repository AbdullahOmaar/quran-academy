import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const timezone = read('../src/lib/timezone.ts')
const panel = read('../src/LearningLoopPanel.tsx')
const runtimeFor = async language => {
  const executable = timezone.replace("import { readLanguage } from '../i18n'", `const readLanguage = () => '${language}'`)
  const compiled = ts.transpile(executable, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext })
  return import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'))
}
const runtime = await runtimeFor('en')
const arabicRuntime = await runtimeFor('ar')

test('learning activity instants render in the academy timezone rather than the browser timezone', () => {
  const instant = '2026-12-17T22:30:00.000Z'
  const cairo = runtime.academyDateTimeLabel(instant, 'Africa/Cairo', 'en')
  const losAngeles = runtime.academyDateTimeLabel(instant, 'America/Los_Angeles', 'en')
  assert.match(cairo, /Dec 18, 2026/)
  assert.match(cairo, /12:30 AM/)
  assert.match(losAngeles, /Dec 17, 2026/)
  assert.match(losAngeles, /2:30 PM/)
  assert.notEqual(cairo, losAngeles)
})

test('missing timezone, invalid timezone, and malformed timestamp use safe localized labels', () => {
  assert.equal(runtime.academyDateTimeLabel('2026-12-17T22:30:00.000Z', undefined, 'en'), 'Timezone not configured.')
  assert.equal(runtime.academyDateTimeLabel('2026-12-17T22:30:00.000Z', 'Not/A_Timezone', 'en'), 'Timezone unavailable.')
  assert.equal(runtime.academyDateTimeLabel('not-a-date', 'Africa/Cairo', 'en'), 'Date unavailable.')
  assert.equal(arabicRuntime.academyDateTimeLabel('2026-12-17T22:30:00.000Z', undefined, 'ar'), 'التوقيت غير مهيأ.')
})

test('assessment, recitation-error, and learning-session timestamps all use the academy formatter', () => {
  assert.match(timezone, /export function academyDateTimeLabel/)
  assert.match(panel, /academyDateTimeLabel\(a\.createdAt,academyTimezone\)/)
  assert.match(panel, /academyDateTimeLabel\(item\.createdAt,academyTimezone\)/)
  assert.match(panel, /academyDateTimeLabel\(item\.startsAt,academyTimezone\)/)
  assert.doesNotMatch(panel, /toLocaleDateString\(\)|toLocaleString\(\)/)
})

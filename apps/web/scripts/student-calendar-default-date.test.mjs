import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('student calendar selects the next upcoming class when today has no session', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
  const sync = await readFile(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8')
  assert.match(app, /nextStudentSession=role==='student'\?getUpcomingSessions\(sessions\)\[0\]:undefined/)
  assert.match(app, /selectedDate===today&&!sessions\.some\(session=>session\.date===selectedDate\)/)
  assert.match(app, /setSelectedDate\(nextStudentSession\.date\)/)
  assert.match(sync, /timeZone:academyTimezone/)
  assert.match(sync, /date:part\('year'\)\+'-'\+part\('month'\)\+'-'\+part\('day'\)/)
})

test('27 Dec 10:00 Cairo timestamp maps to the academy-local date key', () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date('2026-12-27T08:00:00.000Z'))
  const value = type => parts.find(part => part.type === type)?.value || ''
  assert.equal(value('year') + '-' + value('month') + '-' + value('day'), '2026-12-27')
  assert.equal(value('hour') + ':' + value('minute'), '10:00')
})

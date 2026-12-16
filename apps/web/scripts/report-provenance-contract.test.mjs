import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const sync = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const migration = readFileSync(new URL('../../../supabase/migrations/20261216020000_os220_221_report_provenance.sql', import.meta.url), 'utf8')

test('cloud report snapshot is admin-scoped, server-timestamped, and explicit about all-time provenance', () => {
  assert.ok(sync.includes("rpc('academy_report_snapshot',{p_academy_id:config.academyId})"))
  assert.ok(sync.includes('retrievedAt:report.retrieved_at'))
  assert.ok(sync.includes("periodLabel:report.period_label"))
  assert.ok(sync.includes("sourceMode:report.source_mode"))
  assert.ok(sync.includes("freshnessState:report.freshness_state"))
  assert.ok(migration.includes("raise exception 'Academy administrator access required for report snapshot'"))
  assert.ok(migration.includes("statement_timestamp()"))
  assert.ok(migration.includes("'All time'::text"))
  assert.ok(migration.includes("'authenticated_cloud'::text"))
  assert.ok(migration.includes("'not_available'::text"))
  assert.ok(migration.includes('security invoker'))
})

test('report metrics have explicit active, attendance, assessment, and homework definitions', () => {
  assert.ok(migration.includes('s.is_active'))
  assert.ok(migration.includes('m.is_active'))
  assert.ok(migration.includes("s.status = 'completed'"))
  assert.ok(migration.includes("a.status in ('present','late')"))
  assert.ok(migration.includes("a.status in ('present','absent','late')"))
  assert.ok(migration.includes("a.status in ('present','absent','late')"))
  assert.ok(migration.includes('quran_academy.recitation_assessments'))
  assert.ok(migration.includes('homework_assignments_with_state'))
  assert.ok(sync.includes('homeworkAwaitingReview'))
  assert.ok(sync.includes('homeworkNeedsRevision'))
  assert.ok(sync.includes('homeworkOverdue'))
})

test('cloud report errors never fall back and PDF stays gated until report acceptance and owner export approval', () => {
  assert.ok(app.includes("if(!cloud)return loading?loadingLabel:unavailableLabel"))
  const start = app.indexOf('function AdminReports')
  const nextFunction = app.slice(start + 20).search(/\nfunction [A-Z]/)
  const reports = app.slice(start, nextFunction < 0 ? app.length : start + 20 + nextFunction)
  assert.ok(reports.includes("uiText('تصدير PDF قريبًا','PDF export coming soon')"))
  assert.ok(reports.includes('feature-coming-soon'))
  assert.ok(reports.includes('Available after report accuracy and export scope are approved.'))
  assert.doesNotMatch(reports, /window\.print\(\)/)
  assert.doesNotMatch(reports, /report-print-only/)
  assert.ok(reports.includes('disabled={loading||Boolean(error)}'))
  assert.ok(app.includes("[uiText('الفترة','Period'),periodLabel]"))
  assert.ok(app.includes("[uiText('المصدر','Source'),sourceLabel]"))
  assert.ok(app.includes("[uiText('وقت الاسترجاع / الالتقاط','Retrieved / captured at'),retrievedLabel]"))
  assert.ok(app.includes("Attendance rate (present + late ÷ present + absent + late; excused excluded)"))
})

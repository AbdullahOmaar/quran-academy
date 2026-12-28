import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const component=readFileSync(new URL('../src/TeacherPostponementTriage.tsx',import.meta.url),'utf8')
const workflow=readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml',import.meta.url),'utf8')

test('teacher postponement inbox exposes accessible search, clear action and explicit no-match state',()=>{
 assert.match(component,/filterAndPrioritizePostponements\(statusFiltered,'all',query\)/)
 assert.match(component,/aria-label=\{tx\('البحث في طلبات التأجيل','Search postponement requests'\)\}/)
 assert.match(component,/onClick=\{\(\)=>setQuery\(''\)\}/)
 assert.match(component,/لا توجد طلبات تطابق البحث الحالي/)
 assert.match(component,/تظهر الطلبات المعلقة الأقدم أولًا/)
})

test('the feature branch uses the existing read-only live role matrix without enabling owner write/session modes',()=>{
 const trigger=workflow.split('\\n').find(line=>line.startsWith('    if:'));
 assert.ok(trigger?.includes("github.event.pull_request.base.ref == 'main'")&&!trigger.includes('head.ref'),'the feature PR uses the generic main-targeting read-only live QA trigger');
 assert.match(workflow,/ui_ux_only=true/)
 assert.match(workflow,/Audit every visible student, teacher and admin route at 390px and 1440px/)
})

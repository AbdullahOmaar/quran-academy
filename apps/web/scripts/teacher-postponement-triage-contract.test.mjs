import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const component=readFileSync(new URL('../src/TeacherPostponementTriage.tsx',import.meta.url),'utf8')
const declaration=readFileSync(new URL('../src/lib/teacher-postponement-triage.d.mts',import.meta.url),'utf8')
const workflow=readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml',import.meta.url),'utf8')

test('teacher postponement inbox exposes accessible search, clear action and explicit no-match state',()=>{
 assert.match(component,/filterAndPrioritizePostponements\(statusFiltered,'all',query\)/)
 assert.match(component,/aria-label=\{tx\('البحث في طلبات التأجيل','Search postponement requests'\)\}/)
 assert.match(component,/onClick=\{\(\)=>setQuery\(''\)\}/)
 assert.match(component,/لا توجد طلبات تطابق البحث الحالي/)
 assert.match(component,/تظهر الطلبات المعلقة الأقدم أولًا/)
})

test('the feature branch uses the existing read-only live role matrix without enabling owner write/session modes',()=>{
 assert.ok(workflow.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'"),'the feature branch receives live QA through the generic main-targeting PR trigger; the shared workflow contract separately rejects branch allowlists')
 assert.ok(workflow.includes('ui_ux_only=true'),'the default live QA mode remains read-only')
 assert.ok(workflow.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&workflow.includes("secrets.PRODUCTION_WRITE_OPT_IN_SECRET")&&workflow.includes('isProductionWriteAllowed'),'production writes require an explicit owner-approved branch and opt-in secret')
 assert.match(workflow,/Audit every visible student, teacher and admin route at 390px and 1440px/)
})

test('WIRD-18 teacher postponement triage remains display-only and exposes no decision or write action',()=>{
 assert.match(component,/filterAndPrioritizePostponements/)
 assert.doesNotMatch(component,/decideAcademyPostponementRequest|createAcademyPostponementRequest|\.rpc\(|\.insert\(|\.update\(|\.delete\(/)
})

const sessionUtils=readFileSync(new URL('../src/lib/session-utils.ts',import.meta.url),'utf8')
const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8')

test('App imports and ships the directly tested canonical postponement dedupe utility',()=>{
 assert.doesNotMatch(sessionUtils,/dedupePostponementRequests/)
 assert.match(app,/import dedupePostponementRequests from '\.\/lib\/postponement-dedupe\.mjs'/)
 assert.match(app,/dedupePostponementRequests\(postponements\.filter\(r=>personReferenceMatches/)
})

test('postponement date labels use the shared fail-closed formatter for both stored dates',()=>{
 assert.match(component,/formatPostponementDate/)
 assert.ok(component.includes("import { readLanguage } from './i18n'"))
 assert.match(component,/formatPostponementDate\(request\.originalDate,readLanguage\(\)\)/)
 assert.match(component,/formatPostponementDate\(request\.proposedDate,readLanguage\(\)\)/)
 assert.doesNotMatch(component,/new Date\(value\+'T12:00:00'\)/)
})
test('the pure date formatter is declared for TypeScript consumers',()=>{
 assert.match(declaration,/formatPostponementDate\(\s*value: unknown,\s*language\?: 'ar' \| 'en'/)
})

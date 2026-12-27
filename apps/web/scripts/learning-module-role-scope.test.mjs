import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../src/LearningModulesPage.tsx', import.meta.url), 'utf8')
const scope = readFileSync(new URL('../src/lib/learning-scope.mjs', import.meta.url), 'utf8')
const sync = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../src/lib/sync-learning.ts', import.meta.url), 'utf8')
const learningMigration = readFileSync(new URL('../../../supabase/migrations/20261214050000_loop1304_learning_modules.sql', import.meta.url), 'utf8')
const contestLifecycleMigration = readFileSync(new URL('../../../supabase/migrations/20261216030000_os224_contest_lifecycle.sql', import.meta.url), 'utf8')

test('Learning contest entries are role-scoped and review actions are staff-only', () => {
  assert.match(page, /filterLearningRowsByRole\(entries,user,assignedStudentIds\)/)
  assert.match(scope, /if \(user\.role === 'admin'\)/)
  assert.match(scope, /if \(user\.role === 'teacher'\)/)
  assert.match(scope, /return rows\.filter\(row => row\.studentId === user\.id\)/)
  assert.match(page, /visibleEntries\.map\(entry=>\{/)
  assert.match(page, /reviewAllowed=\(user\.role==='admin'\|\|user\.role==='teacher'\)&&contest\?\.status==='published'/)
  assert.match(page, /className="contest-entry-row"/)
  assert.match(page, /reviewAllowed&&<details className="form-disclosure" data-os223-presentation="sheet"><summary>/)
  assert.match(page, /className="contest-entry-heading"/)
  assert.match(page, /className="contest-empty-state"/)
  assert.match(page, /user\.role!=='student'&&entry\.teacherNote/)
})

test('Contest internal notes are masked on the server for students', () => {
  assert.match(sync, /from\('memorization_contest_entries_safe'\)/)
  assert.doesNotMatch(sync, /from\('memorization_contest_entries'\)/)
  assert.match(contestLifecycleMigration, /revoke select, insert, update, delete on quran_academy\.memorization_contest_entries from public, anon, authenticated/)
  assert.match(contestLifecycleMigration, /create or replace view quran_academy\.memorization_contest_entries_safe/)
  assert.match(contestLifecycleMigration, /private\.is_academy_admin\(e\.academy_id\)[\s\S]*private\.is_teacher_assigned\(e\.academy_id, e\.student_id\)[\s\S]*then e\.teacher_note[\s\S]*else null/)
})

test('Learning reports are scoped per role and teachers can select only assigned students', () => {
  assert.match(page, /filterLearningRowsByRole\(reports,user,assignedStudentIds\)/)
  assert.match(page, /isLearningReportTargetAllowed\(reportStudent,user\.role,assignedStudentIds\)/)
  assert.match(page, /assignableLearningStudents\(studentPeople,user\.role,assignedStudentIds\)/)
  assert.match(page, /setReportStudent\(''\)/)
  const reportSection = page.slice(page.indexOf("<Card title={ar('التقارير الدورية'"))
  assert.match(reportSection, /assignableStudentPeople\.map\(p=>/)
  assert.doesNotMatch(reportSection, /studentPeople\.map\(p=>/)
})

test('Contest lifecycle starts as a draft unless the admin deliberately selects publish', () => {
  assert.match(page, /useState<'draft'|'published'>\('draft'\)/)
  assert.match(page, /status:newContestStatus/)
  assert.match(page, /value=\{newContestStatus\}/)
  assert.match(page, /value='draft'/)
  assert.match(page, /value='published'/)
  assert.match(page, /contestStatusLabel\(c\.status\)/)
  assert.doesNotMatch(page, /Create & publish contest/)
})

test('Contest and homework reviews use closed-by-default sheets instead of browser prompts', () => {
  assert.match(page, /visibleEntries\.map\(entry=>\{/)
  assert.match(page, /reviewAllowed=\(user\.role==='admin'\|\|user\.role==='teacher'\)&&contest\?\.status==='published'/)
  assert.match(page, /className="contest-entry-row"/)
  assert.match(page, /reviewAllowed&&<details className="form-disclosure" data-os223-presentation="sheet"><summary>/)
  assert.match(page, /name="score" min="0" max="100"/)
  assert.ok(page.includes('reviewSheetId===item.id&&createPortal'))
  assert.ok(page.includes('data-os223-presentation="sheet"'))
  assert.ok(page.includes("ar('مراجعة التسليم','Review submission')"))
  assert.match(page, /homeworkStatusLabel\(item\.status\)/)
  assert.doesNotMatch(page, /window\.prompt/)
})

test('Draft contests remain hidden from students at the database policy boundary', () => {
  assert.match(learningMigration, /contest_member_read[\s\S]*status='published' or private\.is_academy_admin\(academy_id\)/)
  assert.match(learningMigration, /contest_admin_write[\s\S]*private\.is_academy_admin\(academy_id\)/)
})


test('OS-224 review RPC allows only academy admins or assigned teachers after contest close', () => {
  assert.ok(contestLifecycleMigration.includes("create or replace function quran_academy.review_memorization_contest_entry"))
  assert.ok(contestLifecycleMigration.includes("if not private.is_academy_admin(v_entry.academy_id) and not exists ("))
  assert.ok(contestLifecycleMigration.includes("and private.is_teacher_assigned(v_entry.academy_id,v_entry.student_id)"))
  assert.ok(contestLifecycleMigration.includes("v_contest.ends_at > statement_timestamp()"))
  assert.ok(contestLifecycleMigration.includes("v_entry.reviewed_at is not null"))
  assert.ok(contestLifecycleMigration.includes("revoke select, insert, update, delete on quran_academy.memorization_contest_entries from public, anon, authenticated"))
  assert.ok(contestLifecycleMigration.includes("grant execute on function quran_academy.review_memorization_contest_entry(uuid,numeric,text) to authenticated"))
  assert.match(page, /if\(\(user\.role!=='teacher'&&user\.role!=='admin'\)/)
})


test('Every Learning Modules disclosure uses the existing OS-223 sheet or page presentation', () => {
  const disclosures = [...page.matchAll(/<details[^>]*className="form-disclosure"[^>]*>/g)].map(([tag]) => tag)
  assert.ok(disclosures.length >= 10, 'all Learning Modules form and action disclosures remain present')
  assert.ok(disclosures.every(tag => /data-os223-presentation="(?:sheet|page)"/.test(tag)), 'no Learning Modules disclosure may fall back to an inline form')
  assert.match(page, /<details className="form-disclosure" data-os223-presentation="page"><summary>\{ar\('إضافة تلاوة','Add recitation'\)\}/, 'the crowded nine-control audio editor uses the full-page presentation')
  assert.match(page, /<details className="form-disclosure" data-os223-presentation="sheet"><summary>\{ar\('إنشاء مسابقة','Create contest'\)\}/, 'contest creation uses the standard Bottom Sheet')
  assert.match(page, /<details className="form-disclosure" data-os223-presentation="sheet"><summary>\{ar\('إنشاء تقرير دوري','Generate periodic report'\)\}/, 'report creation uses the standard Bottom Sheet')
  assert.match(page, /Complete contest'\)\}<\/summary><div className="panel"><p>/, 'contest completion confirmation reuses the standard scrollable sheet panel')
})

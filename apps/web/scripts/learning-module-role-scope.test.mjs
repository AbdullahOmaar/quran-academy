import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../src/LearningModulesPage.tsx', import.meta.url), 'utf8')

test('Learning contest entries are role-scoped and review actions are staff-only', () => {
  assert.match(page, /const visibleEntries=useMemo\(\(\)=>entries\.filter\(entry=>user\.role==='admin'\|\|\(user\.role==='teacher'\?assignedStudentIds\.includes\(entry\.studentId\):entry\.studentId===user\.id\)\)/)
  assert.match(page, /visibleEntries\.map\(entry=><div className="contest-entry-row"/)
  assert.match(page, /\{canManage&&<button style=\{secondaryStyle\} onClick=\{\(\)=>void reviewEntry\(entry\)\}>/)
  assert.match(page, /className="contest-entry-heading"/)
})

test('Learning reports are scoped per role and teachers can select only assigned students', () => {
  assert.match(page, /const myReports=useMemo\(\(\)=>reports\.filter\(r=>user\.role==='admin'\|\|\(user\.role==='teacher'\?assignedStudentIds\.includes\(r\.studentId\):r\.studentId===user\.id\)\)/)
  const reportSection = page.slice(page.indexOf("<Card title={ar('التقارير الدورية'"))
  assert.match(reportSection, /assignableStudentPeople\.map\(p=>/)
  assert.doesNotMatch(reportSection, /studentPeople\.map\(p=>/)
})

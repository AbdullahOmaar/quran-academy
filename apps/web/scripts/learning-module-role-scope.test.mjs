import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../src/LearningModulesPage.tsx', import.meta.url), 'utf8')

test('Learning contest reviews are limited to the teacher assigned students', () => {
  assert.match(page, /const visibleEntries=useMemo\(\(\)=>entries\.filter\(entry=>user\.role==='admin'\|\|\(user\.role==='teacher'\?assignedStudentIds\.includes\(entry\.studentId\):entry\.studentId===user\.id\)\)/)
  assert.match(page, /canManage&&visibleEntries\.map\(entry=>/)
})

test('Learning reports are scoped per role and teachers can select only assigned students', () => {
  assert.match(page, /const myReports=useMemo\(\(\)=>reports\.filter\(r=>user\.role==='admin'\|\|\(user\.role==='teacher'\?assignedStudentIds\.includes\(r\.studentId\):r\.studentId===user\.id\)\)/)
  const reportSection = page.slice(page.indexOf("<Card title={ar('التقارير الدورية'"))
  assert.match(reportSection, /assignableStudentPeople\.map\(p=>/)
  assert.doesNotMatch(reportSection, /studentPeople\.map\(p=>/)
})

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  filterLearningRowsByRole,
  assignableLearningStudents,
  canManageLearningReports,
  isLearningReportTargetAllowed,
} from '../src/lib/learning-scope.mjs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const page = read('../src/LearningModulesPage.tsx');
const sync = read('../src/lib/sync-learning.ts');
const learningMigration = read('../../../supabase/migrations/20261214050000_loop1304_learning_modules.sql');
const contestMigration = read('../../../supabase/migrations/20261216030000_os224_contest_lifecycle.sql');

const entries = [
  { id: 'e-a1', studentId: 'student-a', contestId: 'contest-1', score: 95 },
  { id: 'e-a2', studentId: 'student-a', contestId: 'contest-2', score: 88 },
  { id: 'e-b1', studentId: 'student-b', contestId: 'contest-1', score: 72 },
  { id: 'e-c1', studentId: 'student-c', contestId: 'contest-1', score: 61 },
];
const reports = [
  { id: 'r-a', studentId: 'student-a' },
  { id: 'r-b', studentId: 'student-b' },
  { id: 'r-c', studentId: 'student-c' },
];

test('WIRD-114 admin sees all rows supplied by the current academy-scoped query', () => {
  assert.deepEqual(filterLearningRowsByRole(entries, { id: 'admin-a', role: 'admin' }), entries);
  assert.deepEqual(filterLearningRowsByRole(reports, { id: 'admin-a', role: 'admin' }), reports);
});

test('WIRD-114 teacher sees only currently assigned students in contests and periodic reports', () => {
  assert.deepEqual(
    filterLearningRowsByRole(entries, { id: 'teacher-a', role: 'teacher' }, ['student-a', 'student-c']),
    [entries[0], entries[1], entries[3]],
  );
  assert.deepEqual(
    filterLearningRowsByRole(reports, { id: 'teacher-a', role: 'teacher' }, ['student-a', 'student-c']),
    [reports[0], reports[2]],
  );
});

test('WIRD-114 student sees only their own contest entries and reports; unknown students see none', () => {
  assert.deepEqual(filterLearningRowsByRole(entries, { id: 'student-b', role: 'student' }), [entries[2]]);
  assert.deepEqual(filterLearningRowsByRole(reports, { id: 'student-b', role: 'student' }), [reports[1]]);
  assert.deepEqual(filterLearningRowsByRole(entries, { id: 'unknown', role: 'student' }), []);
});

test('WIRD-114 empty teacher assignment never broadens visibility', () => {
  assert.deepEqual(filterLearningRowsByRole(entries, { id: 'teacher-a', role: 'teacher' }, []), []);
  assert.deepEqual(filterLearningRowsByRole(entries, { id: 'teacher-a', role: 'teacher' }), []);
});

test('WIRD-116 report selector includes active students only within the current role scope', () => {
  const students = [
    { id: 'student-a', name: 'A', role: 'طالب', active: true },
    { id: 'student-b', name: 'B', role: 'طالب', active: true },
    { id: 'student-c', name: 'C', role: 'طالب', active: false },
    { id: 'teacher-a', name: 'Teacher', role: 'معلم', active: true },
  ];
  assert.deepEqual(assignableLearningStudents(students, 'admin'), students.slice(0, 2));
  assert.deepEqual(assignableLearningStudents(students, 'teacher', ['student-b']), [students[1]]);
  assert.deepEqual(assignableLearningStudents(students, 'teacher', []), []);
  assert.deepEqual(assignableLearningStudents(students, 'student', ['student-a']), []);
});

test('WIRD-116 report generation is available only to staff and rejects an unassigned teacher target', () => {
  assert.equal(canManageLearningReports('admin'), true);
  assert.equal(canManageLearningReports('teacher'), true);
  assert.equal(canManageLearningReports('student'), false);
  assert.equal(isLearningReportTargetAllowed('student-a', 'admin'), true);
  assert.equal(isLearningReportTargetAllowed('student-a', 'teacher', ['student-a']), true);
  assert.equal(isLearningReportTargetAllowed('student-b', 'teacher', ['student-a']), false);
  assert.equal(isLearningReportTargetAllowed('student-a', 'student', ['student-a']), false);
  assert.equal(isLearningReportTargetAllowed('', 'admin'), false);
});

test('WIRD-114/115 page uses the same pure role selector for both private surfaces', () => {
  assert.match(page, /filterLearningRowsByRole\(entries,user,assignedStudentIds\)/);
  assert.match(page, /filterLearningRowsByRole\(reports,user,assignedStudentIds\)/);
  assert.match(page, /assignableLearningStudents\(studentPeople,user\.role,assignedStudentIds\)/);
  assert.match(page, /isLearningReportTargetAllowed\(reportStudent,user\.role,assignedStudentIds\)/);
  assert.match(page, /if\(reportStudent&&!assignableStudentPeople\.some\(p=>p\.id===reportStudent\)\)setReportStudent\(''\)/);
  assert.match(page, /assignableStudentPeople\.map\(p=>/);
  assert.doesNotMatch(page.slice(page.indexOf("<Card title={ar('التقارير الدورية'")), /studentPeople\.map\(p=>/);
});

test('WIRD-115 contest entries use the safe server view and never query the base table from the client', () => {
  assert.match(sync, /from\('memorization_contest_entries_safe'\)/);
  assert.doesNotMatch(sync, /from\('memorization_contest_entries'\)/);
  assert.match(contestMigration, /create or replace view quran_academy\.memorization_contest_entries_safe/);
  assert.match(contestMigration, /where private\.is_academy_admin\(e\.academy_id\)[\s\S]*private\.is_teacher_assigned\(e\.academy_id, e\.student_id\)[\s\S]*private\.is_student_self\(e\.academy_id, e\.student_id\)/);
  assert.match(contestMigration, /when private\.is_academy_admin\(e\.academy_id\)[\s\S]*or private\.is_teacher_assigned\(e\.academy_id, e\.student_id\)[\s\S]*then e\.teacher_note[\s\S]*else null/);
});

test('WIRD-115 contest entry policies are relationship-scoped, not academy-member-wide', () => {
  assert.match(learningMigration, /create policy contest_entry_scoped_read on quran_academy\.memorization_contest_entries for select[\s\S]*private\.is_academy_admin\(academy_id\)[\s\S]*private\.is_student_self\(academy_id,student_id\)[\s\S]*private\.is_teacher_assigned\(academy_id,student_id\)/);
  assert.match(learningMigration, /create policy contest_entry_student_insert on quran_academy\.memorization_contest_entries for insert[\s\S]*private\.is_student_self\(academy_id,student_id\)/);
  assert.match(learningMigration, /create policy contest_entry_staff_update on quran_academy\.memorization_contest_entries for update[\s\S]*private\.is_academy_admin\(academy_id\)[\s\S]*private\.is_teacher_assigned\(academy_id,student_id\)/);
  assert.doesNotMatch(learningMigration, /create policy [^;]+ on quran_academy\.memorization_contest_entries for select[^;]*private\.is_academy_member/);
});

test('WIRD-116 periodic report read and write policies are admin/self/assigned-teacher scoped', () => {
  assert.match(learningMigration, /create policy periodic_report_scoped_read on quran_academy\.periodic_student_reports for select[\s\S]*private\.is_academy_admin\(academy_id\)[\s\S]*private\.is_student_self\(academy_id,student_id\)[\s\S]*private\.is_teacher_assigned\(academy_id,student_id\)/);
  assert.match(learningMigration, /create policy periodic_report_staff_write on quran_academy\.periodic_student_reports for all[\s\S]*private\.is_academy_admin\(academy_id\)[\s\S]*private\.is_teacher_assigned\(academy_id,student_id\)/);
  assert.doesNotMatch(learningMigration, /create policy [^;]+ on quran_academy\.periodic_student_reports for select[^;]*private\.is_academy_member/);
  assert.match(sync, /from\('periodic_student_reports'\)\.select/);
  assert.match(sync, /\.upsert\(payload,\{onConflict:'academy_id,student_id,period_start,period_end'\}\)/);
});

test('WIRD-117 preserves existing closed form surfaces and safe localized empty states', () => {
  assert.match(page, /className="form-disclosure"/);
  assert.doesNotMatch(page, /window\.prompt/);
  assert.match(page, /لا توجد مسابقات متاحة في نطاقك حاليًا/);
  assert.match(page, /لا توجد تقارير بعد/);
  assert.match(page, /تعذّر تحميل مسارات التعلّم حاليًا/);
});

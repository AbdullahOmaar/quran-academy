import test from 'node:test'
import assert from 'node:assert/strict'
import {
  homeworkLifecycleState,
  latestStudentVisibleFeedback,
  selectStudentLessonHomework,
  sortTeacherHomework,
  summarizeTeacherHomework,
} from '../src/lib/homework-inbox.mjs'

const assignment = (id, studentId, teacherId, status, dueAt, submission = undefined) => ({
  id, studentId, teacherId, status, dueAt, submission,
})

test('student selection is scoped, prioritizes revision then overdue then assigned then submitted', () => {
  const rows = [
    assignment('other-student', 'student-b', 'teacher-a', 'needs_revision', '2026-12-20'),
    assignment('submitted', 'student-a', 'teacher-a', 'submitted', '2026-12-28'),
    assignment('assigned', 'student-a', 'teacher-a', 'assigned', '2026-12-30'),
    assignment('overdue', 'student-a', 'teacher-a', 'overdue', '2026-12-10'),
    assignment('revision', 'student-a', 'teacher-a', 'needs_revision', '2026-12-31'),
  ]
  assert.equal(selectStudentLessonHomework(rows, 'student-a')?.id, 'revision')
})

test('student falls back to the most recently reviewed assignment and exposes only its latest review feedback', () => {
  const older = assignment('older', 'student-a', 'teacher-a', 'reviewed', '2026-12-10', {
    status: 'reviewed', submittedAt: '2026-12-11T10:00:00Z', feedback: 'Older feedback',
    reviews: [{ id: 'r1', decision: 'reviewed', feedback: 'Older feedback', createdAt: '2026-12-12T10:00:00Z' }],
  })
  const newer = assignment('newer', 'student-a', 'teacher-a', 'reviewed', '2026-12-20', {
    status: 'reviewed', submittedAt: '2026-12-21T10:00:00Z', feedback: 'Latest feedback',
    reviews: [{ id: 'r2', decision: 'reviewed', feedback: 'Latest feedback', createdAt: '2026-12-22T10:00:00Z' }],
  })
  const selected = selectStudentLessonHomework([older, newer], 'student-a')
  assert.equal(selected?.id, 'newer')
  assert.equal(latestStudentVisibleFeedback(selected), 'Latest feedback')
})

test('closed and cancelled work is excluded and feedback falls back only to student-visible submission feedback', () => {
  const rows = [
    assignment('cancelled', 'student-a', 'teacher-a', 'cancelled', '2026-12-10'),
    assignment('completed', 'student-a', 'teacher-a', 'completed', '2026-12-11'),
    assignment('reviewed', 'student-a', 'teacher-a', 'reviewed', '2026-12-12', {
      status: 'reviewed', feedback: 'Student-visible feedback', reviews: [],
    }),
  ]
  const selected = selectStudentLessonHomework(rows, 'student-a')
  assert.equal(selected?.id, 'reviewed')
  assert.equal(latestStudentVisibleFeedback(selected), 'Student-visible feedback')
  assert.equal(homeworkLifecycleState(selected), 'reviewed')
})

test('teacher queue prioritizes submitted, revision, overdue and assigned work before reviewed items', () => {
  const rows = [
    assignment('reviewed', 's1', 't1', 'reviewed', '2026-12-10'),
    assignment('assigned', 's1', 't1', 'assigned', '2026-12-11'),
    assignment('overdue', 's1', 't1', 'overdue', '2026-12-12'),
    assignment('revision', 's1', 't1', 'needs_revision', '2026-12-13'),
    assignment('submitted', 's1', 't1', 'submitted', '2026-12-14'),
  ]
  assert.deepEqual(sortTeacherHomework(rows).map(item => item.id), ['submitted', 'revision', 'overdue', 'assigned', 'reviewed'])
})

test('teacher summary reports all five lifecycle states', () => {
  const rows = [
    assignment('a1', 's1', 't1', 'assigned', '2026-12-10'),
    assignment('a2', 's2', 't1', 'overdue', '2026-12-11'),
    assignment('a3', 's3', 't1', 'submitted', '2026-12-12'),
    assignment('a4', 's4', 't1', 'needs_revision', '2026-12-13'),
    assignment('a5', 's5', 't1', 'reviewed', '2026-12-14'),
    assignment('other-teacher', 's6', 't2', 'submitted', '2026-12-15'),
  ]
  const mine = rows.filter(item => item.teacherId === 't1')
  assert.deepEqual(summarizeTeacherHomework(mine), {
    assigned: 1, overdue: 1, submitted: 1, needs_revision: 1, reviewed: 1,
  })
})

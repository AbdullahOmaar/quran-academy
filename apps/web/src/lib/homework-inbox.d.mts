import type { LearningHomework } from './sync-learning'

export type HomeworkLifecycleState = 'assigned' | 'overdue' | 'submitted' | 'needs_revision' | 'reviewed' | 'closed' | 'cancelled' | 'completed' | 'unknown'
export type TeacherHomeworkSummary = {
  assigned: number
  overdue: number
  submitted: number
  needs_revision: number
  reviewed: number
}

export function homeworkLifecycleState(item: LearningHomework): HomeworkLifecycleState
export function latestStudentVisibleFeedback(item: LearningHomework): string
export function selectStudentLessonHomework(items: LearningHomework[], studentId: string): LearningHomework | null
export function sortTeacherHomework(items: LearningHomework[]): LearningHomework[]
export function summarizeTeacherHomework(items: LearningHomework[]): TeacherHomeworkSummary

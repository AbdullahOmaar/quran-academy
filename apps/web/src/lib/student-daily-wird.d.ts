import type { TeacherAssessment } from './academy-model'

export type StudentDailyWirdReviewDay = {
  day: string
  assessmentId: string
}

export type LatestAssignedHomework = {
  assessmentId: string
  homework: string
  date: string
  sessionTitle: string
}

export function selectLatestAssignedHomework(assessments: readonly Partial<TeacherAssessment>[]): LatestAssignedHomework | null
export function reviewStorageKey(studentId: string): string
export function normalizeReviewDays(records: unknown): StudentDailyWirdReviewDay[]
export function addReviewDay(records: unknown, todayKey: string, assessmentId: string): StudentDailyWirdReviewDay[]
export function hasReviewedAssessmentToday(records: unknown, todayKey: string, assessmentId: string | undefined): boolean
export function getReviewStreak(records: unknown, todayKey: string): number

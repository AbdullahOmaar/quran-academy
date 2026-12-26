import { academyDateKey } from './timezone'
import type { LearningAssessment, LearningAssessmentError, LearningPlanDay, StudentLearningPlan } from './sync'

export type StudentLearningInsights = {
  streak: number
  today: { planned: number; completed: number; unit: string; hasPlan: boolean }
  month: { completedDays: number; completedAmount: number; assessments: number; averageScore: number | null; errors: number }
  focus: Array<{ key: string; category: string; surahId: number | null; ayahNumber: number | null; occurrences: number; repeats: number }>
  juz: Array<{ number: number; assessed: false; label: 'not_assessed' }>
}

function shiftDate(date: string, offset: number): string {
  const value = new Date(date + 'T12:00:00.000Z')
  value.setUTCDate(value.getUTCDate() + offset)
  return value.toISOString().slice(0, 10)
}

function completedDay(day: LearningPlanDay): boolean {
  return day.status === 'completed' && day.plannedAmount > 0 && day.completedAmount >= day.plannedAmount
}

/** Derive student-facing progress only from persisted, student-scoped records. */
export function deriveStudentLearningInsights(input: {
  studentId: string
  todayKey: string
  plans: StudentLearningPlan[]
  days: LearningPlanDay[]
  assessments: LearningAssessment[]
  errors: LearningAssessmentError[]
  academyTimezone: string
}): StudentLearningInsights {
  const { studentId, todayKey } = input
  const studentPlans = input.plans.filter(plan => plan.studentId === studentId)
  const planIds = new Set(studentPlans.map(plan => plan.id))
  const days = input.days.filter(day => planIds.has(day.planId))
  const assessments = input.assessments.filter(item => item.studentId === studentId)
  const assessmentIds = new Set(assessments.map(item => item.id))
  const errors = input.errors.filter(item => assessmentIds.has(item.assessmentId))
  const todayRows = days.filter(day => day.planDate === todayKey)
  const displayUnit = (todayRows[0] && studentPlans.find(plan => plan.id === todayRows[0].planId)?.dailyTargetUnit) || studentPlans[0]?.dailyTargetUnit || 'ayah'
  const sameUnit = (day: LearningPlanDay) => studentPlans.find(plan => plan.id === day.planId)?.dailyTargetUnit === displayUnit
  const todayUnitRows = todayRows.filter(sameUnit)
  const completedDates = new Set(days.filter(completedDay).map(day => day.planDate))
  let cursor = completedDates.has(todayKey) ? todayKey : shiftDate(todayKey, -1)
  let streak = 0
  while (completedDates.has(cursor)) {
    streak += 1
    cursor = shiftDate(cursor, -1)
  }
  const monthPrefix = todayKey.slice(0, 7)
  const monthDays = days.filter(day => day.planDate.startsWith(monthPrefix))
  const monthAssessments = assessments.filter(item => { try { return academyDateKey(new Date(item.createdAt), input.academyTimezone).startsWith(monthPrefix) } catch { return false } })
  const scored = monthAssessments.filter(item => typeof item.overallScore === 'number' && Number.isFinite(item.overallScore))
  const grouped = new Map<string, StudentLearningInsights['focus'][number]>()
  for (const error of errors) {
    const key = [error.category, error.surahId ?? 'unknown', error.ayahNumber ?? 'unknown'].join(':')
    const row = grouped.get(key) ?? {
      key, category: error.category, surahId: error.surahId, ayahNumber: error.ayahNumber,
      occurrences: 0, repeats: 0,
    }
    row.occurrences += 1
    row.repeats += Math.max(1, Number(error.repeatCount) || 1)
    grouped.set(key, row)
  }
  const focus = [...grouped.values()]
    .filter(item => item.occurrences > 1 || item.repeats > item.occurrences)
    .sort((a, b) => b.repeats - a.repeats || b.occurrences - a.occurrences)
    .slice(0, 5)
  return {
    streak,
    today: {
      planned: todayUnitRows.reduce((sum, day) => sum + day.plannedAmount, 0),
      completed: todayUnitRows.reduce((sum, day) => sum + day.completedAmount, 0),
      unit: displayUnit,
      hasPlan: todayUnitRows.length > 0,
    },
    month: {
      completedDays: monthDays.filter(completedDay).length,
      completedAmount: monthDays.filter(sameUnit).reduce((sum, day) => sum + day.completedAmount, 0),
      assessments: monthAssessments.length,
      averageScore: scored.length ? scored.reduce((sum, item) => sum + (item.overallScore as number), 0) / scored.length : null,
      errors: errors.filter(item => { try { return academyDateKey(new Date(item.createdAt), input.academyTimezone).startsWith(monthPrefix) } catch { return false } }).length,
    },
    focus,
    // The repository does not currently ship a verified ayah-to-juz mapping.
    // Keep all 30 positions explicitly unassessed rather than inventing strength.
    juz: Array.from({ length: 30 }, (_, index) => ({ number: index + 1, assessed: false as const, label: 'not_assessed' as const })),
  }
}

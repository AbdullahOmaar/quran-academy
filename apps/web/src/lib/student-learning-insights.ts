import { academyDateKey } from './timezone'
import type { LearningAssessment, LearningAssessmentError, LearningPlanDay, StudentLearningPlan } from './sync'

export type StudentLearningInsights = {
  streak: number
  today: { planned: number; completed: number; unit: string; hasPlan: boolean }
  month: {
    completedDays: number
    completedAmounts: Array<{ unit: string; amount: number }>
    assessments: number
    averageScore: number | null
    errors: number
  }
  focus: Array<{ key: string; category: string; surahId: number | null; ayahNumber: number | null; occurrences: number; repeats: number }>
  focusCategories: Array<{ key: string; category: string; occurrences: number; repeats: number }>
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
  const planById = new Map(studentPlans.map(plan => [plan.id, plan]))
  const planIds = new Set(planById.keys())
  const days = input.days.filter(day => planIds.has(day.planId))
  const assessments = input.assessments.filter(item => item.studentId === studentId)
  const assessmentIds = new Set(assessments.map(item => item.id))
  const errors = input.errors.filter(item => assessmentIds.has(item.assessmentId))
  const todayRows = days.filter(day => day.planDate === todayKey)
  const displayUnit = (todayRows[0] && planById.get(todayRows[0].planId)?.dailyTargetUnit) || studentPlans[0]?.dailyTargetUnit || 'ayah'
  const sameUnit = (day: LearningPlanDay) => planById.get(day.planId)?.dailyTargetUnit === displayUnit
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
  const monthAssessments = assessments.filter(item => {
    try { return academyDateKey(new Date(item.createdAt), input.academyTimezone).startsWith(monthPrefix) } catch { return false }
  })
  const scored = monthAssessments.filter(item => typeof item.overallScore === 'number' && Number.isFinite(item.overallScore))
  const monthCompletedDates = new Set(monthDays.filter(completedDay).map(day => day.planDate))
  const monthlyAmounts = new Map<string, number>()
  for (const day of monthDays) {
    const unit = planById.get(day.planId)?.dailyTargetUnit
    if (!unit || !Number.isFinite(day.completedAmount) || day.completedAmount <= 0) continue
    monthlyAmounts.set(unit, (monthlyAmounts.get(unit) || 0) + day.completedAmount)
  }

  const groupedPassages = new Map<string, StudentLearningInsights['focus'][number]>()
  const groupedCategories = new Map<string, StudentLearningInsights['focusCategories'][number]>()
  for (const error of errors) {
    const category = String(error.category || 'other')
    const passageKey = [category, error.surahId ?? 'unknown', error.ayahNumber ?? 'unknown'].join(':')
    const passage = groupedPassages.get(passageKey) ?? {
      key: passageKey, category, surahId: error.surahId, ayahNumber: error.ayahNumber,
      occurrences: 0, repeats: 0,
    }
    passage.occurrences += 1
    passage.repeats += Math.max(1, Number(error.repeatCount) || 1)
    groupedPassages.set(passageKey, passage)

    const categoryRow = groupedCategories.get(category) ?? {
      key: category, category, occurrences: 0, repeats: 0,
    }
    categoryRow.occurrences += 1
    categoryRow.repeats += Math.max(1, Number(error.repeatCount) || 1)
    groupedCategories.set(category, categoryRow)
  }
  const focusCategories = [...groupedCategories.values()]
    .filter(item => item.occurrences > 1 || item.repeats > item.occurrences)
    .sort((a, b) => b.repeats - a.repeats || b.occurrences - a.occurrences || a.category.localeCompare(b.category))
    .slice(0, 2)
  const focus = [...groupedPassages.values()]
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
      completedDays: monthCompletedDates.size,
      completedAmounts: [...monthlyAmounts.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([unit, amount]) => ({ unit, amount })),
      assessments: monthAssessments.length,
      averageScore: scored.length ? scored.reduce((sum, item) => sum + (item.overallScore as number), 0) / scored.length : null,
      errors: errors.filter(item => {
        try { return academyDateKey(new Date(item.createdAt), input.academyTimezone).startsWith(monthPrefix) } catch { return false }
      }).length,
    },
    focus,
    focusCategories,
    // No verified ayah-to-juz mapping is shipped; never infer strength from surah/ayah numbers.
    juz: Array.from({ length: 30 }, (_, index) => ({ number: index + 1, assessed: false as const, label: 'not_assessed' as const })),
  }
}

import { academyDateKey } from './timezone'
import { mapPassageToJuz, QURAN_FOUNDATION_DEFAULT_JUZS } from './quran-juz-map'
import { deriveStudentFocus } from './student-focus'
import type { LearningAssessment, LearningAssessmentError, LearningPlanDay, StudentLearningPlan } from './sync'

export type StudentLearningInsights = {
  streak: number
  today: { planned: number; completed: number; unit: string; hasPlan: boolean }
  month: { monthKey: string; hasActivity: boolean; completedDays: number; completedAmount: number; assessments: number; averageScore: number | null; errors: number }
  focus: Array<{
    key: string
    category: string
    occurrences: number
    repeats: number
    correctionPlan: string | null
    passages: Array<{ surahId: number | null; ayahNumber: number | null; occurrences: number; repeats: number }>
  }>
  juz: Array<{ number: number; verseCount: number; assessedVerseCount: number; coveragePercent: number; assessmentCount: number; averageMemorizationScore: number | null; assessed: boolean; label: 'not_assessed' | 'assessed'; ranges: Array<{ surahId: number; firstAyah: number; lastAyah: number }> }>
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
  const monthErrors = errors.filter(item => { try { return academyDateKey(new Date(item.createdAt), input.academyTimezone).startsWith(monthPrefix) } catch { return false } })
  const scored = monthAssessments.filter(item => typeof item.overallScore === 'number' && Number.isFinite(item.overallScore))

  const focus = deriveStudentFocus(studentId, input.assessments, input.errors)

  const juzEvidence = new Map<number, { verses: Set<string>; assessmentIds: Set<string>; scores: number[] }>(
    QURAN_FOUNDATION_DEFAULT_JUZS.map(juz => [juz.juzNumber, { verses: new Set<string>(), assessmentIds: new Set<string>(), scores: [] }]),
  )
  for (const assessment of assessments) {
    if (assessment.approvalStatus !== 'approved' || assessment.riwayahCode !== 'hafs' ||
        typeof assessment.memorizationScore !== 'number' || !Number.isFinite(assessment.memorizationScore) ||
        assessment.memorizationScore < 1 || assessment.memorizationScore > 5 ||
        assessment.surahFrom === null || assessment.ayahFrom === null ||
        assessment.surahTo === null || assessment.ayahTo === null) continue
    const mapped = mapPassageToJuz({
      surahFrom: assessment.surahFrom, ayahFrom: assessment.ayahFrom,
      surahTo: assessment.surahTo, ayahTo: assessment.ayahTo,
    })
    for (const item of mapped) {
      const evidence = juzEvidence.get(item.juzNumber)
      if (!evidence) continue
      item.verseKeys.forEach(key => evidence.verses.add(key))
      if (!evidence.assessmentIds.has(assessment.id)) {
        evidence.assessmentIds.add(assessment.id)
        evidence.scores.push(assessment.memorizationScore)
      }
    }
  }
  const juz = QURAN_FOUNDATION_DEFAULT_JUZS.map(definition => {
    const evidence = juzEvidence.get(definition.juzNumber)!
    const assessedVerseCount = evidence.verses.size
    const assessed = assessedVerseCount > 0 && evidence.scores.length > 0
    return {
      number: definition.juzNumber,
      verseCount: definition.verseCount,
      assessedVerseCount,
      coveragePercent: assessed ? Math.round((assessedVerseCount / definition.verseCount) * 1000) / 10 : 0,
      assessmentCount: evidence.assessmentIds.size,
      averageMemorizationScore: assessed ? evidence.scores.reduce((sum, score) => sum + score, 0) / evidence.scores.length : null,
      assessed,
      label: assessed ? 'assessed' as const : 'not_assessed' as const,
      ranges: definition.ranges.map(([surahId, firstAyah, lastAyah]) => ({ surahId, firstAyah, lastAyah })),
    }
  })

  return {
    streak,
    today: {
      planned: todayUnitRows.reduce((sum, day) => sum + day.plannedAmount, 0),
      completed: todayUnitRows.reduce((sum, day) => sum + day.completedAmount, 0),
      unit: displayUnit,
      hasPlan: todayUnitRows.length > 0,
    },
    month: {
      monthKey: monthPrefix,
      hasActivity: monthDays.length > 0 || monthAssessments.length > 0 || monthErrors.length > 0,
      completedDays: monthDays.filter(completedDay).length,
      completedAmount: monthDays.filter(sameUnit).reduce((sum, day) => sum + day.completedAmount, 0),
      assessments: monthAssessments.length,
      averageScore: scored.length ? scored.reduce((sum, item) => sum + (item.overallScore as number), 0) / scored.length : null,
      errors: monthErrors.length,
    },
    focus,
    juz,
  }
}

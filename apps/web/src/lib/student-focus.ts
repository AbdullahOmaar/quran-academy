import type { LearningAssessment, LearningAssessmentError } from './sync'

export type StudentFocusItem = {
  key: string
  category: string
  occurrences: number
  repeats: number
  correctionPlan: string | null
  passages: Array<{ surahId: number | null; ayahNumber: number | null; occurrences: number; repeats: number }>
}

/** Keep student focus ranking identical wherever it is shown; scope errors to this student's assessment IDs. */
export function deriveStudentFocus(
  studentId: string,
  assessments: Array<Pick<LearningAssessment, 'id' | 'studentId'>>,
  errors: LearningAssessmentError[],
): StudentFocusItem[] {
  const assessmentIds = new Set(assessments.filter(item => item.studentId === studentId).map(item => item.id))
  const grouped = new Map<string, {
    key: string
    category: string
    occurrences: number
    repeats: number
    correctionPlan: string | null
    latestCorrectionAt: number
    passages: Map<string, { surahId: number | null; ayahNumber: number | null; occurrences: number; repeats: number }>
  }>()
  for (const error of errors.filter(item => assessmentIds.has(item.assessmentId))) {
    const key = error.category || 'other'
    const row = grouped.get(key) ?? {
      key, category: key, occurrences: 0, repeats: 0, correctionPlan: null, latestCorrectionAt: -Infinity,
      passages: new Map(),
    }
    const repeats = Math.max(1, Number(error.repeatCount) || 1)
    row.occurrences += 1
    row.repeats += repeats
    const correctionPlan = typeof error.correctionPlan === 'string' ? error.correctionPlan.trim() : ''
    const createdAt = Date.parse(error.createdAt)
    if (correctionPlan && Number.isFinite(createdAt) && createdAt >= row.latestCorrectionAt) {
      row.correctionPlan = correctionPlan
      row.latestCorrectionAt = createdAt
    }
    const passageKey = [error.surahId ?? 'unknown', error.ayahNumber ?? 'unknown'].join(':')
    const passage = row.passages.get(passageKey) ?? { surahId: error.surahId, ayahNumber: error.ayahNumber, occurrences: 0, repeats: 0 }
    passage.occurrences += 1
    passage.repeats += repeats
    row.passages.set(passageKey, passage)
    grouped.set(key, row)
  }
  return [...grouped.values()]
    .filter(item => item.occurrences > 1 || item.repeats > item.occurrences)
    .sort((a, b) => b.repeats - a.repeats || b.occurrences - a.occurrences || a.category.localeCompare(b.category))
    .slice(0, 2)
    .map(item => ({
      key: item.key,
      category: item.category,
      occurrences: item.occurrences,
      repeats: item.repeats,
      correctionPlan: item.correctionPlan,
      passages: [...item.passages.values()]
        .sort((a, b) => b.repeats - a.repeats || b.occurrences - a.occurrences)
        .slice(0, 2),
    }))
}

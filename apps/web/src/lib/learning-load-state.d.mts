export function collectLearningLoadFailures(
  results: readonly PromiseSettledResult<unknown>[],
): string[]

export function resolveStudentInsightsLoadState(
  results: readonly PromiseSettledResult<unknown>[],
): 'ready' | 'partial' | 'unavailable'

export type StudentInsightsSourceAvailability = {
  plans: boolean
  assessments: boolean
  errors: boolean
}

export function resolveStudentInsightsSourceAvailability(
  results: readonly PromiseSettledResult<unknown>[],
): StudentInsightsSourceAvailability

export type StudentInsightsSectionAvailability = {
  daily: boolean
  juz: boolean
  focus: boolean
  monthly: boolean
}

export function resolveStudentInsightsSectionAvailability(
  sources: StudentInsightsSourceAvailability,
  daysLoadState: 'loading' | 'ready' | 'unavailable',
): StudentInsightsSectionAvailability

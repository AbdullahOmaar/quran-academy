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

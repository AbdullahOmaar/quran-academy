export function collectLearningLoadFailures(
  results: readonly PromiseSettledResult<unknown>[],
): string[]

export function resolveStudentInsightsLoadState(
  results: readonly PromiseSettledResult<unknown>[],
): 'ready' | 'partial' | 'unavailable'

import type {} from 'react'

export function collectLearningLoadFailures(
  results: readonly PromiseSettledResult<unknown>[],
): string[]

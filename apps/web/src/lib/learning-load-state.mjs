const LEARNING_SOURCE_LABELS = Object.freeze([
  'contests',
  'entries',
  'audio',
  'homework',
  'reports',
  'audio catalog options',
])

/**
 * Return the user-safe labels for rejected independent learning sources.
 * Missing results fail closed so a future source added to the load tuple
 * cannot silently bypass the retryable partial-load state.
 * @param {readonly PromiseSettledResult<unknown>[]} results
 * @returns {string[]}
 */
export function collectLearningLoadFailures(results) {
  return LEARNING_SOURCE_LABELS.filter((_, index) => results[index]?.status !== 'fulfilled')
}

/**
 * Resolve the student learning-insights state from its three critical,
 * independently loaded sources: plans, assessments, and recitation errors.
 * @param {readonly PromiseSettledResult<unknown>[]} results
 * @returns {'ready'|'partial'|'unavailable'}
 */
export function resolveStudentInsightsLoadState(results) {
  const critical = results.slice(0, 3)
  if (critical.length !== 3) return 'unavailable'
  const failures = critical.filter(result => result?.status !== 'fulfilled').length
  if (failures === 3) return 'unavailable'
  return failures > 0 ? 'partial' : 'ready'
}

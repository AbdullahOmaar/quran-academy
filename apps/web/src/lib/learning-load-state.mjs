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
  const failures = LEARNING_SOURCE_LABELS.filter((_, index) => results[index]?.status !== 'fulfilled')
  if (results.length > LEARNING_SOURCE_LABELS.length) failures.push('additional learning source')
  return failures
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
/**
 * Report which independent sources are safe to use for each student insight.
 * Missing results fail closed so absent data is never rendered as zero progress.
 * @param {readonly PromiseSettledResult<unknown>[]} results
 * @returns {{plans:boolean,assessments:boolean,errors:boolean}}
 */
export function resolveStudentInsightsSourceAvailability(results) {
  return {
    plans: results[0]?.status === 'fulfilled',
    assessments: results[1]?.status === 'fulfilled',
    errors: results[2]?.status === 'fulfilled',
  }
}

/**
 * Resolve each student-insight section from only the sources it consumes.
 * Juz coverage is derived from approved assessments, not daily plans.
 * @param {{plans:boolean,assessments:boolean,errors:boolean}} sources
 * @param {'loading'|'ready'|'unavailable'} daysLoadState
 * @returns {{daily:boolean,juz:boolean,focus:boolean,monthly:boolean}}
 */
export function resolveStudentInsightsSectionAvailability(sources, daysLoadState) {
  const daily = sources?.plans === true && daysLoadState === 'ready'
  const assessments = sources?.assessments === true
  return {
    daily,
    juz: assessments,
    focus: assessments && sources?.errors === true,
    monthly: daily && assessments,
  }
}

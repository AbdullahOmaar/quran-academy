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

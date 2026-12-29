export function resolveStudentInsightsSourceAvailability(results) {
  return {
    plans: results[0]?.status === 'fulfilled',
    assessments: results[1]?.status === 'fulfilled',
    errors: results[2]?.status === 'fulfilled',
  }
}

/**
 * Keep previously successful student insight sources visible during a retry.
 * A source is retained only for the same identity and is visibly marked partial
 * by the caller; a first-load failure still fails closed as unavailable.
 * @param {readonly PromiseSettledResult<unknown>[]} results
 * @param {{plans:boolean,assessments:boolean,errors:boolean}} previousAvailability
 * @returns {{loadState:'ready'|'partial'|'unavailable',sourceAvailability:{plans:boolean,assessments:boolean,errors:boolean}}}
 */
export function resolveStudentInsightsRetrySnapshot(results, previousAvailability = { plans: false, assessments: false, errors: false }) {
  const currentAvailability = resolveStudentInsightsSourceAvailability(results)
  const sourceAvailability = {
    plans: currentAvailability.plans || previousAvailability.plans === true,
    assessments: currentAvailability.assessments || previousAvailability.assessments === true,
    errors: currentAvailability.errors || previousAvailability.errors === true,
  }
  const resolved = resolveStudentInsightsLoadState(results)
  const retainedPreviousSource = (
    (previousAvailability.plans === true && !currentAvailability.plans) ||
    (previousAvailability.assessments === true && !currentAvailability.assessments) ||
    (previousAvailability.errors === true && !currentAvailability.errors)
  )
  return {
    loadState: resolved === 'unavailable' && retainedPreviousSource ? 'partial' : resolved,
    sourceAvailability,
  }
}

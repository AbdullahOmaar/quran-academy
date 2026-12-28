/**
 * Separate actual failed HTTP reads from browser/network transport failures.
 * Transport failures are useful diagnostics but are not backend HTTP responses.
 *
 * @param {readonly {method?: string, path?: string, status?: number}[]} responses
 * @param {readonly {method?: string, path?: string, failure?: string}[]} requestFailures
 * @param {ReadonlySet<string> | readonly string[]} readOnlyRpcPaths
 */
export function classifyNaturalBackendErrorEvidence(responses, requestFailures, readOnlyRpcPaths) {
  const approvedRpcPaths = readOnlyRpcPaths instanceof Set
    ? readOnlyRpcPaths
    : new Set(readOnlyRpcPaths)
  const backendErrorResponses = responses.filter(response => {
    const method = String(response.method || '').toUpperCase()
    const status = Number(response.status)
    if (!Number.isFinite(status) || status < 400) return false
    if (method === 'GET' || method === 'HEAD') return true
    return method === 'POST' && approvedRpcPaths.has(String(response.path || ''))
  }).map(response => ({
    method: String(response.method || '').toUpperCase(),
    path: String(response.path || ''),
    status: Number(response.status),
  }))
  const transportFailures = requestFailures
    .filter(failure => String(failure.path || '').startsWith('/rest/v1/'))
    .map(failure => ({
      method: String(failure.method || '').toUpperCase(),
      path: String(failure.path || ''),
      failure: String(failure.failure || 'transport failure'),
    }))
  return {
    hasBackendFailure: backendErrorResponses.length > 0,
    backendErrorResponses,
    transportFailures,
  }
}

/**
 * Classify natural backend HTTP failures without confusing them with browser transport failures.
 * A response is backend evidence only when it came from the exact configured Supabase origin.
 *
 * @param {readonly {origin?: string, method?: string, path?: string, status?: number}[]} responses
 * @param {readonly {origin?: string, method?: string, path?: string, failure?: string}[]} requestFailures
 * @param {ReadonlySet<string> | readonly string[]} readOnlyRpcPaths
 * @param {string} trustedSupabaseOrigin
 */
export function classifyNaturalBackendErrorEvidence(responses, requestFailures, readOnlyRpcPaths, trustedSupabaseOrigin) {
  let trustedOrigin = ''
  try {
    const parsed = new URL(String(trustedSupabaseOrigin || ''))
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password &&
        parsed.pathname === '/' && !parsed.search && !parsed.hash) trustedOrigin = parsed.origin
  } catch {
    // Missing or malformed trust configuration fails closed.
  }

  const approvedRpcPaths = readOnlyRpcPaths instanceof Set
    ? readOnlyRpcPaths
    : new Set(readOnlyRpcPaths)
  const isTrustedRestPath = item => {
    if (!trustedOrigin || String(item.origin || '') !== trustedOrigin) return false
    return String(item.path || '').startsWith('/rest/v1/')
  }
  const backendErrorResponses = responses.filter(response => {
    if (!isTrustedRestPath(response)) return false
    const method = String(response.method || '').toUpperCase()
    const status = Number(response.status)
    if (!Number.isInteger(status) || status < 400 || status > 599) return false
    if (method === 'GET' || method === 'HEAD') return true
    return method === 'POST' && approvedRpcPaths.has(String(response.path || ''))
  }).map(response => ({
    origin: trustedOrigin,
    method: String(response.method || '').toUpperCase(),
    path: String(response.path || ''),
    status: Number(response.status),
  }))
  const transportFailures = requestFailures
    .filter(isTrustedRestPath)
    .map(failure => ({
      origin: trustedOrigin,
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

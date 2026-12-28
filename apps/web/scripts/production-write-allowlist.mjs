const normalize = value => typeof value === 'string' ? value.trim() : ''

function parseAllowlist(value) {
  const entries = Array.isArray(value) ? value : String(value || '').split(/[\n,]/)
  return new Set(entries.map(normalize).filter(Boolean))
}

/**
 * Local candidate-preview namespaces are permanently read-only. They may
 * receive isolated local UI fixtures, but never production-write authority,
 * even if an owner-managed exact allowlist is accidentally broadened.
 */
export const LOCAL_PREVIEW_BRANCH_PREFIXES = Object.freeze([
  'qa/', 'fix/', 'feat/', 'feature/', 'test/', 'evidence/', 'review/', 'docs/', 'chore/'
])

/**
 * Production writes outside preview namespaces require an exact owner-managed
 * branch entry, a documented approval reference, and the dedicated opt-in
 * secret. Wildcards and prefix matching are never accepted.
 */
export function isProductionWriteAllowed({
  eventName,
  branch,
  allowlistedBranches,
  approvalReference,
  optInSecret
} = {}) {
  const head = normalize(branch)
  if (eventName !== 'pull_request' || !head) return false
  if (LOCAL_PREVIEW_BRANCH_PREFIXES.some(prefix => head.startsWith(prefix))) return false
  if (!parseAllowlist(allowlistedBranches).has(head)) return false
  if (!normalize(approvalReference)) return false
  return optInSecret === 'true'
}

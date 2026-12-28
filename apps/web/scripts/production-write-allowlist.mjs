const normalize = value => typeof value === 'string' ? value.trim() : ''

function parseAllowlist(value) {
  const entries = Array.isArray(value) ? value : String(value || '').split(/[\n,]/)
  return new Set(entries.map(normalize).filter(Boolean))
}

/**
 * Production writes are disabled unless the current PR head is explicitly
 * allowlisted by an owner-managed repository variable, has a documented
 * approval reference, and the dedicated opt-in secret is exactly "true".
 * This is a positive, exact-match allowlist; branch prefixes and wildcards
 * are never accepted.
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
  if (!parseAllowlist(allowlistedBranches).has(head)) return false
  if (!normalize(approvalReference)) return false
  return optInSecret === 'true'
}

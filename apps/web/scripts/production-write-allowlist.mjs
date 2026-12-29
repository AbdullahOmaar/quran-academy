const normalize = value => typeof value === 'string' ? value.trim() : ''

function parseAllowlist(value) {
  const entries = Array.isArray(value) ? value : String(value || '').split(/[\n,]/)
  return new Set(entries.map(normalize).filter(Boolean))
}

/**
 * Canonical branch namespace policy. The workflow reads this module from the
 * trusted PR base before candidate code or credential-bearing jobs run.
 */
export const LOCAL_PREVIEW_BRANCH_PREFIXES = Object.freeze([
  'qa/', 'fix/', 'feat/', 'feature/', 'test/', 'evidence/', 'review/', 'docs/', 'chore/', 'audit/'
])

export function isLocalPreviewBranch(branch) {
  const normalized = typeof branch === 'string' ? branch.trim().toLowerCase() : ''
  return Boolean(normalized) && LOCAL_PREVIEW_BRANCH_PREFIXES.some(prefix => normalized.startsWith(prefix))
}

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
  if (isLocalPreviewBranch(head)) return false
  if (!parseAllowlist(allowlistedBranches).has(head)) return false
  if (!normalize(approvalReference)) return false
  return optInSecret === 'true'
}

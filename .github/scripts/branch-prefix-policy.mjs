/**
 * Canonical branch namespace policy shared by preview eligibility and
 * production-write denial. Keep this list as the only source of prefixes.
 */
export const LOCAL_PREVIEW_BRANCH_PREFIXES = Object.freeze([
  'qa/', 'fix/', 'feat/', 'feature/', 'test/', 'evidence/', 'review/', 'docs/', 'chore/', 'audit/'
])

export function isLocalPreviewBranch(branch) {
  const normalized = typeof branch === 'string' ? branch.trim().toLowerCase() : ''
  return Boolean(normalized) && LOCAL_PREVIEW_BRANCH_PREFIXES.some(prefix => normalized.startsWith(prefix))
}

if (process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href) {
  const branch = process.argv[2] || ''
  if (isLocalPreviewBranch(branch)) {
    process.stdout.write('approved local-preview namespace: ' + branch + '\n')
  } else {
    process.stderr.write('::error::Unapproved local-preview branch namespace: ' + branch + '\n')
    process.exitCode = 1
  }
}

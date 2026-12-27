const normalizeSearchText = (value) => String(value ?? '')
  .normalize('NFKD')
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .toLocaleLowerCase()

/**
 * Filter a teacher's postponement inbox and prioritize requests needing attention.
 * Pending requests come first, oldest pending first; reviewed requests follow newest first.
 * The input collection and request records are never mutated.
 * @param {readonly import('./academy-model').PostponementRequest[]} requests
 * @param {'all'|'pending'|'approved'|'rejected'} status
 * @param {string} query
 * @returns {import('./academy-model').PostponementRequest[]}
 */
export function filterAndPrioritizePostponements(requests, status = 'all', query = '') {
  const needle = normalizeSearchText(query.trim())
  return requests
    .map((request, index) => ({ request, index }))
    .filter(({ request }) => status === 'all' || request.status === status)
    .filter(({ request }) => {
      if (!needle) return true
      const searchable = [request.student, request.sessionTitle, request.reason, request.reviewNote]
        .map(normalizeSearchText)
        .join(' ')
      return searchable.includes(needle)
    })
    .sort((left, right) => {
      const leftPending = left.request.status === 'pending'
      const rightPending = right.request.status === 'pending'
      if (leftPending !== rightPending) return leftPending ? -1 : 1
      const leftTime = Date.parse(left.request.createdAt)
      const rightTime = Date.parse(right.request.createdAt)
      const safeLeft = Number.isFinite(leftTime) ? leftTime : (leftPending ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY)
      const safeRight = Number.isFinite(rightTime) ? rightTime : (rightPending ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY)
      const chronological = leftPending ? safeLeft - safeRight : safeRight - safeLeft
      return chronological || left.index - right.index
    })
    .map(({ request }) => request)
}

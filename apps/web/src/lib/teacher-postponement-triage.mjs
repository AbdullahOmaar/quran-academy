const normalizeSearchText = (value) => String(value ?? '')
  .normalize('NFKD')
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .toLocaleLowerCase()

const timestampOf = value => {
  if (typeof value !== 'string' || !value.trim()) return null
  const timestamp = Date.parse(value)
  return Number.isFinite(timestamp) ? timestamp : null
}

const identityOf = value => typeof value === 'string' ? value.normalize('NFKC').trim().toLocaleLowerCase() : ''

/**
 * Filter a teacher's postponement inbox and prioritize requests needing attention.
 * Pending requests come first, oldest valid pending first; reviewed requests follow
 * newest valid first. Malformed timestamps sort last within their status group.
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
      const leftTime = timestampOf(left.request.createdAt)
      const rightTime = timestampOf(right.request.createdAt)
      if (leftTime === null || rightTime === null) {
        if (leftTime === null && rightTime !== null) return 1
        if (leftTime !== null && rightTime === null) return -1
        return left.index - right.index
      }
      const chronological = leftPending ? leftTime - rightTime : rightTime - leftTime
      return chronological || left.index - right.index
    })
    .map(({ request }) => request)
}

/**
 * Remove duplicate request IDs and duplicate pending requests for the same known
 * session/student pair. Missing identity is not a deduplication key: independent
 * rows with incomplete metadata must remain visible.
 * Valid timestamps sort newest-first; malformed timestamps remain stable at the end.
 * @param {readonly import('./academy-model').PostponementRequest[]} rows
 * @returns {import('./academy-model').PostponementRequest[]}
 */
export function dedupePostponementRequests(rows) {
  const seenIds = new Set()
  const seenPending = new Set()
  return rows
    .map((request, index) => ({ request, index, timestamp: timestampOf(request.createdAt) }))
    .sort((left, right) => {
      if (left.timestamp === null || right.timestamp === null) {
        if (left.timestamp === null && right.timestamp !== null) return 1
        if (left.timestamp !== null && right.timestamp === null) return -1
        return left.index - right.index
      }
      return right.timestamp - left.timestamp || left.index - right.index
    })
    .filter(({ request }) => {
      const id = identityOf(request.id)
      if (id) {
        if (seenIds.has(id)) return false
        seenIds.add(id)
      }
      if (request.status !== 'pending') return true
      const sessionId = identityOf(request.sessionId)
      const studentId = identityOf(request.studentId)
      const studentName = normalizeSearchText(request.student)
      const studentKey = studentId ? 'id:' + studentId : studentName ? 'name:' + studentName : ''
      if (!sessionId || !studentKey) return true
      const key = sessionId + '\u0000' + studentKey
      if (seenPending.has(key)) return false
      seenPending.add(key)
      return true
    })
    .map(({ request }) => request)
}

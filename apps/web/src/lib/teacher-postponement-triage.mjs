const normalizeSearchText = (value) => String(value ?? '')
  .normalize('NFKD')
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .toLocaleLowerCase()

const timestampOf = value => {
  if (typeof value !== 'string') return null
  const normalized = value.trim()
  // Date.parse treats timestamps without an offset as device-local time.
  // Persisted created_at values must carry Z or an explicit numeric offset
  // so every teacher sees the same deterministic request order.
  const match = normalized.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-](\d{2}):(\d{2}))$/i)
  if (!match) return null

  const [, year, month, day, hour, minute, second, , offsetHour, offsetMinute] = match
  const date = new Date(`${year}-${month}-${day}T00:00:00.000Z`)
  const validDate = Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === `${year}-${month}-${day}`
  const validTime = Number(hour) <= 23 && Number(minute) <= 59 && Number(second) <= 59
  const validOffset = offsetHour === undefined || (Number(offsetHour) <= 23 && Number(offsetMinute) <= 59)
  if (!validDate || !validTime || !validOffset) return null

  const timestamp = Date.parse(normalized)
  return Number.isFinite(timestamp) ? timestamp : null
}

/**
 * Format a persisted postponement date without allowing malformed metadata
 * to leak "Invalid Date" into the teacher inbox.
 * @param {unknown} value
 * @param {'ar'|'en'} language
 */
export function formatPostponementDate(value, language = 'ar') {
  const unavailable = language === 'en' ? 'Date unavailable' : 'التاريخ غير متاح'
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return unavailable

  const date = new Date(value + 'T12:00:00Z')
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return unavailable

  return date.toLocaleDateString(language === 'en' ? 'en-US' : 'ar-EG', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC'
  })
}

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

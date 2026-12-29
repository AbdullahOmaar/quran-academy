import type { PostponementRequest } from './academy-model'

export function filterAndPrioritizePostponements(
  requests: readonly PostponementRequest[],
  status?: 'all' | 'pending' | 'approved' | 'rejected',
  query?: string,
): PostponementRequest[]

export function formatPostponementDate(
  value: unknown,
  language?: 'ar' | 'en',
): string

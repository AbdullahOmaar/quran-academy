import type { PostponementRequest } from './academy-model'

export function dedupePostponementRequests(
  requests: readonly PostponementRequest[],
): PostponementRequest[]

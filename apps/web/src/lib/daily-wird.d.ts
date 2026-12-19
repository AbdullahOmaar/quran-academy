import type { WirdEntry } from './academy-model'
export function getDailyWirdBuckets(entries: WirdEntry[], now?: Date): {
  fresh: WirdEntry[]
  near: WirdEntry[]
  far: WirdEntry[]
}

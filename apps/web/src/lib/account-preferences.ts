export type AccountPreferenceKind = 'theme' | 'reminders'

type StoragePort = Pick<Storage, 'getItem' | 'setItem'>

function browserStorage(): StoragePort | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

export function accountPreferenceKey(identity: string, kind: AccountPreferenceKind): string {
  const normalized = identity.trim()
  return `ward-account-v2:${encodeURIComponent(normalized || 'anonymous')}:${kind}`
}

export function readAccountPreference(
  key: string,
  fallback: string,
  storage: StoragePort | null = browserStorage()
): string {
  try {
    return storage?.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

export function writeAccountPreference(
  key: string,
  value: string,
  storage: StoragePort | null = browserStorage()
): void {
  try {
    storage?.setItem(key, value)
  } catch {
    // Preferences are optional; a blocked browser store must not break the app shell.
  }
}

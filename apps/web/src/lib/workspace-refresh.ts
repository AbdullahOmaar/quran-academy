export const WORKSPACE_REFRESH_POLL_MS = 60_000
export const WORKSPACE_REFRESH_THROTTLE_MS = 2_500

type WorkspaceRefreshDocument = {
  visibilityState: DocumentVisibilityState
  addEventListener: (type: 'visibilitychange', listener: () => void) => void
  removeEventListener: (type: 'visibilitychange', listener: () => void) => void
}

type WorkspaceRefreshWindow = {
  addEventListener: (type: 'focus' | 'online' | 'ward-workspace-refresh', listener: () => void) => void
  removeEventListener: (type: 'focus' | 'online' | 'ward-workspace-refresh', listener: () => void) => void
  setInterval: (handler: () => void, timeout: number) => number
  clearInterval: (handle: number) => void
}

/** Refresh the authenticated workspace when the tab becomes useful again.
 * Polling is deliberately bounded and runs only while the document is visible.
 */
export function subscribeWorkspaceRefresh(
  onRefresh: () => void,
  targets: { window?: WorkspaceRefreshWindow; document?: WorkspaceRefreshDocument } = {},
): () => void {
  const win = targets.window ?? (typeof window !== 'undefined' ? window : undefined)
  const doc = targets.document ?? (typeof document !== 'undefined' ? document : undefined)
  if (!win || !doc) return () => undefined

  let lastRefreshAt = Number.NEGATIVE_INFINITY
  let disposed = false
  const refresh = () => {
    if (disposed || doc.visibilityState === 'hidden') return
    const now = Date.now()
    if (now - lastRefreshAt < WORKSPACE_REFRESH_THROTTLE_MS) return
    lastRefreshAt = now
    onRefresh()
  }

  win.addEventListener('focus', refresh)
  win.addEventListener('online', refresh)
  win.addEventListener('ward-workspace-refresh', refresh)
  doc.addEventListener('visibilitychange', refresh)
  const interval = win.setInterval(refresh, WORKSPACE_REFRESH_POLL_MS)

  return () => {
    if (disposed) return
    disposed = true
    win.removeEventListener('focus', refresh)
    win.removeEventListener('online', refresh)
    win.removeEventListener('ward-workspace-refresh', refresh)
    doc.removeEventListener('visibilitychange', refresh)
    win.clearInterval(interval)
  }
}

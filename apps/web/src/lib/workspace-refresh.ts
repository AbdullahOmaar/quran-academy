export const WORKSPACE_REFRESH_POLL_MS = 60_000
export const WORKSPACE_REFRESH_COOLDOWN_MS = 15_000

export type WorkspaceRefreshGate = {
  now: number
  lastRequestedAt: number
  inFlight: boolean
  visible: boolean
  online: boolean
  force?: boolean
}

export function canRequestWorkspaceRefresh({
  now,
  lastRequestedAt,
  inFlight,
  visible,
  online,
  force = false,
}: WorkspaceRefreshGate): boolean {
  if (inFlight || !visible || !online) return false
  return force || now - lastRequestedAt >= WORKSPACE_REFRESH_COOLDOWN_MS
}

/**
 * Resolve a protected role route only after the initial auth restoration settles.
 * A null user during boot is not evidence of a logged-out session.
 * @param {boolean} booting
 * @param {{id?: string, role?: string} | null} user
 * @param {string} role
 * @returns {'loading' | 'login' | 'role-home' | 'render'}
 */
export function resolveAuthRoute(booting, user, role) {
  if (booting) return 'loading';
  if (!user?.id) return 'login';
  if (user.role !== role) return 'role-home';
  return 'render';
}

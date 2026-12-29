export type AuthRouteUser = { id?: string; role?: string } | null;
export type AuthRouteDecision = 'loading' | 'login' | 'role-home' | 'render';
export function resolveAuthRoute(booting: boolean, user: AuthRouteUser, role: string): AuthRouteDecision;

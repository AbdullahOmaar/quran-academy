import type { TenantMembership } from './identity';

// Role permissions scaffolding (Sprint 02 OS-178) — domain rules only,
// enforced again by RLS after Gee approves amended QOS-004.

export type Operation =
  | 'view_halaqat'
  | 'record_recitation'
  | 'approve_recitation'
  | 'view_finance_amounts'
  | 'view_subscription_status'
  | 'manage_members';

const ROLE_OPERATIONS: Record<TenantMembership['role'], Operation[]> = {
  academy_admin: ['view_halaqat', 'record_recitation', 'approve_recitation', 'view_finance_amounts', 'view_subscription_status', 'manage_members'],
  teacher: ['view_halaqat', 'record_recitation', 'approve_recitation', 'view_subscription_status'],
  assistant: ['view_halaqat'],
  student: [],
  guardian: ['view_subscription_status'],
};

export function canPerform(membership: TenantMembership, operation: Operation): boolean {
  return membership.status === 'active' && ROLE_OPERATIONS[membership.role].includes(operation);
}

/** Teacher sees own halaqat only, even when branch scope is wider. Assistant never exceeds scope. */
export function visibleHalaqat(
  membership: TenantMembership,
  halaqat: { id: string; tenantId: string; branchId: string; teacherMembershipId: string }[],
): string[] {
  if (!canPerform(membership, 'view_halaqat')) return [];
  return halaqat
    .filter((h) => h.tenantId === membership.tenantId)
    .filter((h) => membership.branchScopeId === null || h.branchId === membership.branchScopeId)
    .filter((h) => membership.role !== 'teacher' || h.teacherMembershipId === membership.id)
    .map((h) => h.id);
}

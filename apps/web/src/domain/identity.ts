// Identity / Tenant / Membership scaffolding (Sprint 02, QOS-003 approved).
// Domain services only — no final schema or RLS until Gee approves amended QOS-004.

export type TenantType = 'academy' | 'independent_teacher_workspace';
export type MembershipRole = 'academy_admin' | 'teacher' | 'assistant' | 'student' | 'guardian';

export interface Person {
  id: string; // global identity, independent of any tenant
  displayName: string;
}

export interface Tenant {
  id: string; // isolation boundary
  type: TenantType;
  name: string;
}

export interface Branch {
  id: string;
  tenantId: string;
  name: string;
}

export interface TenantMembership {
  id: string;
  personId: string;
  tenantId: string;
  role: MembershipRole;
  /** null = whole tenant; otherwise confined to this branch (same tenant). */
  branchScopeId: string | null;
  status: 'active' | 'suspended' | 'ended';
}

export interface GuardianAccessGrant {
  guardianPersonId: string;
  studentMembershipId: string;
  tenantId: string;
  status: 'active' | 'revoked';
}

/** A membership only ever grants visibility inside its own tenant. */
export function canAccessTenant(memberships: TenantMembership[], personId: string, tenantId: string): boolean {
  return memberships.some(
    (m) => m.personId === personId && m.tenantId === tenantId && m.status === 'active',
  );
}

/** Branch-confined memberships never exceed their branch scope. */
export function canAccessBranch(membership: TenantMembership, branch: Branch): boolean {
  if (membership.status !== 'active' || membership.tenantId !== branch.tenantId) return false;
  return membership.branchScopeId === null || membership.branchScopeId === branch.id;
}

/** Guardian sees only granted student memberships, across tenants, nothing else. */
export function guardianVisibleStudents(grants: GuardianAccessGrant[], guardianPersonId: string): string[] {
  return grants
    .filter((g) => g.guardianPersonId === guardianPersonId && g.status === 'active')
    .map((g) => g.studentMembershipId);
}

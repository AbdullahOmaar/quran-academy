import { describe, expect, it } from 'vitest';
import {
  canAccessBranch,
  canAccessTenant,
  guardianVisibleStudents,
  type TenantMembership,
} from '../domain/identity';

const teacherInA: TenantMembership = {
  id: 'm1', personId: 'teacher-1', tenantId: 'tenant-a', role: 'teacher',
  branchScopeId: 'branch-a1', status: 'active',
};
const teacherInB: TenantMembership = {
  id: 'm2', personId: 'teacher-1', tenantId: 'tenant-b', role: 'teacher',
  branchScopeId: null, status: 'active',
};

describe('identity and isolation scaffolding (OS-180 prep)', () => {
  it('same teacher in two academies, each membership bounded by its tenant', () => {
    const all = [teacherInA, teacherInB];
    expect(canAccessTenant(all, 'teacher-1', 'tenant-a')).toBe(true);
    expect(canAccessTenant(all, 'teacher-1', 'tenant-b')).toBe(true);
    expect(canAccessTenant(all, 'teacher-1', 'tenant-c')).toBe(false);
  });

  it('branch-confined membership never exceeds its branch', () => {
    expect(canAccessBranch(teacherInA, { id: 'branch-a1', tenantId: 'tenant-a', name: 'أ1' })).toBe(true);
    expect(canAccessBranch(teacherInA, { id: 'branch-a2', tenantId: 'tenant-a', name: 'أ2' })).toBe(false);
    expect(canAccessBranch(teacherInA, { id: 'branch-a1', tenantId: 'tenant-b', name: 'مزيف' })).toBe(false);
  });

  it('guardian across centres sees granted students only', () => {
    const grants = [
      { guardianPersonId: 'g1', studentMembershipId: 's1@a', tenantId: 'tenant-a', status: 'active' as const },
      { guardianPersonId: 'g1', studentMembershipId: 's2@b', tenantId: 'tenant-b', status: 'active' as const },
      { guardianPersonId: 'g1', studentMembershipId: 's3@b', tenantId: 'tenant-b', status: 'revoked' as const },
    ];
    expect(guardianVisibleStudents(grants, 'g1')).toEqual(['s1@a', 's2@b']);
  });
});

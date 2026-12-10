import { describe, expect, it } from 'vitest';
import { canPerform, visibleHalaqat } from '../domain/permissions';
import type { TenantMembership } from '../domain/identity';

const base = { tenantId: 'tenant-a', branchScopeId: 'branch-a1', status: 'active' as const };
const teacher: TenantMembership = { ...base, id: 't1', personId: 'p1', role: 'teacher' };
const assistant: TenantMembership = { ...base, id: 'a1', personId: 'p2', role: 'assistant' };

const halaqat = [
  { id: 'h1', tenantId: 'tenant-a', branchId: 'branch-a1', teacherMembershipId: 't1' },
  { id: 'h2', tenantId: 'tenant-a', branchId: 'branch-a1', teacherMembershipId: 't9' },
  { id: 'h3', tenantId: 'tenant-a', branchId: 'branch-a2', teacherMembershipId: 't1' },
  { id: 'h4', tenantId: 'tenant-b', branchId: 'branch-a1', teacherMembershipId: 't1' },
];

describe('permissions and scope (OS-178 prep)', () => {
  it('teacher sees own halaqat only within tenant and branch', () => {
    expect(visibleHalaqat(teacher, halaqat)).toEqual(['h1']);
  });
  it('assistant read-only within scope, never exceeds it', () => {
    expect(visibleHalaqat(assistant, halaqat)).toEqual(['h1', 'h2']);
    expect(canPerform(assistant, 'record_recitation')).toBe(false);
    expect(canPerform(assistant, 'approve_recitation')).toBe(false);
    expect(canPerform(assistant, 'view_finance_amounts')).toBe(false);
  });
  it('teacher sees subscription status without amounts', () => {
    expect(canPerform(teacher, 'view_subscription_status')).toBe(true);
    expect(canPerform(teacher, 'view_finance_amounts')).toBe(false);
  });
});

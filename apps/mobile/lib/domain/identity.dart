// Identity / Tenant / Membership scaffolding — mirror of web domain (parity).
// No final schema or RLS until Gee approves amended QOS-004.

enum TenantType { academy, independentTeacherWorkspace }

enum MembershipRole { academyAdmin, teacher, assistant, student, guardian }

class TenantMembership {
  const TenantMembership({
    required this.id,
    required this.personId,
    required this.tenantId,
    required this.role,
    this.branchScopeId,
    this.active = true,
  });

  final String id;
  final String personId;
  final String tenantId;
  final MembershipRole role;

  /// null = whole tenant; otherwise confined to this branch (same tenant).
  final String? branchScopeId;
  final bool active;
}

bool canAccessTenant(
  List<TenantMembership> memberships,
  String personId,
  String tenantId,
) =>
    memberships.any(
      (m) => m.personId == personId && m.tenantId == tenantId && m.active,
    );

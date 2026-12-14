# G2 — Role permissions, guardian retirement, chat, and dashboard metrics

This PR follows the owner's canonical G1–G9 breakdown from the project conversation “تقسيم مهام وِرد الأكاديمي”, which takes precedence over older OS workstream labels when they conflict.

## Canonical G2 scope
1. **Permissions and roles:** complete the student / teacher / admin role journeys; keep authorization role-aware; prove student-to-student and unassigned-teacher isolation wherever the repository's existing data/test harness can validate it.
2. **Guardian retirement:** guardian remains absent from the product UI and member provisioning. PR #35 already rejects guardian provisioning and removes the guardian-only provisioning branch; this PR verifies the end-to-end boundary and removes any remaining user-facing guardian routes or controls in this group.
3. **Chat:** validate and complete the student/teacher/admin chat navigation and conversation behavior, including empty states and responsive use. Chat composer remains directly available (not wrapped in a closed form disclosure).
4. **Dashboard metrics:** ensure student, teacher, and admin overview numbers are derived from their respective role-scoped records, render meaningful empty states, and do not expose another student's information.

## Acceptance gates
- Student, teacher, and admin browser journeys pass.
- Guardian provisioning is rejected and no guardian role is offered or routed in the app.
- Student A cannot see Student B's records/messages; teacher access is limited to assigned students; admin retains academy-wide access. Distinguish local policy-contract evidence from live Supabase/JWT evidence.
- Chat is usable from student and teacher roles and admin can inspect the intended admin conversation surface.
- Dashboard metrics are role-specific, data-backed, and responsive.
- CI green on the exact PR head; 390px screenshots reviewed for Arabic and English and all three roles; dark-mode evidence included.
- No deployment is triggered from this PR. Merge/deploy remains an explicit release gate after owner review.

## Explicit conflict resolution
- The canonical G1–G9 grouping defines G2 as permissions + guardian removal + chat + dashboard metrics. It supersedes older OS-206/OS-207 grouping labels where they imply a different group boundary.
- OS-206's live RLS migration/security-advisor/JWT validation remains a separate infrastructure/live-access gate if it requires Supabase project access. This PR must not claim live RLS proof without access to project `xcgyepborwglivrmyyto`.
- OS-207 typed-operation sync is G3 in the owner's G1–G9 sequence, not G2.
- No Supabase migration application, project mutation, environment change, or Cloudflare deployment is in scope.

## Preserved product constraints
Nُسك remains the UI/UX and dark-mode reference; app-bar order is profile photo → notifications → language; forms are closed by default except login and chat text; each disclosure button is named after its form; dashboard is real/data-backed; menu stays inside the viewport; guardian is retired; filters remain paused.

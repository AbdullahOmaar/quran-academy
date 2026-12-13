# OS-206 — permission audit and remaining security gate

Status: **identified, not yet remediated**. Do not mark OS-206 permission work Done until a role-scoped migration is generated, applied, and verified against the real Supabase project.

## Current finding

The current base schema has tenant-scoped policies, but several policies grant every active academy member the same read access. The predicate `private.is_academy_member(academy_id)` proves only that a user belongs to the academy; it does not prove that the user is the student, the assigned teacher, the linked guardian, or an admin for the row.

Examples in `supabase/schema.sql`:
- `members read learning records`, `members read assessments`, `members read sessions`, `members read attendance`, `members read postponements`, `members read teacher reviews`.
- `members read invoices`, `members read payments`, and `members read session credits`.
- `members read conversations` and `members read messages`.
- `members read students`, `members read teachers`, `members read guardians`, and `members read student guardians`.

There are also write policies that check academy membership and a caller-supplied actor ID but do not consistently verify the caller's role or relationship to the target student/session. For example, a member can attempt to insert an assessment or attendance row for another student in the same academy.

This is an object-level authorization gap (cross-student access inside one tenant), not a tenant-isolation failure. The current clean-database schema workflow can pass while this role-level issue remains.

## Required policy model

1. **Admin/owner:** academy-wide operational access; membership and account provisioning; finance and moderation.
2. **Teacher:** read only assigned students, groups, sessions, and their learning history; create attendance/assessments only for assigned students in eligible sessions; no finance access.
3. **Student:** read only their own schedule, attendance, recitation, assessment, invoices/payments, certificates, and postponement history; create only their own postponement/review submissions.
4. **Guardian:** read-only access only to students explicitly linked through `student_guardians`; no teacher/admin actions and no unrelated student or finance rows.
5. **Conversations/messages:** require the authenticated user to be a participant in the specific conversation; matching academy membership alone is insufficient.
6. **Every write:** bind actor identity to `auth.uid()`, validate the role and row relationship in the database, and prevent changing ownership/academy/student foreign keys on update.

Authorization must be derived from trusted database membership and relationship rows, never from `user_metadata` or client-supplied role labels.

## Verification required before closure

- Generate a new migration with the Supabase CLI, then update the canonical base schema to match it.
- Run Supabase security advisors after the migration.
- Test with two students, two teachers (one unrelated), one guardian linked to only one student, and one admin.
- Prove negative access: cross-student finance, records, sessions, attendance, assessments, messages, and guardian access must return no rows/403.
- Prove positive access for each role and ensure a teacher cannot create a record for an unassigned student.
- Apply the migration to the dedicated project and verify against live Auth/JWTs; local schema parsing alone is not enough.

## Environment blocker

The repository's dedicated Supabase project is not accessible through the currently connected Supabase account, so no migration can be applied and no live role-isolation test can be claimed. Keep this gate open until project access is restored.

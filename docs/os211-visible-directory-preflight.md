# OS-211 — visible academy directory preflight

Status: documentation-only review aid. This document does not certify the SQL function, RLS behavior, or live role visibility.

## Scope and source inspected

Canonical repository: `AbdullahOmaar/quran-academy`.

Reviewed migration on `main` at baseline `e763105f868d3dc6325c2a8b70b835100ee45b7a`:

- `supabase/migrations/20261214110000_os211_visible_academy_directory.sql`
- Function: `quran_academy.academy_visible_people(p_academy_id uuid)`

The migration defines a stable SQL `SECURITY DEFINER` function with an empty search path, revokes execution from `public` and `anon`, and grants execution to `authenticated`. Its query restricts results to active memberships in the requested academy and student/teacher roles. The row predicate allows academy admins, the row's own user, teachers assigned to a student, and students linked through a session to a teacher.

This is a source-level description only. It is not proof that the migration is applied to the intended hosted project or that the helper functions enforce the intended boundaries under real JWT claims.

## Required verification before calling OS-211 complete

Run only in a disposable/non-production test academy with owner-approved test identities. Do not create or modify live demo users or memberships for this checklist.

### Positive visibility matrix

| Authenticated actor | Expected rows |
|---|---|
| Academy admin | Active student and teacher directory rows for that academy |
| Teacher | Self plus only students assigned to that teacher, according to the existing assignment helper |
| Student | Self plus only teachers connected through that student's sessions |
| Unauthenticated / anon | Function execution denied |

For every returned row, verify stable person and user IDs, role, full name, active state, and role-appropriate optional fields. Do not infer that a missing student/teacher profile is an authorized row.

### Negative and isolation matrix

1. An authenticated user with no membership in academy A cannot enumerate academy A by supplying its UUID.
2. A member of academy A cannot obtain academy B rows by changing `p_academy_id`.
3. An inactive membership is never returned.
4. A student cannot enumerate other students or unrelated teachers.
5. A teacher cannot enumerate students not assigned to that teacher.
6. A user with a revoked/removed assignment loses visibility on the next request.
7. A role outside student/teacher/admin does not gain directory rows through this function.
8. A null, malformed, or unknown academy ID returns no rows or a safe validation error; it must not broaden scope.

Capture the authenticated actor's user ID, academy ID, request, returned row IDs, and expected-vs-actual result. Never include access tokens, passwords, or private profile data in committed evidence.

## Security review points

- Confirm `private.is_academy_admin`, `private.is_teacher_assigned`, and `private.is_student_self` are the intended trusted helpers and are safe when invoked from this definer function.
- Verify function ownership and grants in the target database; confirm the function owner cannot be abused through untrusted object resolution.
- Verify the empty `search_path` remains effective and every referenced object is schema-qualified.
- Confirm the function's caller context is correctly derived from `auth.uid()`; callers must not be able to impersonate another actor by supplying IDs.
- Review whether returning `bio` and `current_level` is appropriate for each role and directory surface. Minimize fields if the product does not need them.
- Confirm academy admin access is limited to the same academy passed to the function.
- Verify all table reads and helper-function behavior under real authenticated JWTs, not the SQL editor/service role.

## Evidence required

Attach evidence to the eventual implementation PR, tied to its exact head SHA:

- Migration application status and migration version in the intended project.
- Function definition, owner, grants, and helper-function definitions.
- Positive and negative matrix results for admin, teacher, student, anon, and cross-academy actors.
- At least one 390px Arabic RTL and English LTR capture of the directory for each authorized role.
- No horizontal overflow, no raw backend errors, and no unauthorized names/metadata in rendered results.
- A regression test proving that changing the requested academy UUID does not expand visibility.

Fixture screenshots and service-role SQL queries are not substitutes for authenticated JWT/RLS proof.

## UI/UX implementation guardrails

When the directory UI is implemented or reviewed:

- Reuse the existing academy people/list and profile components; do not rebuild a second directory surface.
- Use Nusuk as the interaction reference: compact app bar, clear role hierarchy, restrained cards, consistent spacing, and responsive mobile navigation while retaining Wird branding.
- Keep create/edit/invite forms in Bottom Sheets, closed by default. If a workflow becomes multi-step or crowded, use a dedicated page rather than a tall modal.
- Keep filters paused unless the owner explicitly reopens that scope.
- Do not add guardian visibility or broaden directory roles as part of OS-211 without an explicit owner decision.
- Never treat client-side filtering as an authorization boundary; the server function and database policy are authoritative.

## Current decision

**OS-211 remains unverified / not complete** until the authenticated positive and negative matrix passes against the intended project. This PR is a preparation checklist only. No migration was applied, no hosted data was changed, and no deployment was performed.


## Demo execution contract (390px first)

Use this sequence without changing demo identities, memberships, or hosted records:

1. Open the already-authenticated academy directory from the existing app navigation; do not create a parallel route or a new directory surface.
2. Record the actor role and academy context from the authenticated session. Do not accept a client-supplied user ID as the identity source.
3. Render only the server-returned rows. Do not synthesize fallback people, infer access from a cached list, or widen the result with client-side joins.
4. For each row, show only the minimum directory identity needed by the existing product: display name, role, and the existing active/inactive presentation when supplied. Do not expose `bio` or `current_level` by default merely because the function currently returns them; require an explicit product need and role-appropriate authorization review first.
5. A missing linked student/teacher profile must not be converted into a fabricated person card. Treat it as a data-integrity state and keep it out of the visible directory until resolved through an approved data workflow.
6. Keep the directory read-only for this demo. No invite, edit, deactivate, or membership mutation action is introduced by this preflight.
7. Verify Arabic RTL and English LTR at 390px, then desktop at 1440px. Check long Arabic names, long English names, empty results, loading, and denied/error states. No horizontal scrolling, clipped actions, or raw backend messages.

### Observable state and safe failure behavior

| State | Required presentation | Must not happen |
|---|---|---|
| Loading | Existing app loading treatment; preserve page context | Flashing fixture rows or stale cross-account data |
| Authorized rows | Compact existing people-list pattern; clear role label | Showing rows from another academy |
| Authorized empty result | Calm empty state scoped to the current academy | Suggesting that access is broken or exposing hidden counts |
| Unauthenticated / denied | Existing sign-in or access-denied path | Retrying with service-role credentials or bypassing the function |
| Network / server error | Non-sensitive retry message; retain no unauthorized cached rows | Displaying SQL, stack traces, tokens, or helper names |
| Incomplete linked profile | Omit the incomplete row and record a redacted diagnostic for owner review | Fabricating a name, role, or profile |

### Evidence record template

For each test, record only:

- test case ID and exact PR/head SHA;
- actor class (admin / teacher / student / anon), not personal credentials;
- academy fixture label (A / B), not a production UUID;
- request outcome (allowed / denied / empty / error);
- visible row count and redacted row identifiers;
- viewport, locale, and pass/fail;
- evidence provenance: `FIXTURE_ONLY`, `LIVE_AUTHENTICATED`, or `OWNER_BLOCKED`.

A `FIXTURE_ONLY` result proves presentation behavior only. A `LIVE_AUTHENTICATED` result requires an actual user JWT and the intended hosted project. If the owner has not supplied approved test identities or confirmed the target project, mark the case `OWNER_BLOCKED`; do not substitute a service-role query.

### Release gate

OS-211 can move from preflight to implementation only after the owner confirms the target project and disposable test identities, the function and helper definitions are reviewed, and the JWT positive/negative matrix is captured. Any mismatch in cross-academy isolation, revoked-assignment behavior, or profile-field exposure is a stop condition. This PR does not authorize a migration, policy change, deploy, or change to the live demo.

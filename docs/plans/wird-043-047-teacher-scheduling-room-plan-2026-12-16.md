# WIRD-043..047 — Teacher scheduling, recurrence, absence requests and class room

Date: 2026-12-16
Repository: AbdullahOmaar/quran-academy
Base: main 6b1911cb372c971d7c5ccb5cfaacd03b0e60d6de
Branch: feat/wird-043-047-teacher-scheduling-room-2026-12-16

## Baseline inspected before implementation

- `academies.timezone` already stores the academy IANA timezone.
- `teachers` has no independent timezone or weekly availability schedule.
- `sessions.starts_at/ends_at` are timestamptz; each session row belongs to one student and one teacher.
- Group scheduling currently fans one UI group occurrence out into multiple `session.schedule` offline operations. Client-side `hasScheduleConflict` is a preflight only; it cannot prevent concurrent conflicts.
- Postponement approval and the proposed-time collision check are currently local UI state.
- `SessionDetailPage` already calls `verifyAcademySessionMeetingJoin`; the server is authoritative for meeting-link disclosure and join eligibility.
- Existing responsive design primitives and the established Bottom Sheet/form disclosure patterns are the UI source of truth. Do not introduce a new visual system.

## Goal

Ship WIRD-043..047 as one cohesive scheduling and class-room batch on one branch/one PR. Keep the existing app, schema, offline operation architecture, and meeting verification. Do not create a parallel app or bypass the server.

## Implementation plan

### WIRD-043 — Teacher availability and time zones
- Add an optional teacher IANA timezone; inherit the academy timezone until explicitly set.
- Add weekly local-time availability windows with weekday, start/end, active state, and tenant/teacher ownership.
- Validate timezone names and time windows server-side.
- Let authorized teachers manage their own availability and academy admins manage any teacher's availability.
- Render the availability editor in an internally scrollable Bottom Sheet above the persistent mobile bottom navigation.

### WIRD-044 — Conflict prevention and alternatives
- Keep the current client conflict check as immediate feedback only.
- Add transaction-level database enforcement for overlapping teacher/student sessions, with advisory locks so concurrent requests cannot both pass.
- Support one group occurrence represented by multiple student rows through a shared occurrence/batch identity; rows in the same occurrence must not conflict with one another.
- Enforce configured teacher availability in the database. If no availability is configured, preserve existing scheduling behavior and show a clear “availability not configured” state rather than silently inventing working hours.
- Add a server-backed alternative-slot suggestion path. Suggestions are advisory; the final create/reschedule operation must revalidate atomically.

### WIRD-045 — Recurring sessions and safe bulk rescheduling
- Add a persisted session-series/occurrence relationship with explicit local timezone and recurrence dates.
- Create a series in one transaction: validate every occurrence and every student before inserting any row; any conflict rejects the whole batch.
- Bulk-reschedule only future planned occurrences. Validate the complete resulting schedule before commit; never partially move a series.
- Preserve completed, active, cancelled, and historical sessions.
- Make create/reschedule operations idempotent and record actor/time for audit.

### WIRD-046 — Absence, postponement and make-up requests
- Reuse the existing attendance and postponement concepts; persist student/guardian requests and admin review outcomes with audit fields.
- Allow requests and human review without automatically granting a make-up, changing package balances, charging/refunding money, or promising entitlement.
- Show the policy state as “قرار المالك مطلوب” until the owner approves the actual policy.
- Do not invent notice periods, cancellation windows, compensation quotas, fee rules, or refund rules.

### WIRD-047 — Class room before, during and after
- Extend the existing session detail experience into a clear room state: preparation, live session, and after-session summary.
- Reuse server-verified meeting eligibility and disclose the meeting URL only when the existing server RPC says the account is eligible.
- Before: schedule, teacher, students, preparation details, and a truthful waiting state.
- During: verified join action, session information, and the existing role-scoped attendance/learning actions.
- After: attendance, recitation/assessment, homework, and next-step summary from persisted records.
- Do not embed a new video provider or expose raw meeting URLs. Keep unavailable states designed, never raw errors.

## Files expected to change

- `docs/plans/wird-043-047-teacher-scheduling-room-plan-2026-12-16.md` (this plan)
- `supabase/migrations/<timestamp>_wird_043_047_teacher_scheduling_room.sql`
- `supabase/schema.sql`
- `supabase/tests/wird_043_047_scheduling_room_contract.sql`
- `.github/workflows/database-schema.yml`
- `apps/web/src/lib/sync.tsx`
- `apps/web/src/App.tsx`
- `apps/web/src/design-system.css`
- focused components under `apps/web/src/` only where they reduce complexity and reuse existing primitives
- `apps/web/scripts/wird-043-047-*.test.mjs`
- `apps/web/package.json`

## Validation and acceptance

1. `npm run build` and `npm run check` pass on the exact final branch head.
2. Clean-schema and ordered-migration CI pass; SQL contract tests cover RLS, tenant isolation, teacher/admin permissions, overlap rejection, same-occurrence grouping, recurrence atomicity/idempotency, and safe bulk rescheduling.
3. DST/timezone tests cover local wall-time conversion and academy fallback.
4. 390px Arabic/English checks cover teacher availability, scheduling, recurring series, absence request, and all three room phases; no horizontal overflow.
5. All forms remain Bottom Sheets with internal scroll above the fixed bottom bar; dense workflows use a dedicated page.
6. Live 390px verification is against the exact deployed main bundle after merge, not a preview or stale build.

## Owner decisions / blockers

- WIRD-046 policy is intentionally unconfigured until owner approval: notice/cancellation deadlines, make-up eligibility and quota, expiry, and any financial consequence.
- No new secrets or external paid services are required. Existing meeting provider configuration remains unchanged.
- No live database mutation, secret rotation, or external service setup is included in this branch.
- Any required owner-only action is recorded and the independently executable work continues.

## Scope guard

One branch and one PR for WIRD-043..047. Do not open a second branch. Do not delete, archive, or create a repository/project. No public-web research, Browser Use, or TinyFish.
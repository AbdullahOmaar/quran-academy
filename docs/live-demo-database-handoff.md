# Live demo database handoff

## Current source-of-truth state

- Canonical repo: `AbdullahOmaar/quran-academy`.
- Intended Supabase project ref: `xcgyepborwglivrmyyto`.
- The connected Supabase integration currently lists only unrelated projects; it does not expose this project. Do not run SQL against another project.
- The migrations already define `academy_memberships`, `homework_assignments`, `memorization_contests`, `memorization_contest_entries`, and `academy_notifications`. The app uses `memorization_contest_entries` (not `learning_contest_entries`). Missing tables on the target therefore indicate an unapplied/partial migration chain or a different schema/project, not a missing feature migration.
- `20261214030000_fix_notification_table_grants.sql` already grants authenticated SELECT/INSERT on the notification tables. A new reconciliation migration adds explicit schema/table grants for the live role routes and checks prerequisites.
- The `quran_academy` schema must also be enabled in Supabase Dashboard → Project Settings → API → Exposed schemas. SQL table grants do not add a schema to PostgREST's exposed-schema allowlist. A 403 must be diagnosed from its exact response body before assuming it is only a GRANT issue.

## Safe execution order after the correct project connection arrives

1. Confirm project ref is exactly `xcgyepborwglivrmyyto` and status is healthy.
2. Read current migration history and inventory the `quran_academy` schema. Do not baseline or mark migrations applied without proving their DDL exists.
3. Enable `quran_academy` in the Data API exposed-schema setting; keep `private` unexposed.
4. Apply the ordered migrations in `supabase/migrations/` through `scripts/apply-migrations.py` / the opt-in migration workflow. Do not apply the clean bootstrap over an existing partial schema without reviewing drift.
5. Run `supabase/tests/demo_api_privileges_contract.sql` and the existing notification/RLS/OS-207 contracts.
6. Capture the exact PostgREST response for notifications. Confirm authenticated user JWT, academy membership, schema exposure, table privilege, and RLS policy independently.
7. Only then run the owner-configured seed template below. It requires existing Auth users, profiles, and active academy memberships for owner/admin, teacher, and student; it does not create users or change roles.
8. Configure Pages with the dedicated project's URL, publishable key, `VITE_SUPABASE_DB_SCHEMA=quran_academy`, and the real academy UUID. Never expose service-role credentials to the browser.

## Owner-configured seed

`supabase/seed/demo-academy.template.sql` is a guarded psql template. Supply real UUIDs and a future session window only after confirming the actual accounts and approving the demo data. It creates at most one teacher row, one student row, one halaqa, one enrollment, and one planned session, idempotently. It does not create Auth users, profiles, memberships, guardian access, or fake historical attendance/recitation/payment data.

Example invocation shape (replace every placeholder with owner-verified values; do not run this example literally):

```sh
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 \
  -v academy_id="<real-academy-uuid>" \
  -v admin_user_id="<existing-owner-or-admin-auth-uuid>" \
  -v teacher_user_id="<existing-active-teacher-auth-uuid>" \
  -v student_user_id="<existing-active-student-auth-uuid>" \
  -v halaqa_name="<approved-group-name>" \
  -v session_title="<approved-session-title>" \
  -v session_starts_at="<future-ISO-8601>" \
  -v session_ends_at="<future-ISO-8601>" \
  -v session_operation_id="<stable-owner-generated-uuid>" \
  -f supabase/seed/demo-academy.template.sql
```

## 390px evidence boundary

The CI artifact proves local-preview role journeys and 390px Arabic/English + light/dark route coverage. It is not authenticated live data proof. Live role screenshots must be captured only after the real project is connected, migrations and seed are verified, Pages env vars point to that project, and owner-approved demo credentials are available through GitHub secrets. Never fabricate credentials or report synthetic fixture screenshots as live-user evidence.

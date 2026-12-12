# Wird Academy database foundation

This is a clean schema for Wird Academy. It selectively models product requirements and is not a fork of Mister's historical database.

## Apply target
Apply `schema.sql` only to a dedicated Supabase project created for Wird Academy. No active Wird Academy Supabase project is currently connected to this workspace, so the schema has not been applied to any database. Do not reuse the unrelated inactive projects visible in the connected account.

## Domains
- Identity and tenancy: academies, branches, profiles, academy memberships, students, teachers, guardians, halaqat and enrollments.
- Quran engine: riwayat catalogue, canonical surah/ayah identifiers and riwayah-specific text slots. Hafs is the Phase 1 default; verified Quran text is seeded separately.
- Learning: append-oriented learning records, recitation assessments, assessment errors and explicit approval metadata.
- Operations: sessions, attendance, postponement requests, conversations/messages and idempotent offline operation records.
- Reviews: teacher assessment of student performance and student reviews of completed teaching sessions.
- Finance: plans, subscriptions, invoices, payments and session-credit ledger.
- Governance: tenant-scoped RLS, pending approvals and audit logs.

## Security and behavior
- Tenant key: `academy_id` on every academy-owned row.
- Role grants live in `academy_memberships`, never user-editable JWT metadata.
- RLS is enabled on every table in the public schema. Membership predicates are isolated in a non-exposed private schema and require `auth.uid()`.
- No anonymous access. Service-role credentials must remain server-side.
- Sessions use planned/active/completed/cancelled; attendance uses present/absent/late/excused.
- Attendance is never auto-marked present. Teachers record each student's status.
- Student/guardian learning submissions remain pending until approval.
- Offline writes use `client_operation_id` for idempotency and conflict review.
- No public teacher discovery, student self-booking, or self-sign-up.

## Current integration status
The web UI currently persists sessions, assessments, reviews and postponement requests in browser local storage as a demo workflow. It is not yet writing to Supabase. Connect a dedicated Wird Supabase project and apply the schema before treating those operations as server-persisted production data.

The database schema CI job applies this SQL to a clean PostgreSQL 17 instance and checks that all public tables have RLS enabled.


## Browser sync outbox (Phase 1)
The web client now records changed local domains in an idempotent browser outbox and, when configured, uploads snapshots to `offline_operations` using the authenticated user's session and the publishable key. It never embeds a service-role key. Configure `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_DB_SCHEMA`, and `VITE_ACADEMY_ID` in the Pages build environment.

**Important boundary:** this is a durable sync inbox, not yet a domain-table replay worker. A trusted server-side worker must validate each `ui_state_snapshot` operation and apply it to the normalized academy tables. Until real Supabase Auth accounts, the target schema, RLS membership, and that worker are deployed and verified, the demo login remains local-only and must not be treated as production persistence. The SQL draft currently qualifies tables under `public`; set the schema variable only to the schema that has actually been migrated and exposed in Supabase.

# Wird Academy database foundation

This is the canonical clean-install schema for Wird Academy. It selectively models the academy product; it is not a fork of Mister's historical database.

## Target and installation

- Dedicated Supabase project reference: **not verified in the connected account**. Do not connect, migrate, or deploy until the owner confirms the project reference and academy ID from the correct project.
- Application schema: `quran_academy` (not `public`).
- Apply the versioned SQL in `migrations/` to the dedicated project only. `schema.sql` is the canonical bootstrap copy used by CI.
- In Supabase Dashboard → Project Settings → API → Exposed schemas, add `quran_academy`. Keep `private` unexposed.
- The schema has not yet been applied to the live project because the currently connected Supabase integration does not grant access to project `qkwdyqocazwhojpyifbv`. Do not use unrelated inactive projects visible in the connected account.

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
- Application and Quran catalogue tables live in `quran_academy`; membership helper functions live in non-exposed `private`.
- RLS is enabled on every table in `quran_academy`. Membership predicates require a real `auth.uid()`.
- Anonymous access is revoked; authenticated users receive schema/table access. Service-role credentials must remain server-side.
- Sessions use planned/active/completed/cancelled; attendance uses present/absent/late/excused.
- Attendance is never auto-marked present. Teachers record each student's status.
- Student/guardian learning submissions remain pending until approval.
- Offline writes use `client_operation_id` for idempotency and conflict review.
- No public teacher discovery, student self-booking, or self-sign-up.

## Current integration boundary

The web UI still persists much of its demo workflow in browser local storage. The legacy browser outbox still supports authenticated `ui_state_snapshot` envelopes for backward compatibility. New writes use versioned `session.schedule`, `attendance.mark`, and `recitation.submit` operations. A trusted Edge Function calls the service-role-only `quran_academy.claim_offline_operations`, `quran_academy.apply_claimed_academy_operation`, and retry RPCs to claim and apply those commands transactionally; an inbox insert alone is never considered applied. A trusted server-side worker must validate and apply those operations before calling the product fully synchronized. Until real Supabase Auth accounts, this schema, tenant membership/RLS, and the worker are deployed and verified, demo login and local state must not be treated as production persistence.

Configure these Cloudflare Pages build variables with the dedicated project's values:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_DB_SCHEMA=quran_academy`
- `VITE_ACADEMY_ID`

Never put a service-role key in the browser.

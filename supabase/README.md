# Wird Academy database foundation

This is a clean schema for the Wird Academy product, not a fork of Mister's historical database.

## Apply target
Apply `schema.sql` only to a dedicated Supabase project created for Wird Academy. The currently connected Supabase organizations do not expose an active Wird Academy project, so this repository commit does not apply SQL to any other app or database.

## Design decisions
- Tenant key: `academy_id` on every academy-owned row.
- Identity: Supabase Auth user IDs are referenced by `profiles.id`; role grants live in `academy_memberships`, never user-editable metadata.
- Tenant isolation: RLS enabled on every public table. Membership checks use active membership rows.
- Quran: canonical surah/ayah keys and a `riwayat` catalogue; Hafs is the Phase 1 default while the schema supports multiple riwayat.
- Learning history: learning records and recitation assessments are append-oriented records with explicit approval fields and audit events.
- Sessions: planned/active/completed/cancelled; attendance present/absent/late/excused.
- Operations: postponement requests, teacher reviews, approval queue, audit log, and idempotent offline operation IDs.
- No public teacher discovery, student self-booking, self-sign-up, or public profile surface.

## Important
Seed Quran surah/ayah source data separately from this structural schema. Do not insert placeholder ayah text. Restrict administrative provisioning to a trusted server-side workflow; browser clients must never receive a service-role key. Review role-level row visibility before production rollout.

# WIRD-021 / WIRD-052 — private Storage isolation CI proof

Repository: `AbdullahOmaar/quran-academy`
Base SHA: `c1c23617e38d904a883da4bedf0fada5e9fb488d`
Execution branch: `test/wird-021-052-storage-rls-ci`
Related open gate: G1 / Issue #52 (cross-tenant and private Storage negative proof).
PR #200 is reserved docs-only and is strictly out of scope.

## Preflight audit

- Current main already defines a private `profile-media` bucket and per-auth-user folder policies for select/insert/update/delete in `supabase/schema.sql` and the ordered profile media migration.
- Current main already defines a private `homework-private` bucket and assignment-scoped Storage object policies in `supabase/schema.sql` and the WIRD-048..052 migration.
- The WIRD-048..052 SQL contract currently checks the normalized `homework_attachments` table policies, but does not execute Storage object RLS behavior.
- The database CI creates only PostgreSQL/auth fixtures; it does not create the `storage.buckets` / `storage.objects` tables or `storage.foldername(name)` helper. Consequently the migrations' intentional optional-Storage branches are skipped in disposable CI.
- Issue #52 explicitly lists cross-tenant RLS/Storage negative proof as an outstanding gate. The live hosted negative tests remain owner-authorized; this batch can safely strengthen only disposable PostgreSQL CI.

## Selected implementation

Add a minimal test-only Supabase Storage schema fixture and executable RLS behavior tests for both private buckets. Run the same test against:
1. clean bootstrap `supabase/schema.sql`, and
2. a fresh database after every ordered migration has been applied.

Exercise:
- private bucket metadata, configured byte limits and allowed MIME types;
- profile-media user A can read/write/update/delete only their own first path segment; user B, admin, and anon cannot access A's object;
- homework-private student can insert/read/delete only an object whose academy/student/assignment path resolves to their active assignment;
- assigned teacher can read only assigned student homework objects; unassigned teacher cannot read them;
- admin can read academy homework attachments;
- another student and a different academy cannot enumerate or write the target student's object;
- closed/cancelled assignments cannot accept new uploads;
- no public/anonymous access and no privilege escalation by path manipulation.

The test fixture models only the Storage table columns and foldername helper used by the actual policies; it is not a replacement for Supabase Storage service behavior or a production upload/download test.

## Files expected

- `supabase/tests/storage_schema_fixture.sql` — disposable-only storage schema/helper/grants.
- `supabase/tests/storage_rls_behavior.sql` — seeded role/tenant/path isolation assertions.
- `.github/workflows/database-schema.yml` — install fixture before bootstrap and ordered migrations; execute the behavior test after its role/assignment seeds in both databases.
- `docs/evidence/wird-021-052-storage-rls-ci-2026-12-17.md` — exact-head results and honest live limitations.

No production migration is added or applied. No existing RLS policy is broadened. No hosted Supabase table, bucket, object, secret, function, account, or environment is changed.

## Validation

- Run database schema workflow on the exact PR head: bootstrap schema + Storage RLS behavior test; complete ordered migration chain + same behavior test.
- Run full TypeScript/build CI as repository gate; ensure the unchanged 390px responsive suite remains green.
- Merge only if all required exact-head checks pass; if red, fix on this branch.
- Confirm automatic Cloudflare Pages deploy for the merge SHA and run the public 390px live verification workflow. No manual deployment.
- Update #52 and #221 with evidence and distinguish disposable Storage RLS behavior from hosted Storage API upload/download.

## BLOCKED-OWNER (remain explicit)

- Real hosted two-account Storage upload/download and cross-tenant negative proof still requires owner-authorized independent accounts and project access.
- `OS207_WORKER_SECRET` and Worker HTTP invocation/retry remain separate owner blockers.
- Six `LIVE_DEMO_*` credentials remain required for authenticated role journeys.
- Production migration changes, including the atomic postponement migration, are not authorized by this batch.
- WIRD-025..027, pricing/package activation, and PR #200 sharing remain owner decisions.

## UI/UX and release constraints

No user-facing screen or form is changed in this security/CI-only batch. Existing Nُسك reference, Bottom Sheet geometry, visible bottom navigation, dedicated crowded pages, and admin-managed dynamic pricing remain untouched. Do not introduce literal prices or package data.

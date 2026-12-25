# WIRD-22 exact-head 404 investigation — 2026-12-25

## Final-head CI result

Head: `def0048bb3174725143162e05da67d1f74efd9fa` (PR #374).

- `validate`: SUCCESS
- `GitGuardian Security Checks`: SUCCESS
- `build` run `51685805799`: SUCCESS
- `build` run `51685806255`: SUCCESS
- `live-production-qa` run `51685805745`: FAILURE
- Failed step: `Verify WIRD-22 against candidate PR preview without saving`.
- Exact failure: authenticated GET `/rest/v1/teacher_availability` returned HTTP 404. The step issued GET only; no POST/PUT/PATCH/DELETE.

## Source and schema audit (read-only)

1. `apps/web/src/lib/teacher-availability.ts` resolves the teacher row, then reads `teacher_availability` using the configured Supabase client. The application query is a normal PostgREST table read; there is no alternate endpoint or source-side fallback that can return the persisted availability rows.
2. `apps/web/src/lib/sync.tsx` creates the Supabase client with `db: { schema: config.schema }`. The same module's profile-media client uses `VITE_SUPABASE_DB_SCHEMA`. The Supabase README specifies `VITE_SUPABASE_DB_SCHEMA=quran_academy`.
3. The migration `supabase/migrations/20261216030000_wird_043_045_teacher_availability_and_atomic_conflicts.sql` exists on this head. It creates `quran_academy.teacher_availability`, enables RLS, adds member/teacher-admin policies, and grants authenticated CRUD privileges.
4. The canonical `supabase/schema.sql` also contains the table, RLS policies, and grants.
5. `supabase/README.md` states that the dedicated Supabase project reference is not verified in the connected account, instructs the owner to expose `quran_academy` in Project Settings → API → Exposed schemas, and records that the schema has not yet been applied to the live project because the connected integration lacks access to the project reference documented there.

## Root-cause boundary and owner action

This is not a fixable application-source defect based on current evidence. The app is already querying the configured `quran_academy` schema, and both the migration and canonical schema define the exact table. A PostgREST 404 at that endpoint is consistent with the target project's table migration not being applied or the schema not being exposed/refreshed. The available evidence cannot distinguish those two production configuration states.

Do not add a client fallback, fake a successful GET, weaken the assertion, change schemas/RLS, or write to production. The owner must first confirm the exact Supabase project reference behind the live `VITE_SUPABASE_URL`, then verify that the migration is applied and `quran_academy` is in Exposed schemas (and refresh the PostgREST schema cache if required). No project reference is inferred from the README's unverified historical value.

## WIRD classification and 29-item map (supersedes earlier 18/8/3 summary)

- WIRD-14: PARTIAL — authenticated role routes pass at 390/1440; full natural loading/empty/error state coverage is not established.
- WIRD-17: PARTIAL / BLOCKED-OWNER — no owner-assigned real teacher session was visible; no session was created.
- WIRD-22: PARTIAL / BLOCKED — identity/profile lookup now passes and the authenticated availability GET is emitted, but the endpoint returns 404; no writes occurred.
- WIRD-28: PARTIAL — 36 role/theme/state captures pass, but loading/error rely on read-only client-side fault injection and do not prove natural backend states.

29-item map:
- Proven: 17 — #01, #03, #04, #05, #08, #09, #12, #13, #15, #19, #20, #21, #23, #24, #26, #27, #29.
- Partial: 9 — #06, #07, #10, #11, #14, #17, #18, #22, #28.
- Blocked: 3 — #02, #16, #25.

The earlier 18 proven / 8 partial / 3 blocked count included #22 as proven from source-contract evidence. The exact-head authenticated GET 404 supersedes that evidence for runtime availability and moves #22 from proven to partial. No other item changes. Nusuk remains `parityStatus=not_signed_off`.

## Safety and disposition

No production writes, deletes, uploads, migrations, schema/RLS/RPC changes, or secret changes were performed. PR #200 was not touched. PR #374 must remain unmerged until the owner confirms the correct target project, applies/exposes the existing schema as appropriate, and a new exact-head live run proves authenticated GET 200 plus local-only draft/reload baseline and zero writes.

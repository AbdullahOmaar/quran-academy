# G1 closeout — localization and OS-207 runtime proof (2026-12-17)

Repository: `AbdullahOmaar/quran-academy`
Base SHA: `e7c531bee7cb2062ce853b09f1af55fae8664264`
Execution branch: `feat/g1-closeout-localization-worker-390`
PR #200 is explicitly out of scope and must remain untouched.

## Preflight findings

- PR #208 is merged and the production Pages deployment and public 390px bundle parity are successful.
- Issue #36 remains open. The current localization matrix covers 31 student/teacher/admin routes at 390px, Arabic/English, light/dark (124 captures), with a committed Arabic-content classification allowlist. This batch must inspect the exact current-head artifact and repair only visible untranslated UI or layout defects, not translate learner-entered content, Quran references, names, or user data.
- Issue #52 remains open. The canonical schema already contains server-side teacher-assignment authorization for `session.schedule`; `supabase/tests/os207_operation_authorization.sql` includes assigned and unassigned teacher cases. The ordered migration chain and local queue/lease tests are separate from live worker HTTP proof.
- The Edge Function requires `OS207_WORKER_SECRET` (minimum 32 bytes). No connected secure secret setter or authorized live invocation is available. Do not request or expose the secret in chat or CI.
- Six `LIVE_DEMO_*` credentials are absent; fixture tests must never be represented as authenticated production role evidence.
- Existing automatic Cloudflare Pages deployment remains enabled.

## Goal

Close every safe, source-level and disposable-CI gap in G1e localization and G1 OS-207 queue authorization/operation handling, then refresh evidence. Keep #36 and #52 open while owner-controlled runtime prerequisites remain blocked.

## Work packages

### G1e — app-wide localization and responsive proof
1. Run the existing complete 390px matrix across all defined student, teacher, and admin routes, Arabic/English, light/dark.
2. Review the generated localization audit and representative screenshots. Classify Arabic text only when it is Quranic content, proper identity, user-authored content, or a documented data value; repair any static untranslated UI copy.
3. Verify no missing translation keys, unclassified Arabic UI, horizontal overflow, clipped controls, open-by-default forms, or browser runtime errors.
4. Preserve the existing Nusk-derived shell, app-bar order, dark-mode tokens, and current navigation.

### G1 — OS-207 safe runtime foundations
1. Re-check parity between `supabase/schema.sql` and the ordered migration chain for the server-side teacher-assignment guard.
2. Keep positive assigned-teacher and negative unassigned/withdrawn-enrollment authorization tests in the disposable PostgreSQL workflow.
3. Re-run clean-schema, ordered-migration, RLS, service-role queue permissions, retry/lease, and concurrent-claim checks.
4. Verify worker handler auth ordering and typed outbox status semantics through local contract tests. Do not invoke the deployed worker without the owner-managed secret.
5. Record two-device read-after-write and live worker HTTP/retry as NOT PROVEN until separate authenticated devices and the secret are configured by the owner.

## Files in scope (only if a reproducible gap is found)

- `apps/web/src/App.tsx`, `apps/web/src/i18n.ts`, `apps/web/scripts/localization-matrix.mjs`, `apps/web/scripts/localization-visible-arabic-allowlist.json`
- `supabase/schema.sql`, the matching ordered migration, `supabase/tests/os207_operation_authorization.sql`
- Existing worker/outbox contract tests and CI workflow only where the current checks omit a real regression assertion
- `docs/evidence/` for exact-head localization and worker blocker evidence

No schema/data migration to the hosted Supabase project, Edge Function deployment, secret change, account creation, customer-data mutation, price activation, or pricing edits are authorized.

## Validation and acceptance

- `npm run build` and full `npm run check` on the exact PR head.
- Database workflow passes clean schema, ordered migrations, RLS, queue permission, retry/lease, concurrent claim, and assigned/unassigned teacher authorization.
- GitGuardian passes on the exact PR head.
- The 390px role matrix and localization audit artifact are generated and reviewed; fixtures are clearly labeled as local/demo evidence.
- Merge only the exact green head. Automatic Cloudflare Pages deployment must remain enabled.
- After merge, verify deployment success, exact live bundle parity, and public 390px Arabic/English shell. Authenticated role routes remain BLOCKED-OWNER until the six demo secrets exist.

## BLOCKED-OWNER — عبدالله عمر (مالك المنتج)

- `OS207_WORKER_SECRET`: configure directly in the secure Supabase Edge Function secret manager; never paste it into Git, CI logs, issue comments, or chat.
- Six authenticated demo secrets: `LIVE_DEMO_STUDENT_EMAIL`, `LIVE_DEMO_STUDENT_PASSWORD`, `LIVE_DEMO_TEACHER_EMAIL`, `LIVE_DEMO_TEACHER_PASSWORD`, `LIVE_DEMO_ADMIN_EMAIL`, `LIVE_DEMO_ADMIN_PASSWORD`.
- Two independent authenticated devices/sessions are required for real read-after-write/offline recovery proof.
- These owner gates do not block safe code review, local tests, CI, documentation, merge, automatic Pages deployment, or public 390px verification.

## Non-negotiable constraints

One execution branch until merge/closure; no parallel writer. PR #200 is untouched. No web/Browser Use/TinyFish. No guessed Quran text or license. No financial activation. No raw errors for unavailable features; use designed “قريبًا” states. Keep Bottom Sheets above the persistent bottom navigation with internal scrolling; crowded workflows remain full pages. Nusk remains the UI/UX reference.

# G1 closeout after PR #301 — localization, learning-loop and privacy evidence

Repository: `AbdullahOmaar/quran-academy`
Base SHA: `af60b6df679843f95db10d59ff356d00321c32d3`
Execution branch: `feat/g1-closeout-post301-2026-12-20`
Related issues: #36, #52, #221
PR #200 is explicitly out of scope and must remain untouched.

## Verified baseline — do not repeat

- PR #301 merged successfully at `af60b6df679843f95db10d59ff356d00321c32d3`.
- Cloudflare Pages production deployment run `50550173308` completed SUCCESS. Production bundle: `/assets/index-DMjE2B0A.js`.
- Post-deploy role/Mushaf verification run `50550463469` completed SUCCESS; artifact `17334483674`.
- Live student, teacher and admin role captures passed at 390px and 1440px; all visible routes and Bottom Sheets passed at both widths.
- The live workflow scheduled one fresh authenticated proof class and verified attendance, recitation assessment, homework assignment, and student RLS readback. Independent teacher/student Quran word sync persisted after reload and recovered after student offline/reconnect.
- Main TypeScript build run `50550173284` completed SUCCESS, including full student→teacher→admin journey, WCAG 2.1 A/AA, 390px Arabic/English × light/dark, 1440px desktop roles/drawer geometry, and artifact upload `17335157640`.
- Issue #269 was closed with the exact live route and drawer evidence.
- The live proof's teacher `start lesson` action remains the deliberate “قريبًا” state. Do not turn it into a raw error or claim that lesson start is implemented.
- The live pricing probe was an unchanged-value round trip only; no price or package value was changed.
- The fresh proof class and linked attendance/assessment/homework rows were created by the existing live-verification workflow and left intact. Do not delete them without owner approval.

## Current exact-head findings

### #36 — localization
- The 31-route matrix covers student (10), teacher (8), and admin (13) routes at 390px, Arabic/English, light/dark (124 captures). It reports zero unclassified Arabic fragments in English routes.
- The reviewed Arabic allowlist classifies sample learner/teacher content, Quran references, names, group names, avatar initials and localized symbols. Do not translate these as if they were static UI.
- The artifact also exposes an actual UI leak: the learning panel renders internal owner-gate notes referencing WIRD-051 provider, cost, consent, retention, text source and riwayah decisions to customer roles. Remove those internal governance notes from the customer UI; keep the useful user-facing statements about manual teacher review, no external audio upload, and saved-position recovery.
- Extend the matrix/contract to fail if owner-only governance identifiers or notes appear on any student, teacher or admin route in either language.

### #52 — OS-207 and normalized privacy
- The server-side teacher-assignment guard already exists in `supabase/schema.sql` and ordered migration `20261214020000_os209_meeting_provider.sql`.
- Positive assigned-teacher and negative unassigned/withdrawn-enrollment SQL cases already exist in `supabase/tests/os207_operation_authorization.sql`. Do not duplicate or weaken this guard.
- The disposable PostgreSQL workflow already runs clean schema, ordered migrations, tenant RLS, queue permission, retry/lease, concurrent claim and operation authorization checks. Its lightweight Postgres fixture does not currently create `storage.objects`, so profile-media/homework Storage policies are skipped; add a disposable Storage fixture and behavioral isolation tests.
- `wird_025_027_learning_progress_contract.sql` proves students cannot read private teacher notes, but does not yet prove assigned-teacher positive access, cross-teacher denial, and admin access as a complete behavioral matrix. Extend the existing fixture rather than adding a parallel harness.
- The live authenticated class/attendance/assessment/homework flow is proven. The live Quran word-position sync is a separate Realtime proof; do not relabel it as normalized OS-207 two-device read-after-write.
- Direct HTTP authentication of the deployed `process-offline-operations` Edge Function, HTTP-triggered retry/lease evidence, and two-device normalized-data read-after-write remain NOT PROVEN. The owner-managed `OS207_WORKER_SECRET` must not be read, pasted, rotated, added to CI, or invoked by this branch.

### WIRD-048..052 learning loop
- Source contracts already cover error creation, learner-safe feedback, separate private notes, timezone conversion, derived daily exercise, teacher approval and the existing homework submission path.
- The current daily-exercise contract is source-level; the current live class proof covers ordinary homework assignment/readback but does not separately prove the complete “last mistake → derived daily exercise → teacher assignment → student completion” journey.
- Add a local seeded Playwright journey for the error notebook and daily exercise. Verify student sees learner-safe feedback but never private teacher notes; teacher/admin scope remains assigned/authorized. Verify the derived exercise uses the existing homework lifecycle and student completion path.
- Run this only against local seeded fixtures; do not add more production rows.

## One-branch work plan

1. **Localization/privacy copy:** remove WIRD-051 owner-gate copy from `LearningLoopPanel.tsx`; retain concise customer-safe manual-review and reconnect messaging. Add a regression assertion that the internal note cannot reappear in any role/language route.
2. **Error notebook behavioral RLS:** extend the existing WIRD-025..027 disposable SQL fixture to assert student denial, assigned-teacher visibility, other-teacher denial, and admin visibility for private teacher notes.
3. **Storage isolation:** add a minimal disposable `storage.buckets`, `storage.objects`, and `storage.foldername` fixture to the database workflow before clean schema/migration application. Add tests for profile-media own-UID-folder read/insert/update/delete and homework-private tenant/student/assignment scoping. Exercise both clean `schema.sql` and the ordered migration chain.
4. **Daily exercise and error notebook UI journey:** add a focused local Playwright scenario that creates a recitation error, confirms the private note is hidden from the student, derives a daily exercise from repeat errors/correction plan, assigns through existing homework service, and verifies student submission/completion. Keep forms in the existing Nusuk-style Bottom Sheet with persistent bottom navigation and internal scroll.
5. **Evidence refresh:** update `docs/evidence/` with exact PR-head checks, SQL results, localization artifact classification, and remaining owner gates. Keep #36 and #52 open until their owner-controlled live acceptance requirements are directly proven.

## Explicit non-goals / owner gates

- No hosted Supabase migration, schema, row, Storage object, account, auth credential, Edge Function, Worker, or secret changes.
- No direct Edge Function HTTP invocation; do not request or expose `OS207_WORKER_SECRET`.
- No customer pricing/package activation or value changes.
- No Quran text, word segmentation, riwayah, corpus, license, or redistribution changes.
- No deletion of the production proof class or its linked rows.
- Do not touch PR #200 or create a parallel repository/branch for this same workstream.
- Nusk remains the UI/UX reference. Preserve current app-bar/navigation behavior, dark mode, Arabic RTL/English LTR, and the persistent bottom navigation.
- Unready features must show a designed “قريبًا” state, never a raw error.

## Validation / merge gates

- `npm run build` and the full `npm run check` on the exact branch head.
- Database schema workflow passes on both clean schema and ordered migrations, including private-note and Storage RLS behavioral tests.
- GitGuardian passes on the exact head.
- Localization audit has zero unclassified static UI fragments; user data/Quran references/names remain explicitly classified, and owner-only governance notes are absent.
- Local seeded error-notebook/daily-exercise student→teacher→admin journey passes at 390px; Bottom Sheet and navigation geometry remain valid.
- Live production verification is observational only; no additional production writes are part of this branch.
- Merge only the exact all-green head. Keep automatic Cloudflare Pages deployment enabled and verify the resulting live bundle after merge.

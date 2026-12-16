# WIRD-033..037 — Security hardening batch 2 plan

Date: 2026-12-16
Repository: `AbdullahOmaar/quran-academy`
Branch: `security/wird-033-037-adversarial-access-2026-12-16`
Base: `fa8f7b2522771114e25a04098113d369e0804caf`

## Goal

Complete one grouped security pass over student/teacher authorization, meeting-link release, private profile media, the offline-sync worker boundary, and secret/permission exposure. Preserve the existing Wird/Nusuk UI system; this batch is backend/security and contract coverage, not a visual redesign.

## Findings before implementation

- **WIRD-033 — JWT/RLS:** OS-206 role-scoped predicates and RLS policies already exist in `20261213015000_os206_role_scoped_rls.sql`. The current `os206_rls_contract.sql` checks policy presence and helper functions, not adversarial requests under multiple authenticated identities. OS-207 fixtures already seed an assigned teacher, another teacher, a student, an unrelated student, and an academy admin.
- **WIRD-034 — meeting link:** `academy_session_meeting_join_eligibility` exists, is executable by `authenticated` only, and checks exact active student/teacher membership plus server-time eligibility. `verifyAcademySessionMeetingJoin` calls the RPC; lesson detail uses the verified `joinUrl`, not the raw session URL. SQL and UI contract tests already exist; verify and strengthen edge cases rather than duplicating the implementation.
- **WIRD-035 — Storage:** `profile-media` is configured private with 3 MiB/type limits and own-UID-folder read/insert/update/delete policies. Upload/load helpers use `auth.getUser()`, persist object paths, and call `createSignedUrl` with a one-hour expiry on each load. Missing evidence is an automated policy/renewal contract plus a two-account live negative test; no live account credentials will be fabricated.
- **WIRD-036 — Worker:** `process-offline-operations` already rejects non-POST, requires `OS207_WORKER_SECRET` (minimum 32 bytes), checks the header before constructing a service-role client, and has SQL queue/retry tests. The secret is owner-managed and not available through the connected secure tool surface. Do all code/CI checks possible; do not set, request in chat, or expose the secret. Live HTTP invocation, authenticated retry, and two-device proof remain explicitly owner-gated.
- **WIRD-037 — secrets/permissions:** perform a source-level scan for privileged credentials in browser-delivered files, review Edge Function privilege boundaries and grants, and record any owner-only configuration gaps. Never print secret values in logs or evidence.

## Single implementation plan

1. **WIRD-033 — adversarial RLS test**
   - Add `supabase/tests/wird_033_adversarial_rls.sql`, using the existing disposable OS-207 fixtures.
   - Run as `authenticated` with a student's valid `sub` and hostile `user_metadata.role=admin` / forged academy metadata; prove the student can read only their own student/session records.
   - Run as an assigned teacher with forged admin metadata; prove assigned-student visibility and denial for an unassigned student. Verify an unrelated student cannot read another student's records.
   - Keep authorization sourced from `auth.uid()` and database memberships/assignments, not mutable user metadata. Do not weaken existing policies to make tests pass.
   - Wire the SQL test into both clean-schema and ordered-migration validation paths.

2. **WIRD-034 — server-to-UI meeting link**
   - Add/extend contract assertions for the RPC call, no direct `meeting_url` select/fallback, and rendering only a non-null verified `joinUrl`.
   - Retain SQL cases for assigned student/teacher, unassigned teacher, unrelated student, admin, timing window, cancelled session, and provider/host mismatch.
   - No raw meeting URL in client state before server eligibility is confirmed.

3. **WIRD-035 — private Storage and URL renewal**
   - Add contract tests for private bucket configuration, per-UID object path policies for all four operations, MIME/size limits, and path-only persistence.
   - Verify each account-media load obtains a fresh short-lived signed URL; do not persist signed URLs in profile rows or browser storage.
   - Keep the existing one-hour expiry unless the implementation/evidence shows a concrete risk requiring a code change.
   - Record that two-account live upload/download denial cannot be proven without two authorized sessions.

4. **WIRD-036 — worker**
   - Add/extend static contract tests for missing/short/wrong worker secret rejection before service-role client creation, POST-only behavior, and bounded secret input.
   - Keep the secret outside source, GitHub Actions, chat, and generated evidence. Do not change deployed function secrets or invoke the production worker without the owner secret.
   - Mark live invocation/retry/lease/two-device sync as `BLOCKED_OWNER_SECRET`, not passed.

5. **WIRD-037 — secret and permission audit**
   - Add a deterministic Node contract scan that fails if service-role/secret-key material appears in browser source or public assets; allow server-side references only in Edge Function code and secret names only in workflow metadata.
   - Review Edge Function auth/role checks and database grants/RLS posture; document findings without printing credential values.
   - No destructive permission changes or production secret changes in this batch.

## Files expected to change

- `supabase/tests/wird_033_adversarial_rls.sql` (new)
- `supabase/tests/os209_meeting_join_eligibility.sql` (only if extra negative cases are needed)
- `apps/web/scripts/wird-security-contract.test.mjs` (new)
- `apps/web/package.json` (include the contract test in `check`)
- `.github/workflows/database-schema.yml` (run adversarial test after existing role fixtures in both paths)
- `docs/evidence/wird-033-037-security-audit-2026-12-16.md` (new evidence and explicit blockers)
- `apps/web/src/lib/sync.tsx` / Edge Function code only if inspection proves an actual implementation defect; no speculative refactor.

## Validation and acceptance

- `npm run build`
- `npm run check` including the new security contract
- Database schema workflow: clean schema + ordered migrations + adversarial RLS SQL + existing meeting-link and OS-207 contracts.
- Exact-head PR checks green; no skipped check may be described as passed.
- After merge, automatic Pages deployment must succeed; verify the exact deployed bundle and HTTP response on `https://wirdacademy.pages.dev`.
- No live authenticated role/Storage/Worker result is claimed unless a real authorized session/request produces evidence.

## Explicit boundaries

- One branch and one PR until merge/close; no parallel branch.
- No public web, Browser Use, or TinyFish.
- Supabase live catalog attempt is permission-blocked; do not retry or make additional live database calls in this batch.
- Do not change prices, packages, payment values, secrets, accounts, or production data.
- Preserve the shared mobile Bottom Sheet and bell notification standards from #194/#195; use existing Nusuk-ready UI components if any UI surface becomes necessary.
- Any unavailable feature remains a designed “قريبًا” state; never surface raw backend errors.


## Supporting QA repair carried into this single branch

The post-merge #195 live run confirmed the 390px admin Bottom Sheet's scroll/nav hit-test step, then the same live script failed while checking the notification panel because Node-side code referenced the browser-only global `innerHeight`. Before the batch implementation proceeds, correct that verifier to compare against `page.viewportSize().height`. This is test-harness-only, does not alter product behavior, and is required to finish the previous deployment's live acceptance proof. Keep it in this branch to preserve the one-branch rule.

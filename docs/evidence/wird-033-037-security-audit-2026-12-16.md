# WIRD-033..037 — Security audit and evidence

Date: 2026-12-16
Branch: `security/wird-033-037-adversarial-access-2026-12-16`
Status: implementation in progress; CI and exact-live acceptance pending.

## WIRD-033 — hostile JWT / student-teacher RLS isolation

**Read / code evidence**
- The OS-206 migration defines database-backed `is_student_self`, `is_teacher_assigned`, `can_read_student`, and `can_read_session` predicates and scoped SELECT/INSERT policies.
- Admin access is derived from active `academy_memberships` rows; `private.is_academy_admin` does not trust `user_metadata`.
- The earlier `os206_rls_contract.sql` only checked policy catalog presence. It did not exercise multiple authenticated identities.

**Added**
- `supabase/tests/wird_033_adversarial_rls.sql` executes as `authenticated` with a student's and a teacher's real fixture `sub` while forging `user_metadata.role=admin` and academy metadata.
- It checks own-row access and rejects cross-student row/session enumeration for student, assigned teacher, and unrelated student.
- The database workflow now runs this test after the OS-207 role fixtures on both clean-schema and ordered-migration paths.

**Acceptance:** pending database-schema workflow on this branch. This is disposable CI evidence, not a two-account production test.

## WIRD-034 — server-authoritative meeting link

**Existing implementation confirmed**
- Migration `20261216001638_session_meeting_join_eligibility.sql` maps `auth.uid()` to exact active student/teacher memberships, checks session state/provider/URL and server time, revokes PUBLIC execute, and grants execute only to `authenticated`.
- `verifyAcademySessionMeetingJoin` authenticates with `auth.getUser()` and calls the RPC.
- `SessionDetailPage` uses only `meetingVerification.joinUrl`; no raw `session.meetingUrl` href fallback is present.
- `os209_meeting_join_eligibility.sql` covers assigned student/teacher, unassigned teacher, unrelated student, admin, time window, cancellation, and provider/host mismatch.

**Acceptance:** existing SQL/UI tests are included in CI; no live meeting provider credentials or real meeting URL is used.

## WIRD-035 — private Storage and signed URL renewal

**Existing implementation confirmed**
- The `profile-media` bucket is declared private (`public=false`), 3 MiB maximum, and limited to JPG/PNG/WEBP/AVIF.
- Read/insert/update/delete Storage policies bind the first object path segment to `auth.uid()`.
- Upload/load use `auth.getUser()`, persist only the object path in `profiles`, and call `createSignedUrl(path, 60 * 60)`. Each load mints a new one-hour signed URL rather than reusing a stored URL.

**Added:** contract checks for private bucket, all four UID-folder policies, path-only persistence, no public URL, and fresh URL generation on upload/load.

**BLOCKED:** a two-account live negative upload/download test still requires two authorized Auth sessions. The single permitted live Supabase catalog query attempt returned a connector permission error before executing SQL; no live database rows, policies, secrets, or settings were read or changed.

## WIRD-036 — offline sync worker secret

**Existing implementation confirmed**
- `process-offline-operations` accepts POST only, requires `OS207_WORKER_SECRET` of at least 32 bytes, verifies `x-os207-worker-secret` using SHA-256 digest comparison, and creates its service-role client only after the secret check.
- Queue claim/apply/finish/retry and concurrency have disposable SQL coverage.

**BLOCKED_OWNER_SECRET**
- The owner-managed secret is not available through the connected secure integration. No secret was created, changed, copied to chat, or placed in source/CI.
- No live Worker HTTP request, HTTP 401/503 response, queue drain, retry/lease trace, or two-device read-after-write is claimed. Those require the owner to configure the secret in Supabase's secure Edge Function secrets manager and run an authorized invocation.

## WIRD-037 — secrets and permissions audit

**Code finding fixed in this batch**
- `admin-create-member` previously defaulted `APP_ORIGIN` to `*`. The default is now the canonical production origin `https://wirdacademy.pages.dev`; an explicit server-side `APP_ORIGIN` may override it for an approved environment.
- The provisioning function now creates its service-role client only after it has authenticated the caller and verified an active academy `owner/admin` membership.
- No service-role/secret key value is embedded in browser source. The new contract scans browser-delivered source/public assets for privileged-key material and high-confidence credential formats, while allowing server-side environment variable names in Edge Functions.

**Owner/product boundary**
- Demo accounts/password in the repository are explicitly local demo fixtures, and the application gates demo mode behind `VITE_ACADEMY_DEMO_MODE=true`; this is not accepted as proof of Supabase Auth.
- Do not delete or rotate demo accounts/passwords as part of this code-only audit. Owner review is required if these fixtures are ever enabled in a public production build.

## Validation record

- Branch plan committed before implementation: `docs/plans/wird-033-037-security-batch-plan-2026-12-16.md`.
- New tests and workflow wiring are committed; exact-head CI is pending.
- Supabase live catalog query: **BLOCKED — connector returned permission denied before query execution**. No retry was made, respecting the one-call limit.
- Production #195 post-merge run confirmed the live admin sheet passed its scroll/nav checks and then the notification verifier stopped on a Node-side `innerHeight is not defined` harness error. The verifier is corrected in this branch to use Playwright's viewport height; the next automatic main push will rerun the exact live 390px sheet + notification checks.
- No prices, packages, accounts, production rows, secrets, or Supabase function settings were changed.

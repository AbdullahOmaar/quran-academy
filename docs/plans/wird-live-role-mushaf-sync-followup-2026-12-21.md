# Follow-up plan — repair PR #318 CI and live Auth gates

Date: 2026-12-21 EET
Repository: AbdullahOmaar/quran-academy
Single active branch: feat/wird-live-role-mushaf-sync-2026-12-21
PR: #318
Base: main after PR #316 merge 5590643741bd45c2f19cd2fecf0a2b5f9d3bef1a
Inspected head before repair: 0cf9cca54fb677b7ab027febad65a15b7b8c8ce5

## Confirmed diagnosis (read from GitHub Actions logs and source)
1. Both the TypeScript build workflow's validation step and OS-213..215 validate job fail in npm run check while loading apps/web/scripts/live-auth-retry.test.mjs. Exact logged error: "SyntaxError: Invalid regular expression flags". The source line is malformed: const AUTH_TOKEN_PATH = /\\\\/auth\\\\/v1\\\\/token(?:\\\\?|$)/; JavaScript closes the regex at the slash after the escaped backslashes, then parses the remaining path as invalid flags. This is the direct CI blocker. It is not a build compilation error; the build command itself completed its Vite build before npm run check failed.
2. Historical live run 50770090035 on the earlier 3ea2299 head recorded the student Supabase /auth/v1/token request returning HTTP 504 three times, with zero screenshot evidence. This is a real upstream gateway failure, not proof of invalid credentials. Current live role workflow must be rerun after CI is green; no claim is made that the 504 has been fixed.
3. Current head 0cf9cca54fb677b7ab027febad65a15b7b8c8ce5 contains bounded 5-attempt retry behavior in the helper and role bottom-sheet matrix, but the malformed matcher prevents that helper test module from loading.

## One repair batch
- apps/web/scripts/live-auth-retry.mjs: replace the malformed matcher with /\\/auth\\/v1\\/token(?:\\?|$)/ so real absolute Supabase Auth token URLs match.
- apps/web/scripts/live-auth-retry.test.mjs: assert the request predicate accepts the real /auth/v1/token?grant_type=password URL and rejects unrelated endpoints; retain all existing retry, 200-only, 5x504 exhaustion, 401 fail-fast, network failure, and Retry-After assertions.
- This plan document: preserve the diagnosis and acceptance criteria.

## Acceptance gates — same exact final head
- npm run check and npm run build pass (build is a separate gate from unit checks).
- GitGuardian succeeds.
- Full live-production-role-mushaf workflow passes its strict role screenshots at 390px and 1440px, authenticated role identity, Nusuk theme/reference comparison, Bottom Sheet geometry and scroll, admin-managed plans, real class lifecycle/idempotency, and two-session Mushaf synchronization. No skipped result is a pass; no continue-on-error may hide a required failure.
- A persistent Supabase 5xx after bounded retries remains a hard failure; do not weaken auth or manufacture screenshots/evidence.
- Only when all mandatory gates are green on one exact head: merge PR #318 FIFO, allow automatic deployment, then verify the live bundle and capture web/390 evidence. Compare official Nusuk references side by side before any design-match claim.
- No payment, browser-credit top-up, secrets exposure, schema/RLS changes, direct main write, or work on #200.

## Safety
Keep the one existing branch and PR. No gate removal, test deletion, skip-to-green, demo-auth substitution, or claim of live success without persisted authenticated evidence.

## Follow-up finding from first post-fix CI attempt (head 45199be6f8f779da323c961f6a91c6c64dbae285)
The malformed Regex is fixed and its dedicated tests load/pass locally. GitHub Actions confirms the production build step succeeded. The next full npm run check then exposed a stale contract assertion in scripts/admin-pricing-mushaf-contract.test.mjs:253: it still requires the shared helper default to be maxAttempts = 3, while the already-documented bounded 5-attempt retry policy and all callers now use five attempts. This is a stale expectation, not a runtime failure. Update the contract to require the five-attempt cap and retain the explicit unit test that five consecutive 504 responses fail hard. Do not alter the retry policy or skip this contract.

## Second CI follow-up — role matrix retry call sites
Reviewing the exact live workflow entry points found that the shared helper default had been raised to five, but the authenticated role capture callers for both viewport sizes still explicitly overrode it to three:
- scripts/live-filled-demo-390.mjs (student/teacher/admin at 390px)
- scripts/live-g3-desktop-english.mjs (student/teacher/admin at 1440px)
The Nusuk theme and Bottom Sheet callers already pass five. Update the two remaining role-capture callers to use five bounded attempts so the 390/1440 evidence uses the documented retry budget. Keep 30-second per-request timeout, exact HTTP 200 and authenticated identity assertions, all role captures, and hard failure on exhausted 5xx.

The same call-site audit also found three further authenticated proofs still explicitly overriding the shared helper to three attempts:
- scripts/live-mushaf-390.mjs (two-session word synchronization)
- scripts/live-lesson-assessment-e2e.mjs (authenticated lesson/assessment proof)
- scripts/live-real-class-390.mjs (real class lifecycle/idempotency)
These are part of the requested downstream evidence and must share the same five-attempt bounded policy. This is a retry-budget alignment only; status 200, authenticated user identity, applied class evidence, idempotency, and exact same-word assertions remain mandatory.

## Supabase Auth 504 investigation (read-only, project xcgyepborwglivrmyyto)
The project management API reports ACTIVE_HEALTHY, but that status does not guarantee Auth backend health. Read-only unified logs for the last 24 hours show:
- 529 Auth 500/504 failures grouped under request timeout / context deadline exceeded (average ~11.29s; max ~56.29s).
- Auth logs include failures connecting the Auth service to its local Postgres endpoint on [::1]:5432 (i/o timeout / operation canceled), and transaction-start / fetch-user timeouts.
- Postgres logs show 196 "canceling statement due to statement timeout" events in the same 24-hour window.
- PgBouncer logs include server connect timeouts (15s).
- A live read-only snapshot at 09:49 UTC showed only 9 database sessions (6 idle, 1 active, 1 extension, 1 null state) and zero deadlocks; therefore do not claim current connection-count saturation as proven.
The public Supabase status page currently reports all systems operational. This does not negate the project-local evidence. The confirmed failure domain is the Supabase Auth-to-Postgres request path / database latency and connectivity for this project, not the app's credentials or drawer UI. The repo can implement bounded retries only; no client-side code can repair the provider's internal localhost database connectivity or statement timeouts. Do not change project compute, pooler, database settings, schema, or migrations without owner approval. If the same upstream 5xx continues after five bounded attempts, keep the QA gate red and escalate to Supabase support / owner rather than manufacture authenticated evidence.

## Third CI follow-up — bound the Auth response phase (head a58a3c4298819c437876325c541b600aff3a7992)

### New source finding
- The shared helper bounded `page.waitForRequest(..., { timeout: timeoutMs })`, but then awaited `request.response()` without any deadline. If the browser observes a token POST and the upstream connection never produces response headers, the helper and the GitHub Actions step can remain pending until the entire job timeout.
- The current live workflow run `50773953219` remained in progress at the real-class proof step while the earlier role and Nusuk checks had already failed. The active step alone does not prove this exact hang cause because its logs were not yet downloadable; the unbounded await is nevertheless a verified code defect.
- Fresh read-only Supabase Auth logs from 09:00–10:30 UTC show repeated 504 `context deadline exceeded`, 500 `context canceled`, and explicit Auth-to-Postgres localhost `[::1]:5432` connect timeouts. Successful 200 responses also occur, so the service is intermittent rather than wholly unavailable.

### One repair
- `apps/web/scripts/live-auth-retry.mjs`: bound the `request.response()` phase with the same per-attempt timeout. If a request was observed but no response arrives, fail explicitly and do not submit another password grant while the original request may still be in flight. Keep HTTP 200 as the only success, retain the existing bounded 5xx/network retry behavior, and do not treat a timeout as success.
- `apps/web/scripts/live-auth-retry.test.mjs`: add a regression test with a never-resolving response and a short test timeout; assert a hard, explicit failure.
- No UI, Supabase configuration, schema, RLS, credentials, workflow gates, or retry count changes in this repair.

### Acceptance after this commit
- The same branch/PR must rerun validate, build, GitGuardian, and the full live-production workflow on the new exact SHA.
- The live gate remains red if Auth returns 5xx or the response deadline expires. A bounded failure is diagnostic improvement, not authenticated-role success.
- Re-run the full live proof after provider recovery; require all three authenticated roles, 390/1440 matrices, Nusuk comparison, Bottom Sheets, real class/idempotency, lesson evidence, and two-account same-word Mushaf synchronization.

## Fourth CI follow-up — deterministic learning-loop latest-error fixture (head 185dd321e34607ce45daf64ed2892122796e3f81)

### Confirmed failure
- Build workflow `50779177910` passed the production build, `npm run check`, and the full student/teacher/admin journey, but failed at `wird-daily-exercise-e2e.mjs`.
- The test-generated error had `createdAt=2027-01-11T22:30:53.341Z`, while existing seeded errors included a later `2027-01-12T08:06:00.000Z`. The application correctly selected the later seeded error; the test's fixed +21-day-12-hour clock offset was not guaranteed to be later than all fixture timestamps.
- The failing assertion is therefore a test-fixture clock ordering defect, not a production latest-error sorting defect.

### One repair
- `apps/web/scripts/wird-daily-exercise-e2e.mjs`: compute the maximum timestamp among existing seeded learning errors, advance the browser test clock to at least one minute after it, and persist a clock-ordering assertion/evidence before creating the new error. Keep the production latest-error ordering and all subsequent teacher approval, student submission, privacy, and teacher review assertions unchanged.
- No production source, seed data, workflow gates, or acceptance criteria are changed.

### Acceptance after this commit
- `npm run check` and `npm run build` must pass on the new exact head.
- The full visual and authenticated live role/Mushaf workflow must rerun on that same head.
- This fixture test only passes if the newly created error is truly later than all pre-existing fixture errors and the complete error → exercise → student submission → teacher review journey succeeds.

## Fifth CI follow-up — keep the daily-exercise test clock on the seeded Cairo day (head e10f83c13edeef382bdcfd96c7aac353e6ef347c)

### Exact failure and root cause
- Build run `50781228110` failed only at `wird-daily-exercise-e2e.mjs`; `npm run check`, Vite production build, and the full student/teacher/admin journey had passed before it.
- The test's new clock logic computed the latest timestamp from the current localStorage seed, but then forced a minimum offset of 21 days + 12 hours. The demo seed itself uses `seedDate(0)` and `seedTimestamp(0,'10:06')` in the academy timezone Africa/Cairo. Advancing the browser clock past midnight Cairo caused the seed date to roll forward, so the regenerated fixture's same-day 10:06 error again became later than the test-created error at 00:42 Cairo. The app's latest-error sort is correct; the test clock moved the fixture target while trying to outrun it.
- Exact run evidence: new error `2027-01-11T22:42:27.827Z`; later seeded row `2027-01-12T08:06:00.000Z`; the mocked browser clock was `2027-01-11T22:42:25Z`. The previous diagnostic only compared against the stale pre-advance localStorage timestamp and did not account for the fixture's date rollover.

### Single repair
- Remove the arbitrary 21-day minimum offset. Set the browser clock to the current real time unless it is earlier than the latest seeded error, in which case advance only to one minute after that latest seed timestamp. This keeps the mocked time on the same Cairo seed date and makes the newly recorded error later than the fixture's 10:06 entry without modifying production ordering or fixture data.
- Add explicit evidence for the chosen offset and retain the strict assertion that the created error is the latest source for the selected student.
- No production application behavior, seed fixture, UI, schema, workflow gate, retry count, or Supabase setting changes.

### Completed live-workflow evidence on the same head
- Live workflow run `50781228004` ended red. The 390/1440 role screenshots, role screen matrix, Nusuk theme matrix, Bottom Sheet matrix, public plans, and lesson/class follow-ups did not pass because Supabase Auth requests were observed but produced no response within 30 seconds; each surfaced a hard failure, not a success.
- Supabase read-only logs for 10:35–10:50 UTC independently confirm 16 Auth `request_timeout` events with `context deadline exceeded` and HTTP 504, plus 14 Postgres `canceling statement due to statement timeout` events. The public plans RPC produced OPTIONS 200 but no POST response during the failing browser proof; browser requests were aborted only after the 75-second test deadline. This corroborates the project-local Auth/Postgres latency/connectivity failure, not bad credentials or a client-side visual mismatch.
- The authenticated real-class run could not create/reuse the class because Auth never returned a response. Therefore the workflow correctly did not produce a session ID for the downstream Mushaf proof; the missing `LIVE_DEMO_MUSHAF_SESSION_ID` is a consequence of the failed authenticated class proof, not a session ID to guess.
- The read-only lesson and Mushaf substeps are not counted as successful proof when authentication/session prerequisites fail. No bypass or demo account is accepted.

### Acceptance
- Re-run validate, build, GitGuardian, and full live-production QA on the next single head.
- Build must prove the daily exercise source → assignment → student submission → teacher review flow, including correct newest-error selection.
- Live gates must obtain real Auth HTTP 200 responses for all roles and a successful public-plans RPC; keep the gate red while upstream 504/timeout persists.
- Only full green on one exact SHA permits FIFO merge and automatic deployment. No payment, credit top-up, weakened checks, schema/RLS edits, or direct main writes.

## Sixth CI follow-up — remove serial identity-read latency after Auth success (head 91658c9418220b6a259365eb63c57f2567d34fdb)

### Fresh failure evidence
- Build run `50783792265` completed green on head `91658c9418220b6a259365eb63c57f2567d34fdb`; validate and GitGuardian were green on that same head.
- Live run `50783792170` failed. The exact artifact `live-production-role-mushaf-91658c9418220b6a259365eb63c57f2567d34fdb` records (a) admin/student/teacher Auth requests with no response within 30 seconds, and (b) a teacher password grant returning HTTP 200 for the expected user while the SPA remained on `/login`. That run also recorded an admin browser runtime error `signal is aborted without reason`.
- Read-only Supabase logs for 10:50–11:10 UTC show 19 Auth `request_timeout` events with `context deadline exceeded` / HTTP 504 and 5 Postgres statement-timeout cancellations. At 11:08 UTC, `pg_stat_activity` showed 4 idle ClientRead sessions, 1 active session, 1 extension session, and 1 null-state session; current connection saturation was not established.
- The app's verified post-Auth path in `resolveAcademyIdentity` made the independent `profiles` and `academy_memberships` PostgREST reads sequentially, then fetched the role-specific `students`/`teachers` row. The teacher HTTP 200 with no SPA route change proves Auth alone is not enough: identity resolution must finish before `onLogin`/navigation. PostgreSQL statistics also show these identity queries are frequent; the two independent reads can be overlapped without changing the checks or permissions.

### Single repair
- Start the existing RLS-scoped profile and active-membership reads together with `Promise.all`; validate both returned rows exactly as before, then perform the existing role-specific person lookup only after the verified membership determines the table.
- Keep the one bounded 350ms transient read retry unchanged. Do not retry password grants, increase timeout windows, add fallbacks, bypass membership, or accept Auth HTTP 200 as a complete login.
- Extend the source contract test to prove both reads start before the shared await, both records remain validated, and role-specific lookup still follows validated membership.
- No schema/RLS/migration, Supabase settings, secrets, workflow acceptance, visual checks, or demo behavior changes.

### Remaining hard gates
- The next exact head must rerun validate, build, GitGuardian and full live-production QA.
- Live QA must show all three authenticated identities route to their actual role home, all 390/1440 role and Nusuk/Bottom Sheet audits, dynamic public pricing, admin pricing edit, a real applied class and idempotent reuse, and read-only lesson/assessment proof.
- `LIVE_DEMO_MUSHAF_SESSION_ID` is still missing in owner-managed secrets. Two-account same-word Mushaf synchronization is explicitly **UNPROVEN / DEBT** until the real class proof emits its session ID or the owner supplies the exact valid session ID. It is not a pass and cannot be skipped.
- Only full green on one SHA permits FIFO merge and automatic deployment. No payments, credit top-up, weakened checks, schema changes, or guessed session IDs.

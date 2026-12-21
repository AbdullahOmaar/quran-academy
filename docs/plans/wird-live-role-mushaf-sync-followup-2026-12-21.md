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

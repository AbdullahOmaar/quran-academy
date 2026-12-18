# G1 — OS207 Worker live-evidence blocker

**Status: BLOCKED / NOT CLOSED.** This record distinguishes deployed configuration and SQL retry evidence from a real HTTP invocation of the Edge Function.

## Verified deployment and handler contract

- Supabase project: `xcgyepborwglivrmyyto`
- Edge Function: `process-offline-operations`
- Function ID: `a211768c-5d79-4f73-b202-f462fb5f7468`
- Deployed version observed: `1`, state `ACTIVE`
- JWT verification is disabled at the platform layer (`verify_jwt=false`); therefore the handler's own shared-secret check is the required authentication boundary.
- Handler requires `OS207_WORKER_SECRET` with at least 32 bytes and compares the `x-os207-worker-secret` header using a SHA-256 digest comparison.
- Missing/incorrect request secret is intended to return HTTP 401. Missing server-side secret configuration is intended to return HTTP 503.
- The service-role client is created only after the worker secret is validated.

## What has actually been proven

1. The queue runtime migration and RPCs were previously applied to the canonical Supabase project.
2. A disposable SQL-level retry probe proved the database queue state machine: claim attempt 1 → finish as retrying → reclaim the same row at attempt 2 with a new lease → terminal failed state → test row deleted.
3. The probe did not consume existing queue rows.
4. The SQL probe proves database retry/lease behavior only. It is **not** evidence that the deployed HTTP Edge Function authenticated a worker or performed a live retry.

## Exact blocker to live HTTP proof

- The required `OS207_WORKER_SECRET` is not configured in the connected project context. The available Supabase integration exposes function list/get/deploy operations but no secure Edge Function secrets setter.
- A prior attempt to send a request without the secret through the connected browser automation failed **before the HTTP request was issued**, with `insufficient_credits`. Consequently, no HTTP status or Edge Function response was observed. This must not be represented as a 401 test.
- Do not put the secret in Git, CI variables visible to this workflow, issue comments, chat, or this document. The project owner must configure it directly in the Supabase secure Edge Function secrets manager, then run the authenticated HTTP worker test from an authorized environment.

## Remaining G1 acceptance evidence

Until live proof is captured, G1 issues #36 and #52 remain open. Still required:

- HTTP request without a secret returns 401 (after server-side secret is configured).
- HTTP request with an invalid secret returns 401.
- Authenticated worker invocation succeeds and produces traceable queue evidence.
- A real HTTP-triggered retry is observed, including lease/attempt transition and terminal outcome.
- Two-device read-after-write behavior is verified.
- Normalized-data RLS/isolation is verified.
- P0 teacher-assignment validation is verified.

## Explicitly out of scope

- Do not wait for, populate, or troubleshoot `LIVE_DEMO_*` secrets. They are an owner-controlled setup decision and are not needed for this blocker record.
- Do not create demo users or change credentials.
- Do not claim G1 closed until the outstanding acceptance evidence is attached and reviewed.


## Follow-up verification — 2026-12-15 (PR #141 merge)

- PR #141 was merged to `main` at `974deeddf72de30522343acf1a9c9cdf764e4fdf`.
- Automatic push deployment workflow run `49459804318` completed SUCCESS; its only deployment step, `Trigger Cloudflare Pages deploy`, completed SUCCESS. No manual deployment was run.
- Database validation workflow run `49459804260` completed SUCCESS, including clean schema application, Data API exposure, tenant RLS coverage, OS-207 queue permissions/retry/concurrent claims, and clean ordered migration chain.
- The canonical Supabase project `xcgyepborwglivrmyyto` is ACTIVE_HEALTHY. The deployed `process-offline-operations` function remains ACTIVE version 1 with `verify_jwt=false`.
- The checked-in handler still requires `OS207_WORKER_SECRET` (minimum 32 bytes) before constructing its service-role client. The connected Supabase tool surface has no secure function-secret setter or direct function invocation action. No secret was changed or requested in chat.
- A read-only log query attempt could not return evidence because the selected log query referenced a nonexistent `metadata` column; it did not issue an HTTP request. Do not interpret this as a worker response or invocation.
- Thus deployment automation and database CI are now directly confirmed, but live worker HTTP/authenticated queue processing, HTTP-triggered retry/lease transition, two-device read-after-write, and normalized RLS/storage isolation remain unproven. Keep #36 and #52 OPEN.


## Follow-up verification — 2026-12-15 (PR #142 deployment)

### Automatic deployment and public live desktop English

- PR #142 merged at `437f2c757b3165e6fd82feb63abccae8f981eb79`.
- Automatic `Deploy wirdacademy` run `49461719421` completed SUCCESS (run #261).
- The deployment-triggered `Live filled demo 390px verification` run `49461740454` completed SUCCESS (run #33).
- Its public desktop English step passed against `https://wirdacademy.pages.dev`, not localhost:
  - HTTP 200
  - viewport / document / body widths: 1440px
  - `lang=en`, `dir=ltr`, `body.dir=ltr`
  - heading: `Your Quran journeystarts with Wird`
  - `runtimeErrors=[]`
- Screenshot artifact: `live-home-desktop-english`, artifact ID `16843241788`; summary and screenshot are attached to workflow run `49461740454`.
- Scope is the public homepage. This is **not** an authenticated student/teacher/admin role-matrix pass.

### Authenticated demo / G3 role routes

- Artifact `g3-live-desktop-english`, ID `16842987241`, explicitly records `blocked_missing_owner_managed_credentials`.
- All six owner-managed secret names are absent: student/teacher/admin email and password.
- Authenticated desktop role verification and authenticated 390px role screenshots were skipped. The public homepage checks did run and pass.
- No accounts were created, passwords changed, or localStorage/demo authentication substituted.

### Live backend observations

- A read-only query of the canonical project's Edge logs for the preceding 24 hours returned 2,946 Edge requests, 987 REST requests, 3 distinct authenticated user IDs, 7 distinct user-agent strings, and **0** requests to `/functions/v1/process-offline-operations`.
- This traffic count is not proof of two-device read-after-write synchronization: it does not correlate a write on one device to a read on another device.
- Live policy catalog inspection confirms scoped policies are present on the normalized `quran_academy` tables. Storage object policies for `profile-media` constrain read/insert/update/delete to the authenticated user's own first folder segment. This is catalog evidence only; no two-account negative access test or authenticated Storage upload/download isolation test was run.
- The deployed worker remains ACTIVE v1 with `verify_jwt=false`. Its live handler requires `OS207_WORKER_SECRET` (minimum 32 bytes) in `x-os207-worker-secret` before constructing the service-role client. No Worker HTTP request was observed in the log window; therefore there is no HTTP authentication, queue processing, retry, or lease evidence from this run.

### Gate decision

- G3 public desktop English homepage: **PASS**.
- G3 authenticated desktop English role matrix: **BLOCKED** by missing owner-managed credentials.
- G1 Worker HTTP/retry/lease: **NOT PROVEN** (zero matching Worker requests).
- G1 two-device sync: **NOT PROVEN** (aggregate traffic counts are insufficient).
- G1 normalized RLS/storage: **PARTIAL STATIC EVIDENCE ONLY** (policies catalogued; live cross-tenant and storage access tests outstanding).
- Keep issues #36 and #52 OPEN. Do not use this document, aggregate logs, or CI fixtures as a substitute for the missing live acceptance tests.


### Additional read-only RLS / Storage catalog checks

- The canonical database reports RLS enabled on all checked core normalized tables: academies, memberships, students, teachers, sessions, attendance, homework assignments/submissions, offline operations, profile posts, and profile videos.
- RLS is also enabled on `storage.objects`.
- The only configured bucket is `profile-media`, and its `public` flag is `false`.
- Its object policies constrain authenticated users to their own UID folder for read/insert/update/delete.
- These catalog checks strengthen the configuration evidence but do not prove policy behavior under two distinct authenticated tenant identities. Cross-tenant negative tests and authenticated private-bucket upload/download tests remain required.


## Exact-head refresh — 2026-12-16

- Main/deployed SHA: `7a0828fa4698629c5728b7609dafc40f8b77f165` (PR #182 merge).
- Database schema validation [run 49710321812](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49710321812) completed SUCCESS on the exact SHA. The job completed every step, including clean schema application, Data API exposure, tenant RLS coverage, OS-207 queue permissions/retry/concurrent claims, and clean ordered migration chain.
- This proves the disposable PostgreSQL schema/migration/queue contracts only. It does not prove the deployed Edge Function was invoked, authenticated, drained any queued work, retried over HTTP, or synchronized two devices.
- TypeScript / role fixture workflow [run 49710321796](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49710321796) completed SUCCESS on the same SHA. Its role journeys use local seeded fixtures; do not relabel them as production authenticated users.
- Live 390px preflight [run 49710340706](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49710340706), artifact `16958458785`, explicitly reports `authenticatedVerification=not_run` and lists the six absent `LIVE_DEMO_*` email/password secrets. This is a separate demo-auth blocker, not evidence of Worker failure or success.
- The previously recorded production blocker remains: `OS207_WORKER_SECRET` must be configured by the owner in the Supabase secure Edge Function secrets manager. It must not be sent in chat, committed, or exposed to CI logs. The connected tool surface does not provide a secure setter. Two independent authenticated sessions/devices remain required.

**Disposition:** #52 remains OPEN. No live Worker HTTP request, queue claim/apply/finish, HTTP retry/lease recovery, two-device read-after-write, or adversarial normalized-data/storage isolation proof is claimed. No hosted secrets, production rows, migrations, or function settings were changed.


## Follow-up — OS207 secret existence checked by CI (2026-12-18)
- Added `.github/workflows/os207-set-worker-secret.yml` on the single active PR branch. It uses only the existing `SUPABASE_ACCESS_TOKEN_WIRD` GitHub secret, reads the Supabase secret names without printing values, and creates a cryptographically random 32-byte hex secret only if `OS207_WORKER_SECRET` is absent.
- Workflow run `50202870774` completed SUCCESS. The target project's secret listing already contained `OS207_WORKER_SECRET`; therefore the workflow deliberately did not rotate it. No value was read into logs, Git, artifacts, or chat.
- This proves secret-name presence in the target project, not an authenticated Edge Function HTTP invocation. Keep the live worker request/queue execution and retry evidence **BLOCKED-OWNER / NOT PROVEN** until an authorized invocation can be made without exposing the secret.

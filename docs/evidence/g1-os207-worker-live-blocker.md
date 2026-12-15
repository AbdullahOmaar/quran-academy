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

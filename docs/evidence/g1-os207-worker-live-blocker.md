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

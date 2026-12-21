# PR #318 — Supabase Auth provider-side failure evidence

Date: 2026-12-21 (EET)
Repository: AbdullahOmaar/quran-academy
PR: #318
Branch: feat/wird-live-role-mushaf-sync-2026-12-21
Inspected failing head: 70c10f140b0887d971ca4b077a6f75165b81dac8
Live QA run: 50809073605
Live QA job: 156802212795
Supabase project: xcgyepborwglivrmyyto

## Verdict

BLOCKED — do not merge. The failure is independently corroborated in Supabase Auth and Postgres logs. The repository's login instrumentation is correctly reporting a real upstream response failure; this is not a drawer-readiness, click-signature, or password-grant retry issue.

## Exact GitHub Actions evidence

The failing workflow's job log reports:

```
Error: student Supabase Auth request was observed but no response arrived within 30000ms; password grant was not retried; networkFailure=null
```

The same helper failed for the student in the Nusuk theme and Bottom Sheet checks, for the admin in the real-class lifecycle, and for the teacher in the authenticated lesson proof. The final outcome evaluator marks roles_390, roles_1440, role_screen_matrix, nusuk_theme_matrix, bottom_sheets, real_class, live_lesson_assessment, and authenticated_role_sessions failed/no-evidence. The workflow correctly refuses to generate a session ID without a successful first class lifecycle.

## Independent Supabase log evidence

Read-only unified logs were queried for 2026-12-21 12:45:00Z through 13:30:00Z.

Auth `POST /token` outcomes:
- 19 × HTTP 504, `request_timeout`, `context deadline exceeded`; average recorded duration 10.93s.
- 3 × HTTP 500, `error finding user: context canceled`.
- 2 × HTTP 500, `error finding user: failed to connect to host=localhost ... dial tcp [::1]:5432: operation was canceled`.
- 1 × HTTP 500, `unable to fetch records: context canceled`.
- 1 × HTTP 504, `error finding user: timeout: context deadline exceeded`.
- 6 × HTTP 200 also occurred in the same window, confirming intermittent service behavior rather than invalid credentials or total outage.

Postgres logs in the same window include:
- `canceling statement due to user request` during Auth session INSERT and an Auth `users` row key-share check.
- `canceling statement due to statement timeout` in PostgREST calls to `public_academy_plans`.
- Failed cancel-request diagnostics for local [::1] connections.

PgBouncer logs include failed cancel-request / idle-client cancellation events. These observations are consistent with the earlier documented Auth-to-Postgres localhost connectivity and query-timeout pattern. They do not establish current general connection-count saturation.

## Root cause and distinction

The direct failure is upstream of the app's role routing: Supabase Auth password-grant processing intermittently times out or is canceled while looking up the Auth user / persisting a session through its local Postgres path. The browser test sees the token request but receives no response before its strict 30-second observation deadline. `networkFailure=null` is not proof of a browser click or listener failure; it only means Playwright did not expose a request failure reason at that point.

This is distinct from:
- Drawer readiness or click targeting: the failing stack is inside `waitForSupabaseAuthSuccess` before role-route assertions.
- Password-grant retry policy: the current helper intentionally observes one grant and does not retry it; no retry is being used to hide an upstream failure.
- Post-Auth identity resolution: current source already runs the independent RLS-scoped profile and active-membership reads concurrently with `Promise.all`, validates both, and only then resolves the role-specific record. That optimization cannot repair Auth's internal database request path.

## Safe engineering decision

No application-code workaround can repair Supabase's internal Auth-to-Postgres connection or statement timeouts. Do not add demo-auth fallback, accept HTTP 200 without completed identity resolution, increase deadlines to hide latency, repeat password grants, bypass RLS/membership, change Supabase compute/pooler/settings, or alter schema/migrations. Those changes would either falsify evidence or exceed the owner-authorized scope.

The smallest correct next action is provider/owner-side investigation of the Supabase project Auth/Postgres health and support escalation with the sanitized time window and error classes above. Once the provider path is healthy, rerun the unchanged strict live workflow on a fresh exact head.

## Evidence still missing

- No full authenticated three-role pass at 390px and 1440px.
- No successful authenticated live class lifecycle / idempotency proof on this run.
- `LIVE_DEMO_MUSHAF_SESSION_ID` was empty because the prerequisite class proof failed.
- No live two-account same-word Mushaf synchronization proof.
- No complete deployed authenticated role screenshots or end-to-end lesson cycle.
- The public package-card checks and Nusuk reference asset capture passed, but they do not satisfy the failed authenticated gates.

## Release rule

Only all mandatory checks green on one exact PR head can authorize FIFO merge. This evidence note is not a code fix and does not convert any failed or missing proof to pass.

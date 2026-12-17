# G1 #36 + #52 consolidated device-sync and Worker/offline closeout

Date: 2026-12-17
Base: `a6cafdef17586843d9174f4d897144cbd320ea1e` (post-#212 main)
Scope: one branch / one writer / one PR for #36 and #52. This plan is committed before implementation.

## Verified baseline

- PR #212 merged by squash as `a6cafdef17586843d9174f4d897144cbd320ea1e`. It subscribes mounted learning surfaces to the shared language-change event so visible copy rerenders immediately without route reload.
- PR #212 exact-head CI completed green, including 390px AR/EN × light/dark role-route matrix and 1440px English role matrix.
- Cloudflare Pages automatic deployment accepted the same main SHA and reached `deploy=success` for production project `wird-academy-demo`, public host `wirdacademy.pages.dev`.
- Main post-deploy workflow run `49948143157` is still executing its full release suite. Its public live homepage Arabic/English 390px check and admin Bottom Sheet 390px check have passed. Authenticated live-role proof is a separate gate and may only pass with the six owner-managed `LIVE_DEMO_*` secrets.
- #36 remains open: local route × language × theme evidence is not a substitute for authenticated production role screenshots or the canonical Ous acceptance update.
- #52 remains open: teacher assignment authorization is already guarded in the SQL applier and has a negative PostgreSQL regression test. This does not prove deployed Worker HTTP execution, actual configured `OS207_WORKER_SECRET`, real retry/lease recovery over HTTP, normalized read-after-write across two independently authenticated devices, or storage isolation.
- Existing owner gates: six `LIVE_DEMO_*` secrets; `OS207_WORKER_SECRET`; any Ous task-state/acceptance action reserved to the owner. Never request secrets in chat, create demo accounts, or simulate owner auth.

## Required source audit before implementation

1. Trace the browser typed outbox, operation status transitions, session refresh/resume behavior, and normalized Supabase reads/writes for the relevant domains.
2. Trace the deployed OS-207 Edge Function handler, worker secret validation, claim/lease/attempt/retry/finish semantics, and all current tests/migrations.
3. Map each acceptance requirement in #36 and #52 to an existing implementation, reproducible local test, live-only proof, or owner-only prerequisite. Do not duplicate already-correct SQL assignment checks or create parallel queues.
4. Confirm project ID `xcgyepborwglivrmyyto` and use Supabase read access only with Allow once for narrowly scoped cards. No hosted SQL, migrations, function deploy, secrets, storage policy, auth, or production data mutation.


## Source audit — completed before implementation

- `loadAcademyWorkspaceSnapshot()` reads normalized Supabase records for visible people, halaqat, enrollments, sessions, attendance, learning records, recitation assessments, teacher reviews and postponement requests. Authenticated role dashboards hydrate these into the app state.
- In `App.tsx`, the workspace snapshot effect is keyed to authentication identity and `workspaceReloadKey`. The source currently shows a one-shot fetch on mount/reload; no Supabase Realtime subscription or periodic refresh is wired into this core workspace hydration effect. Therefore a second already-open device may remain stale until a manual reload or another explicit refresh. This is a concrete, non-owner source gap for #52.
- The typed outbox is persisted per browser in `localStorage` under `ward-typed-outbox-v1`, scoped to the authenticated user. It upserts a typed operation into `offline_operations` with a stable client operation ID, then polls the row status on subsequent flushes. It removes the local operation only after the server row is `applied`/`synced`; `conflict`/`failed` remain visible errors and queued/processing states remain pending.
- `flushTypedOutbox()` schedules bounded local retries and guards account changes, but a repository search found no browser `functions.invoke('process-offline-operations')` call. It does not and must not carry the worker secret. The trusted worker's HTTP endpoint requires the owner-managed secret before service-role client construction, claims with a 90-second lease, applies operations, and records apply errors as retrying through `finish_offline_operation`.
- Existing tests cover deterministic operation validation, role authorization, exponential retry delay, disjoint claims, lease reclaim, local queue dispatch scheduling and account-switch abort. Existing worker auth contract checks POST-only, secret validation/order, digest compare, and trusted RPC call ordering. These do not execute the deployed worker or prove an authenticated two-device read-after-write.
- The queue implementation is intentionally retained; do not add a second queue or move service credentials to the browser. The safe non-owner code path is to make normalized workspace state refresh on cross-tab/browser focus/online plus bounded polling (or verified Realtime where publication is proven), and strengthen deterministic tests around independent clients sharing a server-backed store. Worker invocation/retry over production HTTP remains `BLOCKED-OWNER` until the secret is configured securely.
- Existing evidence file `docs/evidence/g1-os207-worker-live-blocker.md` records zero prior Edge Function requests and the missing secret; no new live worker request is inferred from that historic evidence.

## Implementation batch (one PR)

- Close all code-level gaps that can be completed without owner credentials: reliable operation persistence/replay, explicit bounded retry and lease-expiry behavior, safe reconnect/resume, idempotent handling, and cross-view/domain refresh after a successful normalized operation.
- Ensure offline operations never display success until the server confirms applied; pending/retry/terminal states are explicit and recoverable. Preserve idempotency keys and prevent duplicate side effects.
- Add deterministic regression tests for two independent browser contexts sharing the same backend contract (not two tabs sharing localStorage), read-after-write, offline enqueue/reconnect/retry, lease expiry/reclaim, duplicate delivery, and authorization failures. Tests must fail if state remains device-local.
- If the deployed worker or project configuration needs an owner secret, prove the missing prerequisite safely and mark it `BLOCKED-OWNER`; continue all independent source/test/UI work.
- Complete any remaining static UI localization corrections found in the new evidence review. Quranic text, proper names, and user-entered content must be classified rather than blindly translated.
- Preserve Nusuk as the implementation reference. Forms remain Bottom Sheets above persistent bottom navigation with internal scrolling; crowded workflows become dedicated pages. Dynamic prices/packages remain admin-controlled. Unreleased features render designed “قريبًا” states, never raw errors.
- No changes to automatic Cloudflare Pages deployment. Never touch PR #200.

## Acceptance and release gates

1. Written audit and implementation map are updated in this plan before code changes.
2. One branch, one writer, one consolidated PR for #36 + #52.
3. Unit/integration/schema tests cover all non-owner source behavior; full CI must be green on the exact PR head.
4. Inspect generated artifacts and explicitly separate local fixture evidence from production evidence.
5. Squash merge only after exact-head CI green.
6. Confirm automatic Cloudflare deployment for the exact merge SHA reaches `deploy=success`.
7. Verify public production 390px Arabic/English, bundle parity, and public/login surfaces. Attempt authenticated student/teacher/admin live checks only with already configured owner-managed secrets; otherwise report `BLOCKED-OWNER` with the exact missing secret names and do not claim the roles passed.
8. Update #36/#52 with evidence and close only requirements actually satisfied. Owner-only live gates remain open.

## Explicit non-goals

- No changes to the canonical repository or project.
- No new or modified credentials/secrets/accounts.
- No Supabase hosted mutation or migration deployment.
- No disabling/reconfiguring automatic deploy.
- No fabricated two-device or production Worker proof.
- No edits to PR #200.

## Implemented in this batch

- The existing typed outbox and protected worker contract remain the sole queue; no second queue, browser secret, or service-role credential was added.
- The existing authenticated `SyncIndicator` now flushes both existing outboxes, then broadcasts a data-free `ward-workspace-refresh` event. It runs immediately, every 15 seconds while visible, and on online/focus/visibility return, with an in-flight guard.
- Each authenticated non-demo app shell listens for that event and reloads its normalized workspace snapshot through the existing RLS-scoped Supabase client. This gives two independently open devices bounded eventual refresh without treating localStorage as shared server state.
- Added a deterministic source-contract test verifying the queue flush → refresh signal, 15-second bounded polling, focus recovery, authenticated listener, and normalized snapshot reload.
- Existing retry tests continue to assert bounded exponential retry (1s, 2s, 4s … capped at 5 minutes), worker auth/secret-before-service-role ordering, SQL lease claim/reclaim, and retry completion RPC. These existing tests are retained, not weakened.
- Production evidence remains distinct from source tests: this PR does not claim a real two-device write/read, nor live Worker execution. The worker endpoint is deliberately not invoked because `OS207_WORKER_SECRET` is owner-managed and absent from authorized connector context. Mark that portion `BLOCKED-OWNER`.
- The production visual audit uses GitHub's own post-merge workflow and Cloudflare deployment metadata. Direct manual browser inspection is not used. The latest main release workflow still has an active student-teacher-admin journey step; the public home/login 390px and authenticated role journey are not yet certified complete.

## Remaining acceptance checklist

- [x] Plan and audit committed before code implementation.
- [x] Cross-device refresh mechanism and deterministic contract test added.
- [x] Existing queue retry, worker authorization, SQL lease/retry tests preserved.
- [ ] Exact-head PR CI green.
- [ ] Squash merge and automatic production deployment for the merge SHA.
- [ ] Post-deploy public 390px home/login + bundle artifact verified.
- [ ] Authenticated student/teacher/admin 390px proof; `BLOCKED-OWNER` if the six `LIVE_DEMO_*` secrets remain absent.
- [ ] Real two-device and Worker HTTP/offline-retry proof; `BLOCKED-OWNER` for the Worker secret and owner-managed authenticated devices.
- [ ] Update/close #36 and #52 only to the extent evidence supports; do not close owner-gated criteria.

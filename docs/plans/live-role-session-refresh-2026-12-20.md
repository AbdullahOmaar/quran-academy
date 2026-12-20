# Live authenticated role session refresh — 2026-12-20

## Status
Plan-first. No implementation changes in this commit.

## Verified starting point
- `main`: `23d1e062136b55591186e77929aac5a419266a9d` (PR #310 merged).
- Cloudflare Pages production deployment: `fb6596a2-22e1-4771-9026-f7b5bc15f3dd`, exact source SHA `23d1e062136b55591186e77929aac5a419266a9d`; build and deploy stages succeeded.
- Live public homepage and admin Bottom Sheet at 390px: passed.
- Live production bundle parity against exact deployed commit: passed.
- Public desktop English homepage and authenticated G3 desktop English role matrix: passed.
- Post-deploy `Live filled demo 390px verification` run `50649036011`:
  - Student lesson role proof: passed on session `10d5f514-e720-4d82-9364-f3687037ffcc`.
  - Teacher lesson role proof: passed on the same session; recitation-error Bottom Sheet stayed above bottom navigation.
  - Admin lesson role proof: failed after a 15-second wait for a new `/rest/v1/sessions` response.
  - The separate live Mushaf verification steps were skipped because the role proof failed first.
  - The independent postponement proof reported its owner-managed session ID blocker; do not modify that secret.

## Root cause
`verifyLiveLesson` registers `page.waitForResponse('/rest/v1/sessions')` after the account has already authenticated and its workspace bootstrap has loaded. It then navigates inside the authenticated SPA with `history.pushState`. That route change does not guarantee another sessions request, so the admin proof can wait for a response that will never be emitted. The dedicated authenticated lesson E2E already demonstrates the reliable pattern: register a response waiter scoped to the current JWT subject, dispatch `ward-workspace-refresh`, then assert the fresh RLS-scoped sessions readback.

## Goal
Make the post-deploy authenticated 390px role journey reliably refresh and verify the current role's real session data before checking the visible lesson, so the downstream live class/assessment and two-account Mushaf workflow can run.

## Scope
- `apps/web/scripts/live-filled-demo-390.mjs`: force a fresh authenticated workspace refresh after installing the sessions response listener; scope the response to `identity.id`; wait for the workspace refresh to settle before inspecting role-visible session rows.
- `apps/web/scripts/g1-closeout-evidence-contract.test.mjs`: add a regression contract requiring the subject-scoped waiter and explicit workspace refresh.
- `.github/workflows/live-production-role-mushaf.yml`: include this branch in the exact PR live-QA allowlist so the production-shaped role and lesson E2E gates actually execute.
- This plan file records the verified cause and acceptance.
- No application runtime, Supabase schema, migrations, RLS policies, Edge Functions, account credentials, secrets, or hosted data changes.

## Checks
1. Run `npm run check` from `apps/web`.
2. Run the relevant G1 closeout evidence contract locally.
3. Require exact-head TypeScript/build and `live-production-qa` checks with no skipped steps.
4. Merge only after every exact-head required check passes.
5. Verify automatic Cloudflare Pages deployment publishes the merge SHA.
6. Verify live 390px student, teacher, and admin role journeys on the deployed SHA.
7. Verify the downstream post-deploy authenticated class E2E reads back attendance, learning records, recitation assessment, and homework from the same real class without duplicate rows.
8. Verify the independent teacher/student Quran word sync and persistence on production; if owner-managed credentials are missing, report the exact owner blocker rather than claiming success.

## Acceptance
- The admin role no longer times out waiting for a sessions request that was already issued during bootstrap.
- All three roles resolve the same real non-demo lesson and open its detail route.
- Dedicated class E2E proves persisted attendance, assessment, homework, and student visibility from production.
- Two independent authenticated accounts prove the same Quran word synchronization and reconnect persistence on production.
- Cloudflare deployment source SHA equals the merge SHA and public mobile/desktop checks pass.
- No check is silently skipped or described as passed when skipped.
- #305 remains paused and untouched; #200 remains deferred and untouched.

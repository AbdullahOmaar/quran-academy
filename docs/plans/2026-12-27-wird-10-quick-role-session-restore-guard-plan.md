# WIRD-10 — Post-deploy quick-role session handoff guard

## Baseline and observed evidence

- Base: `main` at `3b8efce57572942783fda3c4915124ddd3e35232` (post-#434 squash merge).
- #434 is merged; Cloudflare Pages deployed the merge commit and the deployment's source SHA is the expected merge SHA.
- The post-deploy 390px check captured the public Arabic/English home and `/login` successfully.
- Student quick access reached the student shell and produced `quick-access-student-390.png`.
- The next role, teacher, did not expose `.app-topbar` before the live check timed out; admin was not reached.
- The failing workflow step is `Verify deployed public homepage and admin Bottom Sheet at 390px`. This is a post-deploy finding, not a failed #434 PR check.
- The current `App` startup asynchronously calls `restoreAcademySession()`; its completion can still call `setUser` after a manual login. Manual login currently has no generation guard against a stale restoration result.

## Goal

Make a user-initiated login authoritative over any older in-flight session restoration, including quick-access fixture login, and make future live quick-role failures diagnosable from the workflow artifact/log without guessing.

## Scope

1. Add a small, independently tested auth-restore generation gate.
2. In `App`, invalidate pending restore tickets when `login()` is called; ignore restore results whose ticket is no longer current.
3. If the app starts with an already persisted local-demo identity, do not replace it with an unrelated restored Auth identity.
4. Improve `live-home-390.mjs` failure evidence for each quick role: final URL, role, topbar visibility, loader state, visible alerts, page errors, console errors, and a screenshot on failure.
5. Keep the existing quick-access routes and role authorization checks; do not bypass `RoleRoute`.

## Files expected

- `apps/web/src/App.tsx`
- `apps/web/src/lib/auth-restore-gate.ts` (new)
- `apps/web/scripts/auth-restore-gate.test.mjs` (new)
- `apps/web/scripts/live-home-390.mjs`
- `docs/plans/2026-12-27-wird-10-quick-role-session-restore-guard-plan.md`

## Explicit exclusions

- No Supabase schema, policy, RPC, or production data changes.
- No production writes/deletes; no account cleanup.
- No requirement for `LIVE_DEMO_*` credentials or other demo-session secrets.
- No landing-page, pricing/package, mascot, Bottom Sheet, or Nusuk redesign changes.
- Do not touch #200 or owner-blocked #06/#07/#11.
- Do not use Browser Use or TinyFish; no deployment setting changes.

## Verification and acceptance

- Unit test proves a pending restore ticket becomes stale after manual login invalidates the gate.
- Existing smoke/type/build contracts remain intact; no assertion or CI gate is weakened.
- Exact current PR head must pass validate, GitGuardian, both builds, and `live-production-qa`.
- Post-deploy 390px live verification must reach student, teacher, and admin shells; capture each role screenshot and fail with actionable diagnostics if any role does not render.
- After merge, verify Cloudflare Pages deployment and the live `version.json`/build SHA, home, login, and role routes read-only.
- No merge while a required check is pending, skipped, or failing.

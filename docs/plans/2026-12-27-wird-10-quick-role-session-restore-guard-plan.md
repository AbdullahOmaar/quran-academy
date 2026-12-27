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


## CI follow-up diagnosis (2026-12-27)

- The first exact-head live-production-qa run reached all authenticated role, route, Bottom Sheet, and bottom-navigation checks successfully; the required build, validate, and GitGuardian checks were green.
- Two independent test-harness issues remained: the quick-access WIRD-17 read-only capture still seeded the retired global `ward-theme-v1` key instead of using the account-scoped theme control introduced by #434; the Nusuk diagnostic matrix also seeded that retired key on the production baseline, then incorrectly failed its baseline dark-theme assertion. The latter is explicitly non-required for this UI-only scope, but the failing step still makes the job red.
- The WIRD-17 capture correctly observed only visual demo rows and zero real assigned teacher sessions. This is an owner dependency, not a product failure; no production session or meeting URL may be fabricated. Preserve the explicit `BLOCKED-OWNER` evidence and zero-write assertions. The UI-only acceptance already recognizes this exact external dependency when the capture itself exits cleanly.
- Follow-up changes will use the real account-scoped preference through the UI (not the retired global key), keep the owner-blocked WIRD-17 classification explicit, and avoid running the non-required full theme matrix for this narrow quick-role guard PR. Do not relax any required UI-only acceptance criteria or convert missing real-session proof into a pass.


## Follow-up correction (2026-12-27, PR #435)

- The exact-head run `52157253884` confirms the required `live-production-qa` failure is specifically step 40, **Capture authenticated role/theme screenshots**. The uploaded `nusuk-theme-matrix/summary.json` reports no browser runtime errors and times out waiting for `.app-shell` at line 216 immediately after the baseline path writes a local-storage value and reloads the authenticated page.
- The workflow does execute this diagnostic step on this PR even though the UI-only outcome evaluator labels the matrix non-required. A failing executed step still fails the job; it cannot be treated as harmless or ignored.
- Corrected the baseline path to use the same authenticated account drawer `.theme-mode-control` as the candidate path. It now verifies the account-scoped storage key and `aria-checked`, closes the drawer, and never writes the key manually or reloads the page.
- Updated the WIRD-10 contract test to require drawer-driven baseline and candidate theme changes and to reject manual `localStorage.setItem(key,value)` seeding or `page.reload()` in the matrix.
- This is a test-harness correction only. It does not weaken the theme checks, change product behavior, alter the Nusuk comparison criteria, or perform production writes.

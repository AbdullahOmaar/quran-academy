# Plan — WIRD-14 independent insight sources + safe public post-deploy verification

Date: 2026-12-27
Base/main SHA: `cab7b80cccf632c4e297c6a041aeed7057f23971` (PR #436 merge)
Branch: `fix/wird-14-independent-sources-safe-live-readiness-2026-12-27`
Scope: one combined product-correctness and CI-safety batch. No production writes, no auth/login on production, no demo-session variables, no schema/RLS/migration/secret/pricing changes, no landing-page redesign.

## Inspection findings

1. `StudentLearningInsightsPanel.tsx` currently gates the 30-juz memorization map with `sourceAvailability.plans && assessmentsAvailable`. The map's derived data uses only teacher-approved student assessments; plan records are not an input to its coverage calculation. If the plans read fails while assessments succeed, the map is hidden unnecessarily. This is a false dependency in the partial-load UX.
2. The other section dependencies are valid and must remain explicit:
   - Daily Wird/streak: plans + ready plan days.
   - Juz map: approved assessments only.
   - Recurring focus: assessments + recitation-error records.
   - Monthly recap: plans + ready plan days + assessments.
3. The current post-deploy `live-home-390.mjs` visits the public login page and captures it, then clicks the three production quick-access buttons when present. It also seeds a demo admin identity into `sessionStorage` to inspect the admin Bottom Sheet. These actions conflict with the owner's no-production-login/no-demo-session boundary.
4. `live-production-readiness.mjs` already provides the safe alternative: read-only GETs to `/version.json`, `/`, `/login`, and the referenced JS bundle, with exact SHA matching and 390/1440 screenshots. It does not submit the login form.
5. The post-deploy `live-filled-demo-390.yml` currently has additional conditional authenticated student/teacher/admin, Mushaf and postponement scripts. The follow-on `live-production-role-mushaf.yml` workflow can also start production-authenticated steps after the deployment workflow. These must not run in this batch's production post-deploy path. Candidate PR QA remains on its preview/fixture path and its required checks remain mandatory.

## One implementation plan

1. Keep this plan as the first branch commit before application/workflow edits.
2. Extract a pure section-availability resolver in `learning-load-state.mjs`; use it in the student insights panel so each section is gated only by its actual source dependencies. In particular, show the Juz map whenever assessments are available even if plans are unavailable.
3. Extend `student-learning-insights-load-state.test.mjs` across the source availability combinations. Prove that a failed plans source does not hide assessment-backed Juz coverage, and does not fabricate daily/monthly progress.
4. Make the 390px live-home script strictly public/read-only:
   - verify exact `/version.json` SHA and the referenced bundle before capture;
   - keep public Arabic/English home, public assessment Bottom Sheet (save remains disabled), and login-page GET/screenshot;
   - observe quick-access affordances if present but never click them;
   - remove sessionStorage/localStorage demo identity seeding, clearing, role navigation and admin fixture interactions.
5. Refactor post-deploy workflows to run only public, read-only readiness checks: exact `version.json`/bundle SHA, home and login at 390/1440, public plans, and the public assessment sheet. Record authenticated role/Mushaf/postponement/admin-sheet evidence as `BLOCKED-OWNER / NOT RUN` unless the owner separately authorizes an account and environment. Do not use demo credentials or demo-session IDs.
6. Keep the PR `live-production-qa` preview path fully active. Do not weaken or skip its required assertions. The required exact-head checks remain validate, both builds, GitGuardian and live-production-qa; SKIPPED is not PASS.
7. After merge, verify Cloudflare Pages' production deployment commit equals main and the safe public workflow's `/version.json` value equals that exact SHA. Inspect the public 390/1440 artifacts and record authenticated checks as not run/owner-blocked, not passed.
8. Write a post-merge evidence readback. Do not promote #14 or #28 in the 29-item map unless natural production evidence satisfies their full acceptance criteria.

## Files expected

- `docs/plans/2026-12-27-wird-14-independent-sources-safe-live-readiness-plan.md` (this plan).
- `apps/web/src/lib/learning-load-state.mjs`
- `apps/web/src/StudentLearningInsightsPanel.tsx`
- `apps/web/scripts/student-learning-insights-load-state.test.mjs`
- `apps/web/scripts/live-home-390.mjs`
- `apps/web/scripts/live-role-audit-contract.test.mjs`
- `.github/workflows/live-filled-demo-390.yml`
- `.github/workflows/live-production-role-mushaf.yml`
- `docs/evidence/post-#437-readback-2026-12-27.md` (after merge only).

## Acceptance and safety

- Juz coverage remains visible when its assessment source is available, regardless of plan-source availability.
- Daily, focus and monthly sections stay hidden/partial when their own required sources are missing; no unavailable metric is shown as zero.
- Public home remains unchanged; the landing page is not redesigned and no public mascot animation is introduced.
- No production login, quick-access click, demo session injection, session creation, write, delete, pricing save, account change, Supabase schema/RLS/migration/secret change or cleanup.
- Public plans remain dynamically sourced from admin-managed catalogue; no price/package edits.
- Existing Bottom Sheet geometry remains unchanged: sheet opens above the fixed bottom navigation, scrolls internally, and crowded flows stay dedicated pages.
- Nusuk remains the UI/UX reference and `parityStatus=not_signed_off`; no new design system or replacement artwork is invented.
- #06/#07/#11 remain owner-blocked; #16/#25 remain blocked; #17/#18 remain owner-dependent. #200 is untouched.

## No-production-login CI proof path

- The production post-deploy workflow is public-only: it fetches `/version.json`, home, login and public plans, captures 390/1440 screenshots, verifies the deployed bundle, and never clicks quick access or submits a login form.
- The required PR `live-production-qa` still runs in full on the candidate preview. This branch's preview build enables local quick-access fixtures only; `LIVE_DEMO_*` credentials, session IDs and production-write opt-in are blank for this branch. Authenticated production browser origins are not used.
- Candidate-preview role, learning-route, Bottom Sheet and bottom-navigation scripts report `demo_ui_only_BLOCKED_OWNER` / `BLOCKED-OWNER` honestly. The evaluator retains the strict authenticated proof for normal batches and adds a separate exact-head preview visual proof for this explicitly no-production-login UI-only branch. That path requires all three roles, both viewports, all six learning-route captures, Bottom Sheet geometry, bottom-nav clearance, no runtime errors, no mutating requests, and zero production writes/deletes. It does not convert a skipped auth proof into a pass.
- The Nusuk authenticated theme matrix remains not-required for this UI-only branch; official reference assets and candidate preview comparison evidence remain separate, and Nusuk parity remains `not_signed_off`.
- Added the TypeScript declaration `apps/web/src/lib/learning-load-state.d.mts` for the new pure availability resolver; the first exact-head build exposed this declaration requirement, which was corrected without weakening the type check.


# WIRD — live role, Mushaf, Nusuk shell, and lesson-sync batch

Date: 2026-12-21 (EET)
Base: merge commit `5590643741bd45c2f19cd2fecf0a2b5f9d3bef1a` from PR #316
Branch: `feat/wird-live-role-mushaf-sync-2026-12-21`
Plan commit: `40b34df46b1ea846f5fe89064b1491624e779784`
Scope: one consolidated batch; no parallel branches.

## Goal

Verify and, where evidence identifies a defect, repair the live academy across the three quick-login roles. Preserve the existing home page and the owner-approved Nusuk-inspired internal shell. Prove admin read-only Mushaf access and the explicitly authorized demo teacher/student lesson workflow without inventing credentials, session IDs, or data.

## Baseline findings (read-only inspection)

- Main is exactly `5590643741bd45c2f19cd2fecf0a2b5f9d3bef1a`; PR #316 is merged.
- The repository already contains the shared Nusuk-style shell, profile-triggered drawer, notification and translate actions, persistent bottom navigation, shared Bottom Sheet CSS, Framer Motion, and the Quran.ws Hafs reader. Reuse these; no parallel UI framework or new design from scratch.
- The admin Mushaf panel is `apps/web/src/LiveMushafPanel.tsx`; lesson routing and role rendering are in `apps/web/src/App.tsx`. Its reader loads same-origin `/quran/hafs/*.qvp` and word JSON assets.
- Dynamic admin plans are in `apps/web/src/PlansAdmin.tsx`, public loading in `apps/web/src/lib/sync-public.ts`, and privileged admin writes in `apps/web/src/lib/sync-public-admin.ts`. Keep prices and plans database-backed; do not use presentation fixtures as production values.
- Bottom Sheet layout is centralized in `apps/web/src/bottom-sheet-standard.css`; the existing 390/desktop geometry gate is `apps/web/scripts/role-bottom-sheet-matrix.mjs`.
- Authenticated snapshot and session operations are in `apps/web/src/lib/sync.tsx`, `sync-learning.ts`, and `sync-postponements.ts`.
- The full role/lesson evidence scripts already exist: `live-filled-demo-390.mjs`, `live-g3-desktop-english.mjs`, `live-role-screen-matrix.mjs`, `role-bottom-sheet-matrix.mjs`, `live-real-class-390.mjs`, and `live-mushaf-390.mjs`.
- `.github/workflows/live-production-role-mushaf.yml` has an explicit PR branch allowlist. This new branch must be added there or the exact live QA workflow will not run for its PR. The workflow also relies on owner-managed demo credentials; its post-deploy sibling is `.github/workflows/live-filled-demo-390.yml`.
- The real-class script uses authenticated admin/teacher/student sessions and idempotent readback checks for scheduling, attendance, assessment, and homework. The user has explicitly authorized this scoped demo lifecycle in the current request. Run only with the existing owner-managed demo secrets; never print or expose their values.
- `apps/web/package.json` defines the full `npm run check` and `npm run build` gates. The check includes Quran asset integrity, security/role contracts, Mushaf persistence, Bottom Sheet geometry contracts, and visual-flow contracts.
- The public-web reader can identify the deployed homepage but cannot execute the app's SPA or render screenshots. Direct fetch of `version.json` and `health.json` was unavailable in this environment. Thus no current live bundle or authenticated UI behavior is independently verified yet.
- Development device `8fccca5f-1564-4815-88f3-a626e1bb9a7f` is Offline (last seen 2383h ago). No local repository or test runner is available in this session. This blocks safe source edits/push until the runner is reconnected.

## Exact planned files

- `apps/web/src/App.tsx` — only verified role routing, top app bar/profile drawer, login/quick-login, lesson details, or session-view defects.
- `apps/web/src/LiveMushafPanel.tsx` — only a verified reader/open/read-only/sync defect; keep admin read-only and teacher publishing role-bound.
- `apps/web/src/PlansAdmin.tsx`, `apps/web/src/lib/sync-public.ts`, `apps/web/src/lib/sync-public-admin.ts` — only a verified first-load/retry issue; preserve database-sourced packages and admin controls.
- `apps/web/src/bottom-sheet-standard.css` — only a measured sheet/nav geometry defect; preserve the bottom bar's hit area.
- `apps/web/src/lib/sync.tsx`, `apps/web/src/lib/sync-learning.ts`, `apps/web/src/lib/sync-postponements.ts` — only a proven cross-account lesson/Mushaf synchronization defect; no schema/RLS/secret changes.
- `apps/web/scripts/role-bottom-sheet-matrix.mjs`, `live-filled-demo-390.mjs`, `live-g3-desktop-english.mjs`, `live-role-screen-matrix.mjs`, `live-real-class-390.mjs`, `live-mushaf-390.mjs`, `live-public-plans-390-1440.mjs`, `live-production-readiness.mjs`, `verify-live-bundle.mjs`, `capture-nusuk-reference-assets.mjs`, `live-nusuk-theme-matrix.mjs` — repair only evidence-backed test defects; never weaken assertions or mask failures.
- `.github/workflows/live-production-role-mushaf.yml` — add this branch to the explicit PR live-QA allowlist; preserve every existing gate and concurrency control.
- `apps/web/package.json` — add tests only when new regression tests are needed; never remove existing gates.
- This plan and a final evidence report under `docs/evidence/`.

## Work sequence

1. Finish read-only baseline and exact-source diagnosis; inspect existing test scripts and latest live run artifacts.
2. If a defect is proven, map its exact source and regression test to this plan before editing.
3. Run the deployed public route checks; capture screenshots only through a working browser runner that produces verifiable artifacts.
4. Run authorized demo roles with existing secrets. Admin Mushaf opening is read-only. The requested demo class lifecycle may create/reuse exactly one disposable class/session through the existing idempotent proof script, then verify admin scheduling, teacher attendance/assessment/homework, student visibility, and two-account Mushaf sync. Do not write a Quran checkpoint as admin.
5. Keep strict readiness/error assertions; no timeout inflation, `continue-on-error` masking, skipped-to-green conversion, raw errors, hard-coded package prices, or weakening of RLS/role guards.
6. Run the full local required checks before pushing. Then require every mandatory CI check to pass on the exact PR head; skipped/neutral/pending is not pass. Merge only after full green, deploy, open the live URL again, verify the deployed bundle/version, and repeat targeted browser checks.
7. Capture WIRD and official Nusuk reference screens at source-provided dimensions when available. Compare side-by-side by screen/role and document differences. No parity claim without owner review/approval.

## Acceptance criteria

- Admin, teacher, and student quick login each reaches the correct role route and usable ready state.
- Admin can open the actual Mushaf from lesson details at 390px, read-only; no admin write/broadcast path.
- Profile menu opens only from the profile photo and is closed by default; the app bar contains only photo, notification bell, and translate icon on all internal screens.
- Bottom Sheets rise above the bottom bar, scroll internally, leave the bar visible and clickable; crowded forms retain the existing dedicated-page fallback.
- Dynamic packages render on first visit without a prolonged loading stall or static fallback values; admin remains the source of truth for package name/price/classes/duration/services/features/status/order.
- Existing home/landing page and triple quick-login remain intact.
- Authorized real lesson workflow proves admin scheduling, teacher attendance/evaluation/homework, student visibility, and cross-account Mushaf progress synchronization with captured evidence.
- Desktop and 390px screenshots for all three roles are captured from the deployed app, with side-by-side official Nusuk references and a differences log.
- Required local checks and all mandatory CI checks pass on the exact pushed head; deployment and live verification are separately evidenced.

## Safety and blockers

- No paid services, browser-credit top-ups, or spending.
- No schema/migration/RLS changes, auth-user mutations, secrets exposure, or unrelated production writes.
- Use only the existing owner-managed demo credentials. If they are unavailable to CI, report the exact missing secret names without exposing values.
- No source code push without a connected local runner and passing local checks. The registered development device is offline; reconnect it before implementation or local test execution.
- Do not touch deferred PR #200. Do not open another branch while this one is active.


## Post-deploy evidence on base commit 5590643741bd45c2f19cd2fecf0a2b5f9d3bef1a

- Deploy trigger run `50766263651`: SUCCESS. This confirms Cloudflare accepted the deploy hook, not by itself that the app was healthy.
- TypeScript build run `50766263680`: SUCCESS. `npm run build` and `npm run check` passed; local fixture role journeys, Bottom Sheet checks, accessibility audit, desktop/mobile shell geometry and Mushaf fixture checks all completed successfully. Artifact: `responsive-profile-visual-proof`.
- Post-deploy `live-filled-demo-390` run `50766300586`: FAILURE. Its exact deployed-commit build passed; public homepage/admin-sheet 390 check passed; live bundle byte-parity check passed; public desktop English homepage passed.
- Owner-managed demo credentials were present (preflight passed). The authenticated desktop role script entered the student account and captured student overview/calendar/learning/profile at 1440px. It then failed while logging out of the student account before teacher/admin roles ran.
- Exact failure: `page.waitForFunction: Timeout 15000ms exceeded` in `clickSpaAndWaitForURL` at `apps/web/scripts/live-spa-navigation.mjs:20`, called from `apps/web/scripts/live-g3-desktop-english.mjs:281`. That call is the drawer logout navigation after the student route matrix. The drawer had passed its visible/on-screen geometry assertions in the preceding student screenshots. The helper additionally waits for `DOMMatrixReadOnly(...).m41` to settle within 1px of zero. This is the failing assertion; the available logs do not yet prove whether the app's transform or the helper's measurement is wrong. Do not loosen/remove it without adding a reliable geometry/transition diagnostic and regression test.
- Because the desktop role workflow failed, the downstream `Live production role and Mushaf verification` run `50766918075` was SKIPPED. Therefore authenticated 390px roles, admin lesson Mushaf opening, the live class lifecycle, and two-account Quran sync have no current production proof.
- The post-deploy public run's live bundle parity and homepage success are positive but do not replace those skipped authenticated proofs. Artifacts available from run `50766300586`: `live-bundle-parity`, `live-home-390`, `live-home-desktop-english`, and partial `g3-live-desktop-english`. The latter contains only the student route screenshots captured before the logout failure.
- The real-class lifecycle and Mushaf two-account checks are not present in the failed workflow's executed jobs; they are in the downstream workflow that was skipped. Keep their status NOT RUN, not passed or failed.

## Next exact repair hypothesis (not yet implemented)

- Add a sanitized diagnostic at the helper timeout containing drawer class/aria-hidden, computed transform string and matrix translation, bounding rect, viewport, transition duration/property, and active animation states. Never log account credentials, tokens, or session identifiers.
- Make the SPA helper's readiness criterion agree with the real user-visible requirement: drawer open and fully inside the viewport, with the transform transition settled. Keep a real pointer click on logout and the exact `/login` route assertion. Add deterministic tests for RTL/LTR, opening animation, and already-open drawer states.
- Re-run the exact deployed live desktop role matrix. It must reach teacher and admin routes before moving to the 390px suite; no screenshot from student-only execution counts as a three-role pass.

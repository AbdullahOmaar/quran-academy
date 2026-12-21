# WIRD — live role, Mushaf, Nusuk shell, and lesson-sync batch

Date: 2026-12-21 (EET)
Base: merge commit `5590643741bd45c2f19cd2fecf0a2b5f9d3bef1a` from PR #316
Branch: `feat/wird-live-role-mushaf-sync-2026-12-21`
Scope: one consolidated batch; no parallel branches.

## Goal

Verify and, where evidence identifies a defect, repair the live academy across the three quick-login roles. Preserve the existing home page and the owner-approved Nusuk-inspired internal shell. Prove admin read-only Mushaf access and the authorized teacher/student lesson workflow without inventing credentials, session IDs, data, or writes.

## Work sequence

1. **Baseline and route inventory (read-only first).** Inspect current main/branch source, package scripts, CI workflows, auth/demo setup, route guards, app-bar/profile drawer, bottom navigation/sheet primitives, package loading, lesson detail, Mushaf reader, session attendance/evaluation/homework synchronization, and existing QA scripts. Confirm the deployed bundle and live route behavior separately from GitHub merge metadata.
2. **Plan-to-code mapping.** Record the exact source/test files found during inventory in this plan before changing application code. Reuse existing components and libraries; no new project, duplicate URL, or from-scratch UI.
3. **Live public checks.** Open the deployed site and test only non-authenticated routes that do not mutate data. Capture desktop and 390px screenshots only where the browser environment can actually render and save verifiable evidence.
4. **Authenticated role checks.** Use only existing authorized demo accounts and a real owner-designated disposable lesson session. Admin Mushaf check is read-only. Do not create a class/session, alter attendance, publish a lesson, or write a Quran checkpoint unless the owner has supplied the exact `LIVE_DEMO_MUSHAF_SESSION_ID` and explicitly authorized that disposable lifecycle.
5. **Fixes.** Address verified root causes only, in this branch. Keep strict readiness/error assertions; no timeout inflation, `continue-on-error` masking, skipped-to-green conversion, raw errors, hard-coded package prices, or weakening of RLS/role guards. Preserve dynamic admin-managed packages and the three quick-login choices.
6. **Verification.** Run the full local required checks before pushing. Then require every mandatory CI check to pass on the exact PR head; skipped/neutral/pending is not pass. Merge only after full green, deploy, open the live URL again, verify the deployed bundle/version, and repeat the targeted browser checks.
7. **Visual comparison.** Capture WIRD and official Nusuk reference screens at their source-provided dimensions when available. Compare side-by-side by screen/role and document differences. No parity claim without owner review/approval.

## Expected inspection targets (confirm actual paths before editing)

- App routing, auth/session role resolution, demo quick-login configuration.
- Shared authenticated app shell: profile-only drawer trigger, bell, translate action, header spacing.
- Bottom navigation, Bottom Sheet/drawer primitives, z-index, viewport/scroll behavior.
- Public/admin package fetch/cache/loading/retry path and dynamic package data.
- Lesson details and Quran reader integration, admin read-only checkpoint behavior.
- Teacher/student lesson session synchronization: attendance, evaluation, homework, notes.
- Existing Playwright/browser QA scripts, build/typecheck/test scripts, and GitHub Actions workflow definitions.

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
- No production writes, new sessions, user/auth changes, schema changes, secrets, or RLS changes.
- No session ID or demo credentials will be guessed. If the owner-designated disposable session ID / authorization is absent, the authenticated cross-account write workflow remains explicitly BLOCKED while read-only checks continue.
- No source code push without a connected local runner and passing local checks. The registered development device was offline at plan creation; reconnect it before implementation or local test execution.
- Do not touch deferred PR #200. Do not open another branch while this one is active.

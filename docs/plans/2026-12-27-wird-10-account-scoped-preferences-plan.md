# WIRD-10 account-scoped preferences — execution plan

Date: 2026-12-27
Base: `main` at `b0307ece6139b931989fccd8f27b5cfb1fd6f99a`
Branch: `feat/wird-10-account-scoped-preferences-2026-12-27`
Scope: WIRD-10 partial — shared drawer preferences across student, teacher and admin.

## 1. Goal
Prevent appearance and reminder preferences from leaking between accounts that use the same browser. Keep the existing Nusuk-aligned drawer and controls; make their browser-local state account-scoped and deterministic when the active account changes.

## 2. Inspection findings
- `apps/web/src/App.tsx` currently reads and writes the global keys `ward-theme-v1` and `ward-reminders-v1`.
- The same authenticated shell renders the drawer for student, teacher and admin, so those global keys are shared across roles/accounts in one browser profile.
- The existing theme control is a local appearance preference. Reminder enablement is local browser state; the scheduled reminder effect can create app notifications, so this batch will not enable reminders during production verification.
- The approved visual reference is already documented in `docs/NUSUK-RESOURCES.md`; no new shell, landing-page change, or visual redesign is needed.
- Package cards already read the admin-managed plan source. No prices, package records, billing settings or financial values are in scope.

## 3. Implementation
1. Add a small typed preference-storage helper that derives stable keys from the authenticated user ID, falling back to the academy user ID/email only when necessary.
2. Use separate versioned keys for theme and reminders. Never fall back to the old global keys, because their owner/account cannot be established safely.
3. Keep per-account preference state isolated while the mounted app switches users; a newly active account reads only its own values and defaults to light theme/reminders off when no value exists.
4. Persist only to browser localStorage. Do not call Supabase, write academy records, send notifications, or change user/account data.
5. Preserve the current drawer controls, labels, keyboard/switch semantics, responsive layout, and Nusuk-aligned colors/geometry.

## 4. Files
- `apps/web/src/lib/account-preferences.ts` — stable account-scoped key and safe read/write helpers.
- `apps/web/src/App.tsx` — wire current account identity to theme/reminder state and persistence.
- `apps/web/scripts/wird-10-account-preferences-contract.test.mjs` — contracts for key isolation, defaults, safe storage failures, and role-shell wiring.
- `apps/web/package.json` — add the focused test to the existing check chain.
- This plan document.

## 5. Required tests and acceptance
- Unit/contract tests: two authenticated IDs never share keys; same account is stable across role labels; fallback IDs are deterministic; missing/throwing storage safely returns defaults; no read/write of the legacy global keys remains.
- Shell contracts: student, teacher and admin retain the same accessible theme/reminder controls; no preference mutation occurs from read-only route capture.
- Run focused contract tests, full `npm run check`, TypeScript/build and the existing bundle-size gate unchanged.
- Run exact-head CI including both build checks, validate, GitGuardian and read-only `live-production-qa`.
- After merge, verify Cloudflare Pages deployment SHA and live `version.json`, home and login, then authenticated role routes and drawer settings at 390/1440 where the existing post-deploy route supports them.
- Existing Bottom Sheet, plan-card and admin pricing contracts must remain green; prices remain dynamically sourced from admin settings.

## 6. Explicit boundaries
- No Supabase schema/RLS/RPC/secrets or account data changes.
- No production writes, deletes, uploads, notification sends, or reminder activation during live QA.
- No pricing/package edits or financial decisions.
- No landing-page changes; no new UI system; Nusuk is the ready visual reference.
- Existing Bottom Sheets must remain above and clear of the persistent bottom navigation with internal scrolling; crowded forms remain pages.
- Do not touch issue #200.
- Do not change bundle budgets, test contracts, required checks, or workflow skip rules.

## 7. Completion rule
One branch and one PR only. Merge only after every required check succeeds on the exact final PR head. Verify merge, deployment, live release identity and 390/1440 read-only behavior before deleting the merged branch and closing the batch.

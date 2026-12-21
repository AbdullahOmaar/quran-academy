# وِرد أكاديمي — UI/UX full review plan
Date: 2026-12-21
Repository: `AbdullahOmaar/quran-academy`
Base: `main` at `6bf163275830331961675e9164869c604ad56ff1`
Branch: `review/wird-internal-ui-ux-2026-12-21`
Owner order: 2026-12-21 18:57 EET — UI/UX review and re-organisation only; no feature development until joint review and owner approval.

## Decision and safety boundaries
- One branch, one writer, one PR. Do not reuse the older divergent `feat/nusuk-internal-ui-parity-2026-12-20` branch (92 commits ahead and 192 behind this main).
- Public landing page is frozen. No markup, CSS, copy, assets, pricing, or behavior changes there.
- No Supabase migrations, writes, account changes, secrets, deployment settings, or auto-deploy changes.
- No live class creation or postponement mutations in this UI/UX batch.
- `LIVE_DEMO_MUSHAF_SESSION_ID` and `LIVE_DEMO_POSTPONEMENT_SESSION_ID` remain `BLOCKED-OWNER` by exact name. They do not block the UI review.
- One read-only public plan-card check is allowed. No second cache retry/query in this batch.
- No Nusuk match claim until actual 390px side-by-side evidence, Boss review, and owner approval.

## Scope
All authenticated internal screens and states for student, teacher, and admin:
- Home/dashboard, calendar, classes/sessions, learning modules and Mushaf entry, journals/records, evaluations, payments/plans, certificates, chat, profile/drawer, notifications, admin operations, forms and sheets.
- Arabic RTL and English LTR; light and dark; 390px mobile and 1440px desktop.
- Loading, empty, disabled, success, polite error, open/selected, and navigation states.
- Approved public landing page excluded.

## Baseline code inspection (read-only, before UI changes)
1. `App.tsx` currently renders the app bar in the required three-control order: profile photo/menu, notification bell, language icon. No date/time markup is present in that app-bar JSX.
2. `internal-nusuk-theme.css` forces the app bar background to `#1a1d22` in both themes. This is a source-level cause consistent with the owner's light-mode black app-bar complaint.
3. `W.tsx` repeats long helper text and a separate empty-state sentence in each of three daily-Wird tracks. This is a source-level cause consistent with the owner's long/empty card complaint.
4. `bottom-sheet-standard.css` currently uses a 68px bottom-navigation variable in one layer while the measured Nusuk target is 64px plus safe area; actual computed geometry must decide whether this is a defect.
5. `role-navigation.ts` defines four persistent primary destinations per role and a canonical drawer route list. All visible routes still require screenshot coverage.
6. Existing route/theme/sheet capture scripts are reused; no parallel screenshot framework will be added.

## Baseline capture and review sequence
1. Run exact-head TypeScript build and complete contract suite.
2. Capture production baseline and candidate preview at 390px and 1440px for all visible student, teacher, and admin routes.
3. Capture light/dark theme comparisons, official Nusuk reference assets, and Bottom Sheet geometry.
4. Inspect downloaded artifacts and reject blank, partial, loading, or wrong-state screenshots.
5. Record findings by role, route, viewport, language, theme, severity, and screenshot.
6. Only then apply the smallest grouped UI fixes on this same branch.
7. Rerun build/tests and all affected screenshot matrices on the exact new head.
8. Require all mandatory checks green on one SHA; merge immediately only after exact-head verification.
9. Allow automatic Cloudflare Pages deployment; verify exact live SHA/bundle and the public no-change checks.
10. Boss performs the personal review, reports every remaining defect, and the same branch receives only scoped corrections until joint review is complete. No owner approval or Nusuk parity claim is implied by CI.

## CI scope for this owner batch
- Keep read-only role, route, theme, official reference, Bottom Sheet, and one public package-card check.
- Skip live class creation/reuse and downstream session-bound lesson/Mushaf sync proofs; record the two named owner blockers instead.
- The workflow detects this plan file on both PR and post-deploy runs so the same UI-only safety boundary remains in force after merge.

## Acceptance
- Complete route coverage with usable 390px and 1440px evidence for all three roles.
- Light/dark and RTL/LTR are checked independently.
- No raw errors, clipped text, overflow, hidden primary controls, ambiguous selected navigation, or sheets covering the bottom bar.
- App bar has only the three required controls and adapts to light/dark.
- Daily Wird empty state is concise and actionable.
- No public landing or package values change.
- No schema/data/secret/deployment configuration changes.
- CI/build/deploy/live verification are separately evidenced; skipped/blocked checks are never called passed.


## Evidence review — 2026-12-21 post-merge capture

The PR #322 candidate matrix was captured at 390px and 1440px for student, teacher, and admin, in light and dark themes. It is a diagnostic comparison, not a completed redesign: PR #322 changed only this workflow and this plan document, so the PR candidate UI is expected to match the production baseline.

Confirmed visual defects from the 390px side-by-side captures:
- Student light mode: dark charcoal app bar despite light theme; yellow/beige page surface unlike the clean Nusuk light surface; oversized welcome heading; daily-Wird card uses three tall empty mini-cards with repeated empty copy.
- Teacher light mode: session titles visibly include long UUID suffixes, creating noisy rows and forcing titles to wrap; repeated session cards dominate the viewport.
- Admin and other role screens require the full matrix review before claiming parity; no blanket match claim is permitted.
- The light/dark theme matrix and Bottom Sheet audit passed technically, but that means the layouts were measurable and the sheets stayed above the nav — not that the visual design was approved or matched.

## Actual UI correction batch (this branch)

This follow-up branch is permitted only because PR #322 is merged and closed; it is still the same owner-directed UI/UX-only task, not feature development. The first correction batch:
- Keep the light workspace's measured warm Nusuk shell and charcoal app bar; normalize card surfaces and spacing without departing from the official reference contract.
- Replace repeated per-track empty Wird helper copy with one concise empty state; keep three track counts compact.
- Strip trailing database UUIDs from visible session titles while retaining the actual session IDs in data/actions.
- Keep the landing page, plans/prices, Supabase schema/data, secrets, and live class lifecycle untouched.

## Required acceptance before calling the UI review complete
- Compare actual post-change candidate screenshots against Nusuk at 390px and 1440px, all three roles, light and dark; visually inspect the side-by-side files rather than relying only on a green script result.
- Confirm the Nusuk light shell/app-bar measurements; confirm daily-Wird emptiness is compact; confirm no session UUID appears in student/teacher/admin visible titles.
- Verify all shared Bottom Sheets remain scrollable and end above the persistent bottom navigation; verify the chat composer remains fixed and unobstructed.
- Verify profile/drawer, Mushaf opening/page turn, role navigation, dynamic admin-managed packages, and triple quick sign-in.
- Confirm no public landing changes and no raw errors for dormant features.
- Record any failed or skipped checks explicitly. The two owner-provided session IDs remain owner-blocked by exact name and are not to be fabricated.


## Live QA correction notes

- The first candidate parity run correctly failed because the initial light-shell change moved the shell and app bar away from the measured Nusuk contract. The check was not weakened. The candidate now restores the reference's warm light shell, charcoal app bar, and gold controls while retaining the compact daily-Wird and neutral card work.
- Code review found the UUID-suffix regular expression had double-escaped whitespace tokens. Corrected the source regex to use real whitespace matching; this is required for the visible title cleanup to work.


## Post-deploy audit finding — admin operations summaries

The post-deploy authenticated admin screenshot exposed another UUID leak outside the calendar/session-card path: the «حصص اليوم» summary and pending postponement/review summaries in AdminOperationsCenter rendered raw session title values. The session card fix alone was therefore incomplete. This follow-up applies the same safeSessionText display normalization to all three admin summary surfaces and adds a contract assertion. It does not alter the session identifiers used for navigation or data access.


## Nusuk theme-matrix failure — root cause and correction

The authenticated live QA on PR #324 failed the exact check `Compare Nusuk light/dark theme on every internal role route at 390px and 1440px`. The diagnostic artifact `nusuk-parity-diagnostics` showed the first candidate failure at `apps/web/scripts/live-nusuk-theme-matrix.mjs:185`: `.compact-card small` measured 12px where the 390px Nusuk contract requires 13–14px. The root cause was the global `#root .app-shell small` rule forcing 12px and a 1.4 line height, conflicting with the component-specific 13px secondary-copy contract. The correction changes that global internal small-text baseline to 13px / 1.55 line height; the check itself remains unchanged. This is a real legibility fix, not a weakened assertion.


## Follow-up: daily-Wird captions below the mobile readability contract

The failed authenticated Nusuk theme matrix on the student light-theme 390px route reported `secondary copy font` at 12px (expected 13–14px), from `apps/web/scripts/live-nusuk-theme-matrix.mjs:186`. The root cause was the more specific daily-Wird rules in `internal-nusuk-theme.css`: the first stats caption forced 12px, the trailing caption forced 11px, and the <=520px override reduced that trailing caption to 10px. The earlier global 13px rule could not override these component-specific declarations. This follow-up sets both daily-Wird captions and the empty-state copy to 13px / 1.55 line-height at mobile widths, and adds explicit contract assertions for those exact declarations. The live matrix remains unchanged and must pass on the updated PR head before merge.

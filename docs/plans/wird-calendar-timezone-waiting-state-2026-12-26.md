# Plan — calendar waiting state when academy timezone is unavailable

Date: 2026-12-26
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `17a6812546ffb10d9d5226a25514320428c254d5`
Branch: `fix/wird-calendar-timezone-waiting-state-2026-12-26`
Scope: one authenticated UI correction plus exact-head regression and read-only live evidence.

## Preflight inspection and root cause

- PR #396 merged as `17a6812546ffb10d9d5226a25514320428c254d5`; Cloudflare deploy succeeded and `version.json` plus live bundle parity are exact.
- Post-deploy live QA run `51943521935` proved student/teacher/admin screenshots at 390 and 1440, 96 authenticated role/theme route captures, learning routes, 390px end-scroll, official Nusuk directional comparison, and Bottom Sheets.
- The post-deploy WIRD-17/18 read-only audit failed with the exact error: `Teacher calendar did not explain the missing assignment.`
- Evidence: `teacher-calendar-390.png` shows the academy-timezone-unavailable warning and an empty assigned-classes area, but no role-aware schedule waiting state.
- Source root cause in `apps/web/src/App.tsx`: `CalendarView` computes `upcomingSessions` and `hasUpcomingSessions`, then returns early when `selectedDateValue` is empty. That early return renders only the timezone warning, bypassing the `ScheduleWaitingState` rendered later in the normal calendar branch.
- This is a product UI defect, not a missing-session test fixture. Do not use the device timezone as a fallback, create a session, or fabricate a meeting URL.

## Goal

When the academy timezone is unavailable and no upcoming session is assigned, student and teacher calendar routes must still show the correct designed, localized schedule waiting state alongside the safe timezone warning. The calendar must not infer dates from the device timezone.

## Planned files

1. Modify `apps/web/src/App.tsx`:
   - Preserve the existing fail-closed timezone behavior and early return.
   - Before/alongside the warning in that early branch, render `ScheduleWaitingState role={role} context="calendar"` only for student/teacher when `!hasUpcomingSessions`.
   - Keep admin behavior unchanged.
   - Do not change session filtering, calendar dates, meeting-link authorization, or data loading.
2. Modify `apps/web/scripts/wird-17-teacher-waiting-dark-contract.test.mjs`:
   - Assert the no-timezone early-return branch includes the role-aware waiting state for student/teacher.
   - Assert the device-timezone fallback remains absent and no session/link is fabricated.
3. Modify `apps/web/scripts/wird-17-18-schedule-readiness-live.mjs`:
   - Add a read-only student calendar capture at 390/1440 and assert the student calendar waiting marker when no upcoming session exists.
   - Retain teacher calendar checks at both widths, exact SHA/bundle pinning, zero-write guards, no raw backend leak, no fabricated link, no overflow, and persistent 390px navigation.
   - Ensure evidence is written before assertions so failures retain screenshot/JSON diagnostics.
4. Update this plan with exact-head implementation/test results and add a post-deploy readback under `docs/evidence/` after live proof.

## Validation

- Focused WIRD-17 contract tests and syntax check for the live audit.
- Full `npm run check` and `npm run build`.
- Required PR checks on one immutable final SHA: validate, build (push), build (pull_request), live-production-qa, GitGuardian. SKIPPED is not success.
- After merge: automatic Cloudflare deploy, exact `version.json` SHA and bundle parity, home/login HTTP 200, student/teacher/admin 390/1440 role matrix, learning routes, Bottom Sheets, end-scroll, and schedule-readiness audit.
- If any failure occurs, inspect the exact failing step/log and fix the root cause on this branch; do not weaken checks.

## Fixed guardrails

- No production writes/deletes, sessions, classes, meeting URLs, attendance, assessments, homework, postponement requests, or cleanup.
- Only read-only authenticated evidence; existing account credentials are used, never created or changed.
- Nusuk remains the ready-made UI/UX reference. Official store assets are directional only; `parityStatus=not_signed_off`.
- All forms remain Bottom Sheets from below the visible, pressable bottom bar with internal scroll; crowded flows remain pages.
- Dormant features keep designed `قريبًا` states, never raw errors.
- Landing page untouched; mascot motion remains inside authenticated app only.
- Dynamic package pricing remains admin-managed; no hardcoded or saved prices.
- The 29-item evidence map remains **20 proven / 7 partial / 2 blocked** unless independent exact evidence satisfies an item. #06/#11 and owner-managed real-session gates do not block this independent UI correction.
- PR #200 remains untouched.

## Implementation update — 2026-12-26

- Added the role-aware waiting state to the no-selected-date early return for student/teacher while preserving the explicit no-device-timezone warning.
- Added the student calendar to the 390px/1440px read-only audit alongside the teacher calendar.
- Every captured schedule screen now writes its JSON state immediately after the screenshot and before assertions, preserving diagnostics on failure.
- Extended the WIRD-17 contract to protect the early-return behavior and the PR-preview audit wiring.
- The schedule audit now runs against the local PR preview before merge (while still pinning production `version.json` and bundle to the base SHA), and again against the exact deployed production SHA after merge.
- The new branch is explicitly UI/UX-only and excluded from production-write activation; no production writes were performed.

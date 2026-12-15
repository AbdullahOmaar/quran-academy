# Proposed OS-212 — calendar and session truth preflight

Status: proposed scope / documentation-only. This is a design proposal created from repository and demo-data evidence; it is not asserted to be an existing canonical Ous task mapping. No application behavior or live session data is changed by this PR.

## Why this work is needed

The current demo evidence records five session rows, all explicitly labelled as demonstration sessions and all completed, dated 9–13 December 2026. The same evidence says there is no upcoming session in that five-row set. The current calendar already has an explicit empty state for upcoming classes and displays date-group empty states. PR #149 separately addresses the scheduling form's date default/minimum; this proposal does not duplicate or modify that branch.

The customer-facing risk is presenting a historical fixture as an upcoming real lesson, or implying that a date input default created a real scheduled session.

## Proposed objective

Make calendar and session presentation truthful, predictable, and easy to demonstrate without writing or fabricating data.

## Acceptance criteria

1. **Truthful status and time**
   - A session is described as upcoming only when its persisted date/time is in the future according to the academy's agreed timezone.
   - Completed demonstration fixtures remain visibly identifiable as demonstration/history and are never relabelled as upcoming.
   - The UI does not infer a future session from a date-picker default, local demo state, or an empty calendar cell.
   - Date/time display uses the same explicit timezone rule across list, week, month, day, and session detail views.

2. **Empty and historical states**
   - No upcoming rows produces the existing localized empty state; it must not generate placeholder sessions.
   - Historical completed sessions remain available in their appropriate historical context and carry a clear demo label where the underlying record is a demo fixture.
   - Mixed datasets sort deterministically by date and time, with stable session identity and no duplicate cards across calendar layouts.

3. **Invalid metadata resilience**
   - Missing or malformed date/time metadata renders a localized safe fallback, not Invalid Date, raw undefined/null, or a runtime exception.
   - A malformed row cannot be silently moved into the future or marked upcoming.
   - The existing malformed teacher calendar metadata check remains a required regression test.

4. **Role visibility**
   - Student, teacher, and admin see only sessions authorized for their role and academy.
   - Client-side filters are not treated as authorization. Do not broaden RLS or add guardian access in this scope.
   - Any live-role assertion must use an actual authenticated JWT and the intended academy; fixtures are reported separately.

5. **Responsive and interaction contract**
   - Reuse the existing calendar, session cards, session detail page, date utilities, and navigation; no parallel calendar or rebuild from scratch.
   - Use Nusuk as the UI/UX reference while preserving Wird branding.
   - Keep the app bar order: profile photo/avatar, notifications, language.
   - Create/edit session forms open as Bottom Sheets, closed by default. If a workflow becomes crowded or multi-step, move it to a dedicated page.
   - Filters remain paused; do not add new filter controls.
   - Verify 390px Arabic RTL and English LTR, light/dark, plus desktop 1440px. No horizontal overflow or clipped fixed actions.

## Safe test matrix

| Scenario | Expected result |
|---|---|
| No future sessions | Localized empty upcoming state; no fabricated row |
| Only completed demo fixtures | Historical/demo presentation, never upcoming |
| One real future session in disposable test data | Appears once in upcoming list and correct calendar date |
| Session exactly at timezone boundary | Same status across list and calendar using the agreed academy timezone |
| Missing/invalid date or time | Safe localized fallback; not upcoming |
| Student/teacher/admin JWT | Only authorized academy-scoped rows |
| Cross-academy actor or unrelated role | No unauthorized session rows |
| Arabic/English × light/dark at 390px | Correct direction, readable layout, no overflow |
| Desktop 1440px | Existing page hierarchy preserved |

Tests involving writes must use disposable non-production records and owner-approved test identities only. Do not alter today's live demo data.

## Implementation sequence after owner approval

1. Confirm the academy timezone contract and source of truth for session timestamps.
2. Audit existing date helpers and calendar/session components; reuse rather than duplicate.
3. Add focused unit tests for date classification, timezone boundaries, sorting, and malformed metadata.
4. Add role-scoped browser assertions against disposable fixtures.
5. Capture 390px role screenshots and 1440px desktop evidence on the exact PR head.
6. Keep all database, RLS, auth, account, secret, price, and production-data changes out of scope until separately approved.

## Explicit exclusions / demo safety

- No merge, deployment, migration, hosted DB query/write, or production data edit.
- No account creation, password reset, role or membership change.
- No access to or modification of demo credentials, secrets, prices, or owner-only settings.
- No synthetic upcoming sessions or fabricated attendance/assessment records.
- Do not change workflow triggers or the existing CI branch allowlist.
- PR #147 remains the preserved demo baseline; #145 remains frozen.
- This proposal does not claim OS-212 complete. It is a reviewable design proposal pending confirmation of canonical task ownership and acceptance.

## Evidence basis

- docs/evidence/live-demo-auth-blocker-2026-12-15.md: current demo session and homework data caveats, plus presentation-safe sequence.
- apps/web/src/App.tsx: existing calendar week/day/list/month views and localized empty state.
- feat/demo-scheduling-date-readiness / PR #149: separate dynamic date default/minimum work; not modified here.
- PR #152 exact-head CI: includes successful malformed teacher calendar metadata verification on bd78101b22252850f9a5c39ed78abfcabecd6cfb; this proposal does not replace that evidence.

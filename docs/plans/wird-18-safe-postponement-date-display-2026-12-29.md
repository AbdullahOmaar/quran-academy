# WIRD-18 — Safe postponement date presentation

Date: 2026-12-29
Base/main: `941f7a86df9ce82d73e83bafec1cae2c1599bd26`
Branch: `fix/wird-18-safe-postponement-date-display-2026-12-29`
Scope: WIRD-18 presentation robustness only. No request creation, decisions, persistence, or production evidence promotion.

## Inspection finding (before implementation)

- The canonical 29-item evidence map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- #17 is the earlier partial item, but its teacher/student waiting state and next-real-session recovery are already implemented in `ScheduleWaitingState.tsx` and covered by `wird-17-calendar-next-session-recovery.test.mjs`. The remaining #17 lifecycle proof requires a real owner-assigned teacher session; no such session will be created or assumed.
- #18 remains PARTIAL because there is no owner-approved real non-zero postponement request to prove persisted lifecycle.
- `TeacherPostponementTriage.tsx` formats `originalDate` and `proposedDate` directly with `new Date(value + 'T12:00:00')` and has no calendar-validity guard. A malformed date can therefore surface as the literal localized equivalent of “Invalid Date” in the teacher inbox.
- Existing `teacher-postponement-triage.test.mjs` covers ordering, search, malformed `createdAt`, deduplication and immutability, but not malformed `originalDate` / `proposedDate` presentation.
- The existing shared Bottom Sheet and student eligibility guard are unrelated and must remain unchanged.

## Goal

Render valid postponement dates consistently in the current locale, and replace malformed/missing/non-string/impossible date metadata with a concise localized “date unavailable” fallback. Never render “Invalid Date”; do not hide the request or alter its status/order.

## Planned files

1. `apps/web/src/lib/teacher-postponement-triage.d.mts` — declare the new exported helper for TypeScript consumers.
2. `apps/web/src/lib/teacher-postponement-triage.mjs`
   - Add a pure `formatPostponementDate(value, language)` helper.
   - Accept only exact valid Gregorian `YYYY-MM-DD` calendar dates.
   - Format valid dates using `ar-EG` or `en-US` with UTC timezone to avoid device-timezone day drift.
   - Return localized safe fallback for invalid, impossible, blank, or non-string values.
3. `apps/web/src/TeacherPostponementTriage.tsx`
   - Replace the unsafe inline `dateLabel` implementation with the helper.
   - Keep status, filtering, ordering, request text, and display-only actions unchanged.
4. `apps/web/scripts/teacher-postponement-triage.test.mjs`
   - Add Arabic/English valid-date assertions, leap-day and impossible-date cases, malformed/non-string inputs, and verify no output contains “Invalid Date”.
   - Preserve existing ordering/deduplication and input-immutability coverage.
5. `apps/web/scripts/teacher-postponement-triage-contract.test.mjs`
   - Assert the component uses the guarded helper for both original and proposed dates and does not construct dates inline.
6. `.github/workflows/live-production-role-mushaf.yml` — add this exact branch to the exact-merge-SHA UI/UX-only post-deploy resolver and selector, so the post-merge run cannot fall back to the full production lifecycle. Keep the default PR lane read-only and all owner credentials/session IDs blank.
7. `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs` — assert exact branch inclusion in both post-deploy resolver and UI/UX-only case, while preserving all other branch and lifecycle guards.
8. This plan remains the first branch commit, before any implementation changes. The workflow addition is a safety-routing requirement discovered during read-only preflight.

## Validation and acceptance

- First commit contains only this plan; implementation commits follow it.
- Run the focused postponement triage tests, then the full `npm run check` and `npm run build`.
- Keep all shared Bottom Sheet geometry and role matrices intact; no new form is introduced.
- Read-only QA only. No production login, session creation, postponement submission/decision, Supabase mutation, writes, deletes, or LIVE_DEMO use.
- Exact-head PR remains Draft and requests Boss review. Do not mark Ready or self-merge.
- Require validate, both independent builds, live-production-qa and GitGuardian to finish SUCCESS on the same final head. SKIPPED is not PASS.
- After any owner-approved merge, deployment/live proof must use the exact merge SHA. No production writes/deletes.
- WIRD-18 remains PARTIAL pending a real owner-approved non-zero request and persisted lifecycle evidence. Map remains 20/7/2; Nusuk remains `not_signed_off`.

## Explicit exclusions

- #06, #07, #11, LIVE_DEMO, #438, #439 and deferred #200 are untouched.
- No WIRD-14 natural backend error claim or promotion.
- No package/price/admin settings, schema, RLS, RPC, credentials, secrets, landing page, mascot, or deployment configuration changes.
- No production records are created, edited, approved, rejected, or deleted.

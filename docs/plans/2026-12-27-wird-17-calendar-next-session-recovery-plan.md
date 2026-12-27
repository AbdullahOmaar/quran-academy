# Plan — WIRD-17 calendar next-session recovery (single queued batch)

Date: 2026-12-28
Repository: `AbdullahOmaar/quran-academy`
Main and production SHA: `16560060f0479c01f36a6fa3a179eca299727524`
Existing branch (reuse; no new branch): `fix/wird-17-calendar-next-session-recovery-2026-12-27`
Current branch head at plan refresh: `a94d2391461daa1df36321a5a7e14a22f5a804d9`
Branch comparison: 16 commits ahead / 0 behind current main; one existing branch only.

## Preflight and written decision

- PR #437 is merged/closed; squash merge SHA, main and deployed production SHA are `16560060f0479c01f36a6fa3a179eca299727524`. Its merged head branch is deleted.
- The 23-row #414–#436 ledger and the complete 83-commit / 26-file #437 review are now committed as `docs/evidence/pr-414-437-final-audit-2026-12-28.md`. It includes exact-head check results, historical failure diagnosis, post-merge deploy and live proof, and owner-blocker disposition.
- The only open PR is owner-deferred #200. It is excluded and must not be readied, edited, closed, or otherwise touched.
- The only active work branch is the existing WIRD-17 branch. It already contains the WIRD-17 implementation and workflow routing; current main was merged into it. Reuse it through one PR, merge, and post-merge branch deletion.
- Canonical 29-item disposition remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. Partial: #06, #07, #11, #14, #17, #18, #28. Blocked: #16, #25. #06/#07/#11 are explicit owner gates and are out of scope. Nusuk remains `not_signed_off`.
- WIRD-18's five unique teacher metrics and responsive grid are already present on current main; do not duplicate them. #14 source-truth improvements are in #437; the map remains PARTIAL until natural backend error evidence exists. #28's natural backend-error proof is also not available; do not fabricate a fault or promote it. The largest queued, safely actionable implementation already prepared is WIRD-17 calendar recovery.
- WIRD-17 remains PARTIAL until an owner-assigned real teacher session is safely observed. The UI enhancement alone cannot promote the evidence map.
- #439 is closed as reconciled: the existing WIRD-17 branch is preserved as the queued next batch, not deleted as an orphan.
- #438 remains an owner/process follow-up: the current guard's static contract is present, but its end-to-end conversion behavior has not been demonstrated on a subsequent eligible PR. Do not create a synthetic test PR or a parallel branch. Use this legitimate WIRD-17 PR event as the next available observation; if it does not prove the specified conversion, record the exact gap and owner action rather than claiming PASS.

## Goal

For student and teacher calendars, when the selected date has no class but an actual upcoming session exists in the same role-scoped session list, show a compact recovery action with the session's saved safe title, academy-local date and saved time. The action selects that existing session's date. Preserve admin behavior and the designed waiting state when no upcoming session exists.

## Planned files and implementation boundaries

1. `apps/web/src/App.tsx`
   - Use the already role-scoped `getUpcomingSessions(sessions)` list.
   - Show the nearest real upcoming session only for student/teacher and only when it differs from the selected date.
   - Never synthesize a session, title, time, meeting URL, or status; never mutate or create a session.
   - Use the academy-scoped upcoming-session list; the recovery action displays the saved academy-local `YYYY-MM-DD` key verbatim, without reparsing it or deriving it from the device clock. The existing calendar date-label formatter remains unchanged.
2. `apps/web/src/design-system.css`
   - Reuse existing `compact-focus-line` and `plain-link` styles. Avoid new CSS when the shared responsive styles suffice.
3. `apps/web/scripts/wird-17-calendar-next-session-recovery.test.mjs` and `apps/web/scripts/language-direction.test.mjs` plus `apps/web/scripts/lesson-detail-contract.test.mjs`
   - Cover student/teacher route scope, source provenance, selected-date action, saved title/date/time, no mutation, no fabricated meeting link, academy-timezone fail-closed behavior, and the moved waiting-state translations.
4. `.github/workflows/live-production-role-mushaf.yml`
   - Keep this exact branch in the required PR live-QA trigger, preview-only classification, production-write exclusion, and merged post-deploy resolver/case.
   - Keep all `LIVE_DEMO_*` credentials and write opt-in blank for this branch. The workflow may still contain session-ID expressions inside steps explicitly gated off by `ui_ux_only`; those steps must be skipped and no session ID may be read/created/reused.
   - Candidate role captures are preview-only and must be labelled as such; no authenticated production proof claim.
5. `apps/web/package.json`
   - Keep the WIRD-17 focused test in the full check chain without removing any current-main tests.
6. `docs/evidence/pr-414-437-final-audit-2026-12-28.md`
   - Preserve the full 414–437 audit and exact production proof as a committed artifact.
7. This plan.

## CI diagnosis and current fix

- The first integrated branch builds failed at the existing WIRD-068 bundle gate, not at TypeScript or the WIRD-17 contract:
  - initial JavaScript gzip: 210,192 bytes vs 210,000 budget (192 over);
  - initial CSS gzip: 40,749 bytes vs 40,650 budget (99 over).
- Do not raise or weaken the bundle budgets. The WIRD-17 recovery helper was reduced to reuse the existing compact schedule layout, and its six new CSS rules were removed (831 source bytes removed). The focused test was updated to assert the shared style contract. Exact-head build and full check must now complete successfully before PR readiness.

## Validation and acceptance

- Inspect the final diff against current main and confirm only the nine intended paths are changed.
- Run focused WIRD-17 test and the full `npm run check` plus build.
- Require validate, GitGuardian, both independent TypeScript builds, and `live-production-qa` to finish SUCCESS on the exact same final PR head. A cancelled, skipped, pending, or stale-head result is not success.
- Confirm the live-QA run is `UI_UX_ONLY=true`, preview-only, and has no production demo credentials/write opt-in; class/session creation, attendance, assessment, homework, Mushaf sync, postponement and all other owner-controlled writes remain excluded.
- Confirm Bottom Sheets remain below the bottom navigation with internal scroll; no new form is added by this batch. Crowded flows remain separate pages.
- After merge, verify Cloudflare Pages automatic deployment without changing deploy settings, exact main/deployed `version.json` SHA, public home and `/login` at 390/1440, bundle HTTP 200, no raw/runtime errors, unchanged public landing, and no public-home mascot. Verify branch deletion only after merge.
- Keep map at 20/7/2 and Nusuk `not_signed_off` unless independent item-specific evidence satisfies its acceptance criteria.

## Explicit exclusions

- Do not touch PR #200, owner blockers #06/#07/#11, blocked items #16/#25, public landing page, mascot behavior, prices/packages, subscriptions, Supabase schema/RLS/secrets/data, production records, or deployment settings.
- Do not use or expose any production demo credential/session variable. No auth/session injection.
- No production writes/deletes, class/session creation/reuse, attendance, assessment, homework, postponement, account mutation, cleanup, or new demo sessions.
- No new branch, no parallel PR, no direct main push, no Vercel, no Browser Use/TinyFish, no Facebook.

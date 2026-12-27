# Plan — WIRD-17 student/teacher calendar next-session recovery

Date: 2026-12-28
Repository: `AbdullahOmaar/quran-academy`
Current main / deployed SHA: `16560060f0479c01f36a6fa3a179eca299727524`
Existing work branch: `fix/wird-17-calendar-next-session-recovery-2026-12-27`
Branch preflight SHA: `0e7441a2481cce5e71e1021c7f35194b3b0024c7`

## Preflight and written decision

- PR #437 is merged and closed; main and the current Cloudflare production deployment are on `16560060f0479c01f36a6fa3a179eca299727524`. Its merged branch is deleted.
- The queued WIRD-17 branch already contains nine commits and six changed files. Compared with current main it is nine commits ahead and one commit behind; the merge base is `cab7b80cccf632c4e297c6a041aeed7057f23971`. Reuse this existing branch; do not create another branch.
- The only open PR is owner-deferred #200. It is explicitly excluded and will not be changed.
- Canonical 29-item disposition remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. Partial: #06, #07, #11, #14, #17, #18, #28. Blocked: #16, #25. #06/#07/#11 remain owner gates. Nusuk remains `not_signed_off`.
- WIRD-18's five unique teacher metrics and responsive grid are already present on current main; this batch will not duplicate or rewrite them. WIRD-17 remains PARTIAL until a real assigned teacher session is owner-provided and safely observed; the UI enhancement alone does not promote the map.
- Existing WIRD-17 code derives the next session from the already role-scoped session list. It does not create or mutate a session. The change addresses discoverability when a student/teacher selects an empty date despite another real upcoming session.

## Goal

For student and teacher calendars, when the selected date has no class but an actual upcoming session exists in the same role-scoped list, show a compact next-session recovery panel with its saved safe title, academy-local date and saved time. Its action returns the selected date to that real session. Preserve admin behavior and the designed waiting/empty state when no upcoming session exists.

## Planned files and integration

1. Refresh this plan on the existing WIRD-17 branch before further implementation changes.
2. Integrate current main `16560060f0479c01f36a6fa3a179eca299727524` into the existing WIRD-17 branch, preserving all #437 changes and WIRD-17 changes. Resolve only the known overlap in:
   - `.github/workflows/live-production-role-mushaf.yml`: retain all current main security/read-only selectors and add the exact WIRD-17 PR trigger, write opt-out, UI-only PR classifier, and merged post-deploy resolver/case.
   - `apps/web/package.json`: retain current main test list and include `wird-17-calendar-next-session-recovery.test.mjs`.
   - Keep WIRD-17's App, CSS, focused test and plan changes; do not overwrite current main files with stale branch snapshots.
3. Make the PR live-QA route explicitly preview-visual-only for this exact branch: include it in `previewOnlyBatch`, set `VISUAL_DEMO_ONLY=true`, and mark the exact branch as not requiring the Nusuk live comparison when those comparison steps are intentionally skipped. Blank every `LIVE_DEMO_*` credential/write secret for this branch. Keep session-creation, lesson, Mushaf-sync and postponement steps excluded by the existing `ui_ux_only` gate; no `LIVE_DEMO_MUSHAF_SESSION_ID` or postponement session is created, injected, or reused.
4. Extend the WIRD-17 workflow contract test to prove exact branch routing, preview-only proof classification, secret blanking, and that owner-controlled session workflows remain out of scope.
3. Preserve the actual academy-timezone contract; no device-timezone fallback, invented date/session, meeting URL, or status change.
4. Keep the recovery action student/teacher-only and non-mutating. No new form is introduced; Bottom Sheet implementation remains untouched.
5. Use existing Wird/Nusuk UI components and tokens. Do not redesign from scratch.

## Validation and acceptance

- Inspect the merged diff against current main before opening the single PR.
- Run the focused WIRD-17 contract plus existing calendar/timezone and truth-first UI tests.
- Require full validate, GitGuardian, both independent TypeScript builds, and `live-production-qa` to finish SUCCESS on the exact same final PR head. SKIPPED is not success.
- Verify workflow logs prove the exact branch ran in read-only UI/UX mode; no production demo secrets/session variables, no session reuse/creation, no production writes/deletes, no account/attendance/assessment/homework/postponement mutation.
- After merge, verify automatic Cloudflare Pages deployment, exact deployed SHA and `version.json`, home/login at 390/1440, no runtime/raw errors, no landing-page change, and no public-home mascot.
- Keep the 29-item map at 20/7/2 and Nusuk `not_signed_off` unless independent item-specific evidence satisfies the acceptance criteria.

## Explicit exclusions

- Do not touch PR #200, #06/#07/#11 owner blockers, public landing page, mascot behavior, prices/packages, subscriptions, Supabase schema/RLS/secrets/data, production records, or deployment settings.
- Do not set, read, expose, or alter `LIVE_DEMO_*` session variables/secrets. No auth/session injection.
- No production writes/deletes, class/session creation/reuse, attendance, assessment, homework, postponement, account mutation, cleanup, or new demo sessions.
- No new branch, no parallel PR, no Vercel, no Browser Use/TinyFish, no Facebook.

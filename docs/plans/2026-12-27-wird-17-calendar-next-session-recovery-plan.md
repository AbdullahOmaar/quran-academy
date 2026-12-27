# Plan — WIRD-17 calendar next-session recovery (single queued batch)

Date: 2026-12-28
Repository: `AbdullahOmaar/quran-academy`
Main and production SHA: `16560060f0479c01f36a6fa3a179eca299727524`
Existing branch (reuse; no new branch): `fix/wird-17-calendar-next-session-recovery-2026-12-27`
Current branch head at plan refresh: `270ff2663661ea4db38085c9a157825da72ecf13`
Branch comparison: 93 commits ahead / 0 behind current main; 14 changed paths; one existing active work branch reused (no new branch).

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
   - Derive `listSessions` from the existing role-scoped upcoming-session list, then use `listSessions[0]` as the next real session after the selected date.
   - Reuse the already lazy-loaded `ScheduleWaitingState` for the empty-day branch. It receives `listSessions[0]`; it renders the recovery action only for student/teacher and retains the ordinary empty-day state for admin/undefined roles.
   - Never synthesize a session, title, time, meeting URL, or status; never mutate or create a session.
   - Use the academy-scoped upcoming-session list; the recovery action displays the saved academy-local `YYYY-MM-DD` key verbatim, without reparsing it or deriving it from the device clock. The existing calendar date-label formatter remains unchanged.
2. `apps/web/src/ScheduleWaitingState.tsx`
   - Reuse the already lazy-loaded waiting-state component; keep admin/undefined roles on the ordinary `WirdEmpty` state and render the recovery action only for student/teacher.
   - Preserve safe localized title, saved date/time, and a non-form `plain-link` action.
3. `apps/web/scripts/wird-17-calendar-next-session-recovery.test.mjs`, `apps/web/scripts/live-role-audit-contract.test.mjs`, `apps/web/scripts/language-direction.test.mjs`, and `apps/web/scripts/lesson-detail-contract.test.mjs`
   - Cover student/teacher route scope, selected-date provenance, safe title/date/time, no mutation, no fabricated meeting link, academy-timezone fail-closed behavior, and all branch-specific secret isolation assertions.
4. `.github/workflows/live-production-role-mushaf.yml`
   - Keep this exact branch in the required PR live-QA trigger, preview-only classification, production-write exclusion, and merged post-deploy resolver/case.
   - Keep all `LIVE_DEMO_*` credentials and write opt-in blank for this branch. The workflow may still contain session-ID expressions inside steps explicitly gated off by `ui_ux_only`; those steps must be skipped and no session ID may be read/created/reused.
   - Candidate role captures are preview-only and must be labelled as such; no authenticated production proof claim.
5. `apps/web/package.json`
   - Keep the WIRD-17 focused test in the full check chain without removing any current-main tests.
6. `docs/evidence/pr-414-437-final-audit-2026-12-28.md`
   - Preserve the full 414–437 audit and exact production proof as a committed artifact.
7. This plan.

## CI diagnosis and current repair

- Historical intermediate heads exceeded the existing WIRD-068 budgets by 192 JS gzip bytes and 99 CSS gzip bytes. The implementation reuses the existing lazy `ScheduleWaitingState` and `plain-link`; no budget was raised and no CSS override remains.
- On `26d9c210`, the truth-first screen contract failed because it expected a standalone `const listSessions=...`; splitting the declaration fixed that contract.
- On `26d9c210`, initial JS gzip was 210,035 bytes vs 210,000. The next repair moved the empty-day role guard and fallback into the already lazy-loaded `ScheduleWaitingState`. At `a88c58ea`, the build passed the bundle gate at JS gzip 205.01 KB / 210 KB and CSS gzip 39.67 KB / 40.65 KB.
- The same `a88c58ea` check found two stale WIRD-14-only literal assertions in `live-role-audit-contract.test.mjs`. The contract was updated to assert both WIRD-14 and WIRD-17 secret exclusions, preview mode, and the Nusuk authenticated-matrix skip; no guard was weakened.
- On exact PR head `be8d1501`, build and bundle budget passed (JS gzip 204.88–205.01 KB / 210 KB; CSS 39.67 KB / 40.65 KB). The remaining check failure is a test-scope `ReferenceError: lines is not defined` at `live-role-audit-contract.test.mjs:354`, because the updated test reads workflow lines without declaring them in that test block. Root fix: declare `const lines = workflow.split('\\n')` within the test. Keep all WIRD-17 secret blanking, owner-write guards, and authenticated Nusuk skip intact.

## Latest exact-head corrections (2026-12-28)

- `5d7ddce32ca4995484ee126cf8ebfdd83b39e34c` and `7b324caba1aacb749212d6e6b3ffe4bbf060e34b` exposed two independent CI issues:
  - WIRD-068 build budget: initial JS gzip was 210,035 bytes against the unchanged 210,000-byte limit (+35 bytes). Do not raise the limit.
  - `live-role-audit-contract.test.mjs` still expected exact secret expressions for the previous #436 branch only; WIRD-17 correctly adds a second branch exclusion, so two contract assertions reported 0 matches instead of the expected 3 / true.
- The 7b324 PR live-QA log confirms the preview server did not start because its nested build failed the same 35-byte budget. Downstream preview routes then reported `ECONNREFUSED 127.0.0.1:4173` as a consequence, not as an independent route/runtime defect.
- The same run exposed a workflow gap: the authenticated Nusuk theme matrix was not skipped for WIRD-17, then correctly stopped with `BLOCKED-OWNER` because no production demo credentials were supplied. No login or session creation occurred. Official Nusuk store assets were captured; no raw internal comparison or sign-off is claimed.
- Commits `1122e4cace6851fe135533d800a318c331167e81` / `98dbf08bdbb9038fe37f4d5071ffaa6ef7427389` / `a88c58ea19f52dd1647180daeea9fcd6fd0c1a30` moved the recovery action into the already lazy-loaded `ScheduleWaitingState` and put the admin/undefined-role guard inside the component. The a88c build log reports `jsGzipKB:205.01` with the existing 210,000-byte limit and no WIRD-068 failure.
- Commit `6a0b663c813eb33df4eb92f4139cc57093456b90` updates the CI contract to assert that both #436 and WIRD-17 have blank credentials and production-write opt-in; it preserves the exact count of three guarded write paths.
- Commit `cb64e72a75b3f7f52c06d649b9e6bc7c4ba1a877` skips the authenticated Nusuk theme matrix for this read-only WIRD-17 PR. Official reference assets remain available; Nusuk stays `not_signed_off`.
- Commit `5707eedd44056ceeef072a8a2120d0137920f240` adds a focused assertion that the authenticated Nusuk matrix is skipped for this exact branch.
- The single-active-PR guard run `52187363277` ended `startup_failure` with no jobs created; the next synchronize run also ended the same way. This does not prove the guard converted a PR to Draft. Keep #438 as a process blocker; do not create a synthetic second PR.
- Latest reviewed source head before this plan refresh: `5707eedd44056ceeef072a8a2120d0137920f240`; the 10-file comparison includes the explicit read-only workflow-contract update. The final exact-head check set must still finish SUCCESS, including `live-production-qa`; no PASS is claimed while any check is pending, failed, skipped or on an older SHA.


## Latest CI root-cause correction (2026-12-28)

- Exact head `bc321fb8080377ada29129ae0c32b693c04eaa07`: TypeScript build and existing WIRD-068 bundle budget succeeded; JS/CSS remained within the unchanged thresholds.
- The full `npm run check` stopped in `admin-pricing-mushaf-contract.test.mjs` with exactly two stale assertions:
  - line 163 expected student/teacher/admin credential expressions to exclude only the #436 branch;
  - line 197 expected `VISUAL_DEMO_ONLY` to name only #436.
  - Both assertions failed because the actual workflow correctly excludes both #436 and WIRD-17 from production demo credentials and explicitly marks both as UI/UX-only preview batches. This is a stale contract, not a secret leak or an auth/runtime failure.
- Commit `e4399192aea57ef3805878b21fa07ade388497bb` updates those assertions to require both branch exclusions for all three roles, blank credential fallback, and explicit preview mode for both branches. No security guard or test gate was removed.
- The same exact-head workflow inspection confirms the live lifecycle steps for creating/reusing a class, retrying lifecycle, and Mushaf word sync are gated by `steps.batch_mode.outputs.ui_ux_only != 'true'`; WIRD-17 resolves to `ui_ux_only=true`. `LIVE_DEMO_*` credentials are blank for WIRD-17. These production write/session steps therefore remain skipped.
- The latest `live-production-qa` run for `bc321fb` was still executing while the full-check failure was diagnosed; its evidence is stale as soon as the test fix is pushed. Require the newly triggered exact-head run to complete; do not reuse prior-head results.


- The next full-check run after that correction progressed beyond the pricing/Mushaf contract and found one further stale literal in `live-learning-route-focused-audit-contract.test.mjs:23`: it expected the `VISUAL_DEMO_ONLY` expression to name only #436. Commit `2960f728c682bb08807b06f4f4d6ebda5122483b` updates the contract to require both #436 and WIRD-17 in the same explicit preview-only expression; it does not weaken the authenticated/live evidence requirements.
- The exact-head CI run for `2960f728c682bb08807b06f4f4d6ebda5122483b` is now running. No check result from an older head is carried forward.


- After the focused-audit contract was corrected, the next check reached `wird-17-teacher-waiting-dark-contract.test.mjs:75` and found an obsolete source-shape assertion: it expected `const hasUpcomingSessions=upcomingSessions.length>0`, while the current implementation derives it in the same declaration as `upcomingSessions` (`const upcomingSessions=...,hasUpcomingSessions=!!upcomingSessions.length`). The runtime logic and selected-date filtering are unchanged. Commit `d7b193ef585a1123042f15e196072260648bcb7f` updates the contract to assert the actual combined declaration, not to remove the state assertion.


- After the calendar contract passed, `live-role-audit-contract.test.mjs:364` found one more stale assertion: candidate preview Vite flags `VITE_ACADEMY_DEMO_MODE` / `VITE_ACADEMY_DEMO_ACCESS` still expected only #436. The current workflow deliberately enables these local-only fixture flags for both #436 and WIRD-17, while production URLs and all `LIVE_DEMO_*` credentials remain isolated/blank. The candidate-preview quick-access flag is likewise now explicitly scoped to those local candidate builds only.
- Commit `fe98dbec5eb3ecf21cb2a59ae68725d46c2bf901` updates the contract to assert both branch refs for the three local fixture flags. It does not add production credentials, session IDs, or write opt-in. The earlier run's exact failure was test assertion `demo mode is enabled only in the isolated candidate preview` at line 364; 20 preceding tests passed.


- On exact head `1bac3215a158569894de5fd2c0da42a02a2902f1`, the WIRD-17 contract then exposed two outdated empty-day copy assertions: it expected the former longer Arabic/English wording, while the actual calendar intentionally uses the existing localized `uiText('لا توجد حصص','No classes')` copy. The selected-date branch still renders `renderEvents(selectedSessions)`, and the recovery action still uses the next real saved session. Commit `a3b5124970ddcd0e6b99893548f35d143d1fa49f` updates the test to assert the existing localized copy and that the selected date renders only actual saved sessions.


- Exact-head log diagnosis for the failing validation on `8483aa7327c93da6c9924f4fc662a9362b596e39`: build passed; four of five WIRD-17 focused tests passed. The fifth test failed at its own parser, not workflow behavior: `workflow.slice(...).split('\\\\n')` split on a literal backslash+n instead of actual newline characters, so it could not locate the existing `if:` line for `nusuk_theme_matrix`. The workflow already excludes WIRD-17 and #436 from authenticated Nusuk capture. Commit `ac55c4d4445aab32e01345fbbc2acd3f1996d2ae` changes only the test parser to split on actual lines; it does not change the workflow condition, authenticated Nusuk requirements for other PRs, or any production credentials.


- Exact-head run `52188997959` on `b10a5fe8c4b402648311df691633470bde6db89b` passed TypeScript build, `npm run check`, and the WIRD-17 focused tests, then failed the browser scenario at `scenario-flow.mjs:181`: after clicking the first month-grid button, the script immediately read its class before waiting for React's selected-day render. The scenario did not log a DOM or runtime error; the specific failure was the immediate selected-class assertion. The rest of the 390px Bottom Sheet, 390px homepage, Mushaf, profile, axe and public assessment checks passed.
- Commit `edeb85753d4613eb357f2383364b0b965421f00d` strengthens the browser assertion: it deliberately selects a day that is not currently picked, waits up to five seconds for exactly one picked day matching the clicked label, and then asserts the exact selection. This does not bypass the calendar interaction or accept a stale selection; it makes the asynchronous UI state observable. If the next exact-head run still times out, treat it as a real calendar interaction defect and fix App.tsx rather than altering the assertion.

## Validation and acceptance

- Inspect the final diff against current main and confirm only the ten reviewed paths are changed; no new CSS or helper component is required.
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

## Latest live-QA preview finding (2026-12-28)

- The older PR live-QA run for `bc321fb8080377ada29129ae0c32b693c04eaa07` reached the role screenshot steps with `VISUAL_DEMO_ONLY=true` and blank `LIVE_DEMO_*` credentials, as required. The 390px helper and 1440px helper rely on the local `.demo-access` controls in preview mode; the WIRD-17 branch did not yet enable the two preview-build-only `VITE_ACADEMY_DEMO_MODE/ACCESS` flags, so the preview controls were absent. This is a preview fixture configuration gap, not a production Auth failure.
- The WIRD-17 branch must receive those two `VITE_ACADEMY_DEMO_*` UI flags only when `github.event_name == 'pull_request'` and the head ref is exactly WIRD-17. The preview identity remains `demo_ui_only_BLOCKED_OWNER` with no Supabase user ID; every `LIVE_DEMO_*` credential, write approval and session ID remains blank/unavailable. The flags must not affect push/post-deploy/production builds.
- Keep the authenticated Nusuk matrix and owner-controlled production session lifecycle skipped for this branch. The preview role matrix remains candidate-only evidence, not Nusuk parity sign-off or authenticated production proof.
- Update `admin-pricing-mushaf-contract.test.mjs` and the focused WIRD-17/role audit contracts to assert both preview flags are pull-request-only for this branch and that all live credentials remain blank. Do not weaken the full authenticated path for other branches.

## Latest exact-head test repair (2026-12-28)

- The `1bac3215a158569894de5fd2c0da42a02a2902f1` build passed the unchanged bundle budget (JS gzip 205.01 KB / 210 KB; CSS gzip 39.67 KB / 40.65 KB) and the workflow/secret contract tests.
- One legacy assertion in `wird-17-teacher-waiting-dark-contract.test.mjs` still searched for the empty-selected-date copy inside `App.tsx`. The copy and role guard now intentionally live in the already lazy-loaded `ScheduleWaitingState.tsx` to keep the initial bundle below budget. Update that contract to assert the Arabic/English empty-date copy, no-upcoming copy, and admin/undefined-role guard in `ScheduleWaitingState`, while retaining App assertions for selected-date filtering and the component call. No product behavior or CI gate is weakened.

## Exact-SHA post-deploy allowlist repair (2026-12-28)

- The current WIRD-17 contract exposed a real post-deploy classification gap: PR #436 merged from `fix/wird-14-learning-insights-source-truth-2026-12-27` (merge SHA `cab7b80cccf632c4e297c6a041aeed7057f23971`), but the exact-`merge_commit_sha` `merged_uiux_review_pr` resolver and post-deploy `case "$merged_pr_head_ref"` list contain only the later #437 branch `fix/wird-14-independent-sources-safe-live-readiness-2026-12-27`, not #436's actual head ref.
- The focused test correctly fails on that missing branch. Add the exact #436 head ref to both the jq allowlist predicate and the first post-deploy UI/UX-only case. Preserve #437 and WIRD-17 entries; do not weaken the assertion or broaden the match by PR title/commit message.
- This is a safety-critical classification repair: #436 must remain UI/UX-only on post-merge runs, with no accidental production Auth/session lifecycle. Re-run exact-head checks and the post-deploy allowlist contract before Ready/merge.

## Exact-head WIRD-17 contract correction (2026-12-28)

- On head `8483aa7327c93da6c9924f4fc662a9362b596e39`, the initial bundle gate passed at JS gzip 205.01 KB / 210 KB and CSS gzip 39.67 KB / 40.65 KB. The focused WIRD-17 test then failed its Nusuk-skip assertion because the test split the workflow slice on the literal two-character sequence `\\n` instead of actual newline characters, so it never found the `if:` line.
- Correct the test to split on actual newline `'\\n'` (one escaped newline in JavaScript source). Keep the workflow's exact WIRD-17 condition and skip behavior unchanged. This is a test parsing defect, not a reason to change the Nusuk matrix or claim sign-off.

## Exact-head full-journey assertion repair (2026-12-28)

- The exact-head build workflow `52188997959` passed `npm run build` and `npm run check` but failed the full Playwright journey at `apps/web/scripts/scenario-flow.mjs:181`: after clicking the first month-day button, the script immediately read its `class` and expected `picked` without waiting for React's state commit.
- Inspection confirmed the month-grid button and `onClick={() => setSelectedDate(...)}` are byte-for-byte identical to main; the WIRD-17 code only changes the empty-day fallback. The test uses an immediate attribute read after a state-changing click, which is race-prone.
- Repair the scenario to choose an unpicked day, click it, and wait (bounded timeout) for that same button to acquire `picked`. Keep the assertion that the selected day changes; do not replace it with a sleep, skip, or weakened check. Include a diagnostic on timeout. This is test synchronization, not a product behavior relaxation.

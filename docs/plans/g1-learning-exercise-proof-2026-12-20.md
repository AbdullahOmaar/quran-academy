# G1 learning evidence batch — Mushaf bootstrap + daily exercise
Date: 2026-12-20
Repository: `AbdullahOmaar/quran-academy`
Base: `d29ab3c0a5a30ff83d118b8d075c92498dd64f2c`
Branch: `fix/mushaf-bootstrap-daily-exercise-proof-2026-12-20`

## Goal
Close the single post-deploy failure from #311 and add the missing distinct end-to-end evidence for the existing teacher recitation-error → daily exercise → student submission → teacher review flow. Reuse the current learning-loop and homework surfaces. Do not redesign the UI or invent new learning/business rules.

## Verified starting point

### #311 and production release
- PR #311 merged as `d29ab3c0a5a30ff83d118b8d075c92498dd64f2c`.
- Cloudflare Pages deployment `cac59ba0-28ab-447b-9a5c-a7e8efc61be1` is SUCCESS on that exact SHA.
- Main TypeScript build run `50651049241`: SUCCESS, 41/41 steps, no failed or skipped steps.
- Post-deploy role/Mushaf run `50651340112`: failed only at the aggregate `Evaluate independent live evidence outcomes` gate because the authenticated Mushaf script failed. Role 390/1440, role screen matrix, Nusuk theme/reference, Bottom Sheets, real class/idempotency, lesson assessment, admin pricing and public plans all passed.
- Live class session: `2efece99-88d2-422c-af98-d6a1f42848c5`. Server readback confirmed attendance, assessment, homework assignment and student RLS visibility; retries reused the same session/receipts/assignment without duplicates.
- Teacher start action remains `قريبًا`; the class was scheduled and its records were verified, but a live meeting was not started.

### Mushaf failure diagnosis
- Exact artifact `17376876423`, file `live-mushaf-390/summary.json`, records:
  `page.waitForResponse: Timeout 30000ms exceeded`
  at `getSessions` in `apps/web/scripts/live-mushaf-390.mjs`.
- Both student and teacher browser runtime-error arrays were empty.
- The script's `login` already dispatches `ward-workspace-refresh` to resolve the authenticated academy person. Immediately afterward, `getSessions` dispatches the same event a second time and waits for another GET. The workspace refresh listener throttles closely spaced refresh events, so this duplicate event can be ignored and the second waiter times out. The production app is behaving as designed; the harness asks for a second request that is not guaranteed to happen.
- The deterministic repair is to arm the sessions response waiter before the login submission, then consume the sessions request produced by the first auth-triggered workspace bootstrap. Validate the bearer JWT subject against the authenticated user returned by Supabase Auth and validate the directory row against that same user and requested role. `getSessions` consumes this exact RLS-scoped snapshot; it no longer dispatches a second refresh. Preserve exact student/teacher person matching and designated session-ID checks. Add safe request/response diagnostics (path, method, status, JWT subject only; never tokens, emails, passwords, or secret values).

### Daily exercise evidence gap
- Issue #221's latest G1 evidence update identifies a distinct acceptance gap: a complete “last recitation mistake → daily exercise → teacher assignment → student completion” proof is not separately captured.
- Existing source already contains the feature in `apps/web/src/LearningLoopPanel.tsx`: it derives a suggestion from the latest assessment-linked error for the selected learner, shows the correction plan/repeat count, lets the teacher review/edit/approve the exercise, and sends the assignment through the existing homework path.
- Existing `LearningModulesPage.tsx` already renders the same homework assignment, lets the student submit, and lets the teacher review or request revision.
- Existing test `wird-daily-exercise-contract.test.mjs` is source-contract-only. It does not drive the actual UI journey.
- Demo fixture data already includes linked assessment/error records and a shared demo homework store. The new E2E must use the local preview/demo fixture only; it must not write to hosted Supabase or create/mutate real accounts.

## Scope and files

1. `apps/web/scripts/live-mushaf-390.mjs`
   - Make authenticated session bootstrap deterministic for both independent accounts.
   - Verify exact JWT subject and academy person mapping for each session response.
   - Keep the exact owner-designated session, planned/active status, teacher/student membership, actual Quran.ws page, teacher-to-student same-word update, offline/reconnect and server checkpoint restore assertions.
   - Capture safe diagnostics when a required response is absent; never treat missing evidence as success.

2. New `apps/web/scripts/wird-daily-exercise-e2e.mjs`
   - Run on the local Playwright preview using the existing demo role fixtures.
   - Teacher selects the seeded assigned student and sees the latest error linked to that student's assessment.
   - The suggested surah/ayah, repetition count and correction plan are visible; teacher opens the existing review Bottom Sheet, edits/approves and assigns the exercise through the existing homework store.
   - Switch to the student demo role in the same browser context; verify the exact exercise appears, student submits a response, and the persisted fixture status changes to submitted.
   - Switch back to teacher; verify the submission, add review feedback, approve or request revision, and verify the final status and feedback survive reload.
   - Include 390px geometry, internal Bottom Sheet scroll, visible/clickable bottom navigation, no horizontal overflow, closed-by-default forms and zero runtime errors.
   - Explicitly label this as fixture evidence, not authenticated production or server persistence.

3. `apps/web/scripts/wird-daily-exercise-contract.test.mjs`
   - Retain the current source/privacy/assignment assertions.
   - Add contracts for the new E2E entry point and for role-scoped assessment-error derivation and existing homework lifecycle reuse.
   - Do not introduce an unapproved “one exercise per day” uniqueness rule or a new data model.

4. `apps/web/src/LearningModulesPage.tsx`
   - Convert the existing short teacher assignment, student submission and teacher review forms in the homework lifecycle to named, closed-by-default shared Bottom Sheets.
   - Keep the homework cards and read-only feedback visible in the page; the forms open from explicit action buttons, stay full-width above the persistent bottom navigation, and scroll internally. No new UI kit or page redesign.

5. `apps/web/scripts/live-real-class-390.mjs` and `apps/web/scripts/live-filled-demo-390.mjs`
   - Keep the authenticated production/PR-preview evidence aligned with the shared homework Bottom Sheet: teacher assignment, student submission field, and teacher review controls are opened through their explicit card actions and asserted inside the portal sheet.
   - Do not treat a hidden closed-sheet form as missing functionality or query for the old inline `details` markup.

6. `apps/web/package.json` and `.github/workflows/typescript-build.yml`
   - Include the new E2E in the required full-check/build workflow after local preview is ready.
   - Preserve the existing seeded student→teacher→admin journey, WCAG audit, locale/theme matrix, desktop checks and artifact upload.

7. `docs/evidence/g1-learning-exercise-2026-12-20.md`
   - Record exact-head results, fixture-vs-production distinctions, live Mushaf evidence and any remaining owner gate after actual CI artifacts are inspected.

## Validation gates
1. Run the exact daily-exercise fixture E2E locally against the local preview; repeat to check deterministic fixture reset and no duplicate fixture state.
2. Run `npm run check`, `npm run build`, script syntax checks and the complete existing student→teacher→admin scenario.
3. Run 390px Arabic/English × light/dark role matrix, Bottom Sheet audit, axe-core WCAG 2.1 A/AA and 1440px desktop checks.
4. Require exact-head PR checks and live production QA; no failed step may be relabeled passed, and conditional non-gate steps must be explicitly identified.
5. Merge only the exact green head. Automatic Pages deployment remains enabled.
6. Verify Pages deploy source SHA equals the merge SHA, then verify the production bundle and public 390px/1440px surfaces.
7. Re-run post-deploy authenticated class/idempotency, lesson assessment, and same-word Mushaf/offline/reopen proofs on production.
8. Inspect uploaded artifacts and summaries. Fixture E2E does not substitute for production authentication or RLS evidence.

## Non-negotiable boundaries
- No hosted Supabase schema, migration, RLS, Edge Function, storage, account, secret, or environment changes.
- No direct database writes outside the existing owner-managed CI verification scripts and designated disposable demo session.
- Do not expose or request credential values in logs or chat.
- Do not alter or close PR #305; it remains on owner hold. Do not alter PR #200; it remains deferred.
- Do not change prices, package activation/publication, or commercial policy.
- Reuse current Nusuk-derived components and tokens. No redesign from scratch.
- Short forms remain named, closed-by-default Bottom Sheets above the visible bottom navigation with internal scrolling. If a workflow is genuinely crowded, use the existing dedicated-page policy.
- No new branch or parallel writer until this branch/PR is merged and closed.

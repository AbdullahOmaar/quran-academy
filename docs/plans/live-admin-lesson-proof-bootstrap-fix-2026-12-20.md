# Live admin lesson proof bootstrap fix — 2026-12-20

## Status
Plan-first commit. No application code has been changed in this commit.

## Verified starting point
- Base: `main` at `4b94977e2e1e21a14724cfe12cdb01ad13fc6c67` (merged PR #309).
- Production Pages deployment: `8d075794-2b54-43bb-adae-e42e4b80d35e`, production stage succeeded for the exact base SHA.
- Post-deploy run: `Live filled demo 390px verification`, run `50640533492`.
- Student lesson proof: passed on the live 390px route.
- Teacher lesson proof: passed on the same live 390px lesson; recitation-error Bottom Sheet was within the viewport above bottom navigation.
- Admin lesson proof: blocked at `/admin?tab=sessions` by a 15-second `page.waitForResponse` timeout.
- The post-deploy artifact recorded no runtime JavaScript errors.
- The live postponement proof is separately blocked because `LIVE_DEMO_POSTPONEMENT_SESSION_ID` is absent. This owner-managed secret is out of scope and will not be changed.

## Root-cause hypothesis
`navigateWithinAuthenticatedApp` changes routes with `history.pushState` and dispatches `popstate`; it does not reload the authenticated application. `loadAcademyWorkspaceSnapshot` fetches the admin workspace tables during app bootstrap. The admin lesson proof currently registers response waiters for `attendance`, `learning_records`, and `recitation_assessments` only inside `verifyLiveLesson`, after the admin session has already bootstrapped. The route transition may therefore miss those earlier responses. The failing timeout is likely a test-observation race, not yet evidence of a product data failure.

The implementation will verify this hypothesis and make the admin proof observe a fresh authenticated bootstrap before asserting the required REST responses. It will not weaken the expected tables, status checks, lesson identity, or owner-blocker rules.

## Goal
Make the post-deploy 390px authenticated lesson proof reliably capture the admin workspace bootstrap and independently verify student, teacher, and admin evidence for the same real non-demo lesson.

## Scope and files
- `apps/web/scripts/live-filled-demo-390.mjs`: observe the authenticated workspace bootstrap responses before route-only navigation and reuse the current admin identity's responses.
- `.github/workflows/live-production-role-mushaf.yml`: include this fix branch in the pre-merge live QA allowlist so the required production/preview proof is executed rather than skipped.
- This plan file: record the exact hypothesis, scope, and acceptance criteria.
- No React/application runtime code, SQL, migrations, RLS policies, Edge Functions, secrets, credentials, or hosted data changes.

## Checks
1. `npm run check` from `apps/web`.
2. PR TypeScript/build and schema validation on the exact branch head.
3. Post-deploy live 390px run: student, teacher, and admin lesson proof must either pass with real authenticated evidence or report a precise owner blocker. A missing response must not be hidden by a weakened assertion.
4. Post-deploy live Mushaf proof must run independently after the class proof; it must not be skipped because an unrelated class assertion failed.
5. Inspect uploaded artifacts and confirm no runtime errors and the teacher Bottom Sheet geometry.

## Acceptance
- Student, teacher, and admin are authenticated with their owner-managed production accounts.
- All three roles resolve the same real non-demo session ID.
- Admin attendance, learning-record, and recitation-assessment responses are captured after listener registration and checked for successful HTTP status.
- If the live account has no real session or required records, report `BLOCKED-OWNER` with the exact missing assignment; do not fabricate proof.
- No CI check is skipped to manufacture green status.
- No owner-managed secret is created or changed.
- #305 remains paused and untouched; #200 remains deferred and untouched.

## Execution order
1. Commit this plan first.
2. Inspect the exact current test implementation and make one minimal test-harness change.
3. Run the full local/static checks available in CI.
4. Open one PR from this branch, wait for all exact-head checks, merge only when green.
5. Verify automatic Pages deployment and post-deploy production proofs before starting another branch.


## Implementation update
- Added a page-level response observer before role login. It records authenticated GET responses for `sessions`, `attendance`, `learning_records`, and `recitation_assessments`, keyed by the JWT subject.
- Admin lesson proof now reuses the exact workspace-bootstrap responses for the authenticated admin identity instead of registering new waiters after a `pushState` route change.
- Student/teacher route flow, expected table set, HTTP success checks, lesson identity checks, and owner-blocker behavior remain unchanged.
- Added a regression contract to `g1-closeout-evidence-contract.test.mjs` to require response capture before login and identity-scoped bootstrap lookup.
- The first PR check showed `live-production-qa` was skipped because the branch was absent from the workflow's explicit PR allowlist; the workflow allowlist is now included in this batch so that gate must actually run.
- No application runtime code, Supabase schema, policies, hosted data, or owner-managed secrets were changed.
- Pending: exact-head CI and a new post-deploy live 390px run; the fix is not considered proven until those results are available.


## Follow-up after exact-head CI 2dac0222
- The exact-head live QA run exposed a second, distinct harness assumption: the admin bootstrap emitted authenticated 200 responses for `sessions`, `attendance`, and `learning_records`, but did not issue a `recitation_assessments` GET during the admin dashboard bootstrap.
- The failure was not a missing assessment record or an HTTP/RLS rejection; the request was never made in that bootstrap. The dedicated `live-lesson-assessment-e2e.mjs` later passed with authenticated admin/student/teacher sessions and server readback for the applied assessment.
- Corrective plan: keep the 390px role journey strict for authenticated session + attendance + learning-record bootstrap evidence, and let the dedicated lesson/assessment E2E own the recitation-assessment assertion after it opens the lesson context. Do not require an endpoint to have been called by an unrelated dashboard bootstrap.
- Acceptance remains strict overall: the dedicated lesson/assessment step must pass, and all outcomes are still aggregated as required release gates. No app runtime, schema, permissions, secrets, or hosted data changes.

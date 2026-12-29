# Plan — post-#469 production readback and WIRD-14 retry continuity

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `363290d636cf5b612c0f7c2df7680b8bcf79f3b2`
Branch: `fix/wird-14-retry-last-known-learning-2026-12-29`

## Goals

1. Verify the production deployment after PR #469 against the exact merge SHA `363290d636cf5b612c0f7c2df7680b8bcf79f3b2`, using the existing read-only live-production QA workflow:
   - `/version.json` SHA and live bundle HTTP 200.
   - Home and `/login` at 390 and 1440 CSS pixels, Arabic RTL, no horizontal overflow.
   - Approved Home hero and the three admin-managed dynamic packages (8/12/16 sessions at 40/55/70 USD; 12-session package featured).
   - Three login quick-access role buttons are observed only; never click or authenticate.
   - No raw backend errors, strict console/runtime errors, production writes/deletes, or Supabase mutations.
   - Production evidence must be from `https://wirdacademy.pages.dev`, not the candidate preview. If the deployed SHA does not match the base SHA, record the exact mismatch and do not claim release proof.
2. Progress the oldest owner-independent partial, **WIRD-14 — learning states**, with a concrete source-truth correction: a retry that rejects a source already loaded successfully must not erase or hide the last known successful student insight data. Retain only sources that were previously fulfilled, visibly classify the result as partial/stale, and keep never-loaded sources unavailable. Initial all-source failure remains unavailable. Do not claim WIRD-14 PROVEN: a naturally occurring backend error has not yet been observed.
3. Keep the evidence map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED unless complete new evidence justifies a change. #06/#07/#11, LIVE_DEMO, #438, #439 and #200 are excluded. Nusuk remains `not_signed_off`.

## Preflight findings

- PR #469 is merged; GitHub reports merge commit `363290d636cf5b612c0f7c2df7680b8bcf79f3b2`.
- The only open PR is owner-deferred #200; it remains untouched.
- Direct HTTP access to the production host from this execution environment currently fails DNS resolution. The existing `live-production-qa` workflow is the trusted route to inspect the real production origin and archive exact version/bundle/screenshots; no live result is claimed before that workflow artifact is inspected.
- Current WIRD-14 code tracks independent plan, assessment, error and plan-day availability. However, when a retry rejects a source that had previously loaded, the parent currently marks that source unavailable (and clears plans), and an all-critical-source rejection switches the panel to its full unavailable view. This hides previously successful data, contrary to the existing retry-continuity contract.
- The existing localized partial state, mascot, retry control, insight sections, Nusuk-ready UI components and Bottom Sheet conventions are already present. Reuse them; no redesign or new forms are required.
- WIRD-14 remains PARTIAL because natural backend-error evidence is still absent. This batch will not inject errors, rewrite responses, use fixtures as natural proof, authenticate production, or create records.

## Planned files

1. This plan — first branch commit, before any implementation change.
2. `apps/web/src/lib/learning-load-state.mjs` — add a pure retry snapshot resolver that unions current successful source reads with previously successful source availability only when the same student identity has already loaded; map a total retry failure with prior successful data to a clearly partial/stale state, while preserving initial all-failed as unavailable.
3. `apps/web/src/lib/learning-load-state.d.mts` — expose the retry snapshot resolver's exact TypeScript contract.
4. `apps/web/src/LearningLoopPanel.tsx` — use the resolver; preserve prior plans and source data on failed retry; never carry availability across a student/account identity change.
5. `apps/web/scripts/student-learning-insights-load-state.test.mjs` — cover initial failure, total retry failure after prior success, individual source retry failure, first-load partial results, and eventual recovery.
6. `.github/workflows/live-production-role-mushaf.yml` — add this exact branch to the merged-PR UI/UX-only post-deploy classifier so any later owner-approved merge remains read-only and uses the proper public production proof path. Do not enable authenticated reads, LIVE_DEMO, lifecycle selectors, or production writes.
7. `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs` — assert exact merged-branch classification, exact merge-SHA resolution, and that this branch does not activate WIRD-14/28 natural authenticated audit or WIRD-17/18 readiness.
8. `docs/evidence/post469-production-and-wird14-retry-continuity-2026-12-29.md` — add after inspecting exact workflow artifacts and tests; distinguish observed, tested, and source-read claims and preserve the WIRD-14 PARTIAL boundary.

## Explicit exclusions

- No production writes/deletes, Supabase mutations, authentication, session/class/assessment creation or reuse, demo credentials, LIVE_DEMO, response interception, fault injection, or synthetic records.
- No changes to schema, RLS, migrations, secrets, pricing, admin financial settings, public landing, or public Home design.
- No Nusuk redesign or sign-off; reuse existing approved patterns only.
- No changes to Bottom Sheet geometry, fixed bottom navigation, mascot placement, or dormant-feature messaging.
- #06, #07, #11, #200, #438, #439 remain untouched.

## Validation and acceptance

- Plan is the first branch commit.
- Run focused Node tests for learning load-state, student insights, and workflow classification; inspect the complete diff and `git diff --check`.
- Run `npm run check` and let both independent TypeScript build workflows finish.
- On the exact final PR head, require validate, Build (push), Build (pull_request), live-production-qa, GitGuardian, and applicable preview eligibility to be terminal SUCCESS. SKIPPED is never PASS.
- Inspect the production artifact's `summary.json` and screenshots. Require expected/deployed SHA equality to `363290d636cf5b612c0f7c2df7680b8bcf79f3b2`, exact bundle HTTP 200, Home/Login at 390/1440, expected hero and dynamic plans, quick-access visibility-only, no raw errors, strict empty console/runtime arrays, authentication=none, zero writes/deletes, and no Supabase mutations.
- Inspect candidate preview artifacts separately; never substitute preview for production evidence.
- Post one exact-head package containing full SHA, changed files, all terminal check results, production artifact links, test results, and explicit evidence boundaries.
- Keep the PR Draft/Open and stop for Boss judgment. Do not mark Ready, merge, or delete the branch.

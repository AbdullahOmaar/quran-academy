# Plan — post-#412 29-item evidence reconciliation

Date: 2026-12-27
Base: `1a29ede4423299f9e01fb5c468f9312341e6668f`
Branch: `docs/wird-29-post412-evidence-reconcile-2026-12-27`

## Inspection findings

- PR #412 is merged; exact PR head `e32d8f989b593eed05a8f2db0702308bc69b9220`; merge/main SHA `1a29ede4423299f9e01fb5c468f9312341e6668f`.
- Required PR checks on that exact head were all SUCCESS: validate, GitGuardian Security Checks, both build runs, and live-production-qa. The post-deploy live QA run `52037973693` subsequently completed SUCCESS on the merge SHA.
- Post-deploy `live-production-readiness/summary.json` reports expectedSha=deployedSha=`1a29ede4423299f9e01fb5c468f9312341e6668f`, version/index/bundle HTTP 200, bundle `/assets/index-C3EThIAR.js`, and no runtime errors.
- Post-deploy WIRD-17/18 artifact `17947103288` records authenticated student and teacher home/calendar/classes readiness at 390×844 and 1440×1000. No assigned upcoming sessions or meeting links were present; no raw backend leak or overflow; productionWrites=0 and productionDeletes=0.
- Post-deploy role/Mushaf outcome artifact `17947427249` reports roles_390/roles_1440, role-screen matrix, learning routes, Bottom Sheets, and bottom-nav end-scroll as success. The owner-controlled real-class lifecycle and Mushaf sync remain owner-blocked/not-run; postponement persistence remains blocked by missing owner session and explicit write authorization.
- PR #412 natural WIRD-14/28 artifact `17946860764` is a natural, authenticated production observation pinned to the pre-merge live SHA `751790d4220beb3cebf69c5573f228fcedb5db7f`, bundle `/assets/index-C3EThIAR.js`. Across student/teacher/admin at 390 and 1440, natural loading and empty states were observed; natural backend error was not observed. Runtime errors, raw backend leaks, blocked mutations, production writes, and production deletes were all zero/empty.
- #411 was closed unmerged and its branch no longer exists. Its workflow routing and teacher-waiting contract assertions are carried forward in main under the canonical #412 route, and its original plan is preserved at `docs/plans/2026-12-27-wird-17-18-post409-readonly-plan.md`. No tag is needed because the content is present in the merged tree and the source branch is absent.
- The canonical 29-item ledger is stale at PR #399. The controlling item dispositions remain 20 proven / 7 partial / 2 blocked. #06/#07/#11 are owner-gated; #14/#17/#18/#28 remain partial; #16/#25 remain blocked. Nusuk remains `not_signed_off`.

## Goal

One combined evidence-only reconciliation batch: preserve a durable post-#412 readback and update the canonical 29-item ledger using the exact PR and post-deploy evidence, without redoing #406–#412 or promoting any item without its own acceptance evidence.

## Planned changes

1. Add this plan as the first branch commit.
2. Add `docs/evidence/post-412-readback-2026-12-27.md` with exact merge/deploy SHA, run IDs, artifact IDs/digests, live routes/viewports, verified outcomes, explicit SKIPPED/owner-blocked outcomes, and evidence classification.
3. Append a dated post-#412 reconciliation to `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md`; retain the historical ledger verbatim and keep the total at 20/7/2.
4. Route this exact docs/evidence branch through the existing read-only WIRD-17/18 PR and post-deploy QA path: add it consistently to the live workflow allowlist, write-opt-out guard, UI/UX-only classifier, WIRD-17/18 mode selector, and merged-PR resolver.
5. Extend `apps/web/scripts/wird-17-teacher-waiting-dark-contract.test.mjs` to assert the exact branch is read-only and routed through PR-preview/post-deploy schedule readiness. Do not weaken existing assertions.

## Validation and acceptance

- Focused contract tests plus validate, GitGuardian, both builds, and live-production-qa must all be SUCCESS on the same exact final PR head; SKIPPED is not PASS.
- Post-deploy live QA must pin the exact merge SHA and retain Home/Login, role, schedule-readiness, Bottom Sheet, and 390/1440 evidence.
- Preserve exact CI artifact references, SHA-256 digests, and the key machine-readable outcomes in the repository readback. Do not claim that CI artifacts are permanent Git history.
- Keep #14/#28 PARTIAL unless natural backend errors are observed; keep #17/#18 PARTIAL without owner-assigned real sessions; keep #16/#25 BLOCKED. Do not alter #06/#07/#11 owner blockers or Nusuk `not_signed_off`.
- No production writes/deletes, session creation/reuse, attendance/assessment/homework, postponement submission/decision, account mutation, schema/RLS/secrets, pricing, cleanup, landing changes, or changes to mascot behavior. #200 remains untouched.

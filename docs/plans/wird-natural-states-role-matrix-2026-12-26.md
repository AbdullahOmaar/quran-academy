# Plan — WIRD-14/28 natural states + role-state closeout

Date: 2026-12-26
Base/main: `f77a0882f33f5198cc99162e79d518bad5965603`
Branch: `qa/wird-natural-states-role-matrix-2026-12-26`
Scope: read-only evidence and narrow QA routing only. No production writes, deletes, sessions, account changes, pricing changes, schema/RLS/secrets, or landing-page changes.

## Goal
Run the already-implemented WIRD-14/WIRD-28 natural-state audit against the exact post-#391 production release, and combine it with the existing authenticated role, theme, viewport, Bottom Sheet, admin-managed package, dormant-feature safety, and teacher-waiting read-only evidence. Reconcile only rows directly proven by the artifacts.

## Inspection before implementation
- #391 is merged as `f77a0882f33f5198cc99162e79d518bad5965603`; main has no other active PR except deferred #200.
- Post-#391 production bundle is recorded as `index-CMAM8f74.js`; the deploy and filled-demo jobs succeeded.
- Post-deploy role QA run `51908994037` succeeded, but its natural WIRD-14/28 state capture and class/Mushaf lifecycle steps were SKIPPED because #391 did not request those specialized proofs.
- Existing `wird-14-28-natural-live-state-audit.mjs` is designed for real network throttling only, exact SHA/bundle pinning, authenticated student/teacher/admin at 390/1440, read-only allowlisted RPCs, and records natural loading/empty/error without response rewriting or fault injection.
- #388 corrected the seven learning-loop empty branches to use `WirdEmpty`, and the error path to use the approved error mascot, accessible alert, and retry. A natural backend error must not be manufactured.
- Existing post-merge checks already proved role matrices, Bottom Sheets, public/admin package cards, 390px/1440px and Nusuk comparison; this batch will rerun/retain those relevant checks and add the missing natural-state proof rather than weaken assertions.
- #06 and #07 require owner-provided raw Nusuk in-app source/tokens; #11 requires a non-production writable environment. #16 requires an existing owner-authorized Mushaf session and two independent accounts; #18 requires an existing authorized postponement record. These are explicit owner blockers and will not be simulated.

## Single implementation plan
1. Add this plan first; no application edits.
2. Inspect the existing workflow and contract test. Add only this branch to the existing read-only UI/UX allowlist, natural WIRD-14/28 classifier, production-write opt-out, and exact-merge post-deploy classifier. Do not change live assertions or permissions.
3. Require natural-state audit on PR and post-deploy; add/adjust a contract test that proves the branch is routed, natural audit is required, and production-write mode remains disabled.
4. Add teacher-waiting read-only capture only if the existing quick-access workflow can prove a non-persistent demo-only state; otherwise preserve explicit BLOCKED-OWNER and do not create a class/session.
5. Re-run authenticated role/theme/viewport matrix, Bottom Sheets, end-scroll, admin-managed package cards, dormant-feature safe-state assertions, and official Nusuk comparison at 390/1440.
6. Inspect all artifact JSON and screenshots. Natural error=not_observed remains PARTIAL; SKIPPED is not PASS. No map promotion without evidence.
7. Require validate, build×2, GitGuardian, and live-production-qa SUCCESS on one immutable final PR head. Merge only that exact head.
8. Verify automatic Cloudflare deploy, exact main SHA and bundle parity, home/login HTTP 200, authenticated role matrix, Bottom Sheets, admin-managed package display, dormant-feature copy, and natural-state post-deploy audit. Delete the source branch only after verified merge/deploy/live QA.

## Files expected
- Add this plan.
- Update `.github/workflows/live-production-role-mushaf.yml` for this exact branch only.
- Update `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs` to enforce the new branch routing and fail-closed read-only mode.
- Add a post-merge evidence readback under `docs/evidence/`.
- No application runtime files unless live evidence identifies a specific product defect; if so, stop and record a separately scoped root-cause plan before touching runtime.

## Acceptance and safety
- 390×844 and 1440×1000; student/teacher/admin; Arabic/English and light/dark where supported.
- Bottom Sheets remain below/above the correct viewport edges: rise from bottom, navigation stays visible and pressable, internal content scrolls; crowded forms remain pages.
- Package prices remain sourced dynamically from admin-managed catalogue; no hardcoded replacement or save.
- Dormant/unavailable features show designed localized “قريبًا”/disabled states, never raw backend errors.
- No writes/deletes, no synthetic backend errors, no response fulfillment/interception, no class/session/postponement creation, no production data cleanup.
- #06/#07/#11/#16/#18 remain explicitly owner-blocked where required; #200 untouched; Nusuk remains `not_signed_off`.
- Current map starts at 20 PROVEN / 7 PARTIAL / 2 BLOCKED and changes only with direct artifact evidence.

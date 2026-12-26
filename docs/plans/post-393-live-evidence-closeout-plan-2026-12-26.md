# Plan — post-#393 live evidence closeout

Date: 2026-12-26
Base main SHA: `934ccd9fa45c667e0379e4bbfc7450d941200272`
Branch: `docs/post393-live-evidence-closeout-2026-12-26`

## Preflight and evidence boundary

- PR #393 is merged as `934ccd9fa45c667e0379e4bbfc7450d941200272`; its five required exact-head checks passed.
- Cloudflare Pages deployment `183fff23-5607-4e61-9552-85deaacba9cf` completed all five stages successfully on that exact source SHA.
- Post-merge build run `51920609993` completed SUCCESS (46/46 steps); live-filled-demo run `51920656724` completed SUCCESS (27/27 steps); post-deploy live-production QA run `51921080123` completed SUCCESS.
- Post-deploy live QA pinned bundle `/assets/index-CMAM8f74.js`, HTTP 200, and exact expected/deployed SHA.
- Authenticated role matrix: 94 records across student/teacher/admin at 390 and 1440, zero runtime errors.
- Bottom Sheet matrix: 18 authenticated evidence records at 390 and 1440; mobile forms ended at y=778 with persistent navigation starting at y=780, and scroll surfaces used `overflow-y:auto`.
- Natural WIRD-14/WIRD-28 audit: six authenticated role/viewport captures; loading and empty observed, natural backend error not observed; zero production writes/deletes, blocked mutations, runtime errors, and raw backend leaks.
- Current row-level map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED; Nusuk remains `not_signed_off`.
- PR #200 remains deferred and untouched. Only PR #200 is open before this branch is created.

## Goal

Record the completed post-#393 deployment and live read-only evidence in the canonical evidence ledger without promoting any map item. Ensure this evidence-only branch is explicitly classified UI/UX-only in both pre-merge and post-merge live QA so no production-write path can run.

## Planned files

1. Add `docs/evidence/post-393-readback-2026-12-26.md` with exact merge/deploy SHA, bundle, run IDs, 390/1440 role results, Bottom Sheet measurements, dynamic plan preview/no-save evidence, natural state outcomes, owner blockers, skipped lifecycle proofs, and no-write audit.
2. Append a dated post-#393 addendum to `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md`, retaining 20/7/2 and `parityStatus=not_signed_off`.
3. Update `.github/workflows/live-production-role-mushaf.yml` to recognize this exact branch as UI/UX-only, exclude it from production-write opt-in, and retain read-only WIRD-14/28, WIRD-22, and quick-access post-deploy capture routing.
4. Extend `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs` to assert exact branch trigger, fail-closed write classification, and exact post-merge read-only routing.

## Fixed constraints

- No application runtime changes, landing-page changes, mascot mounts on public routes, schema/RLS/migration changes, secret/account changes, or production data writes/deletes.
- No class, attendance, assessment, homework, postponement, Mushaf-position, notification, price, or avatar writes in production.
- Dynamic prices remain admin-managed; no prices or activation states are changed.
- Nusuk remains the UI/UX reference; no new visual design or parity sign-off is claimed.
- #06 raw in-app Nusuk 390 screenshot and #11 non-production writable test environment remain explicit owner blockers.
- #16 two-account Mushaf sync, #17 real assigned teacher session, #18 designated postponement session, #14/#28 natural backend error, and #25 admin-send authorization remain blocked/not observed as recorded.
- PR #200 is strictly untouched.

## Validation and release acceptance

- Run focused workflow contract tests, full `npm run check`, and `npm run build` through exact-head CI.
- Require validate, build x2, GitGuardian, and live-production-qa SUCCESS on the same final PR head; SKIPPED is not success.
- Inspect live QA artifacts and require zero production writes/deletes.
- Merge only the final all-green exact head; verify merged state/merge SHA before branch deletion.
- Verify automatic Cloudflare deployment on the merge SHA and run post-deploy read-only QA; keep map and owner blockers unchanged.

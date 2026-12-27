# Plan — repair post-#418 natural audit merge selector

Date: 2026-12-27
Base: `940e7db43e886ced9fa393bbdb249ae7961342e5` (merged #419)
Branch: `fix/wird-post418-postdeploy-natural-audit-selector-2026-12-27`

## Observed production failure

- PR #419 passed all five required checks on exact head `4c2aa8924dc64764b7c7f29658ac8f9551353576` and merged as `940e7db43e886ced9fa393bbdb249ae7961342e5`.
- Cloudflare production deployment `3528b110-3052-44c3-a592-7e5a00d78a7a` deployed that exact SHA successfully.
- Post-deploy `live-production-qa` failed in its owner-approved UI/UX-only selector, before any browser/production QA steps. The logs show the merged PR branch was not assigned `wird14_28_natural=true` in the post-deploy classifier.
- Root cause: a new branch-specific natural-audit assignment was placed in the multi-branch `case` body whose pattern did not include this branch. The later required gate correctly failed closed.

## Goal and scope

Move the exact #419 branch natural-audit flag into a standalone post-merge selector adjacent to the existing post-#414 selector, so it runs independently of the older grouped case. Keep the audit read-only and exact-SHA pinned. Do not enable unrelated WIRD-22/WIRD-28 workflows for this branch.

## Files

1. `.github/workflows/live-production-role-mushaf.yml`: standalone exact-branch assignment of `wird14_28_natural=true` inside the resolved merged-PR block; remove the unreachable/conditional assignment from the older grouped case.
2. `apps/web/scripts/wird-14-28-natural-live-state-audit-contract.test.mjs`: assert exact post-merge selector exists as a standalone conditional after the grouped case and before the fail-closed gate.
3. `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs`: add regression assertion that the #419 selector is not dependent on the older case pattern and does not enable unrelated WIRD-22/WIRD-28 postdeploy flags.

## Safety

- No product runtime changes, data writes/deletes, account/session mutations, classes, attendance, assessment, homework, pricing, schema/RLS, permissions, secrets, landing page, mascot, or #200.
- Reuse the existing natural-state audit script; no duplicated evidence layer.
- Preserve Nusuk reference, Bottom Sheet rules, admin-dynamic pricing, and no raw dormant-feature errors.

## Validation and acceptance

- Focused selector contract and workflow tests, validate, both builds, and live-production-qa.
- All five required checks SUCCESS on the exact final PR SHA.
- After merge and deployment, post-deploy live-production-qa must run the existing natural audit against the exact deployed merge SHA and pass. If the natural backend error is not observed, keep WIRD-14/WIRD-28 PARTIAL.
- Verify Cloudflare deployment metadata and live version/home/login at 390/1440 before closing the batch.

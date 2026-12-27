# Plan — post-#418 natural WIRD-14/WIRD-28 live audit

Date: 2026-12-27
Base: `main` at `30c7e789948d2f22f66af4a0b1fd4dad7e44a879`
Branch: `qa/wird-14-28-natural-post418-live-audit-2026-12-27`

## Live inspection before changes

- Post-#418 Cloudflare Pages production deployment completed successfully at exact SHA `30c7e789948d2f22f66af4a0b1fd4dad7e44a879`; live `version.json` and bundle `/assets/index-r0lFcPNO.js` matched, bundle HTTP 200.
- Post-deploy live readiness passed home/login at 390 and 1440, exact 40/55/70 USD admin-managed plans, three local-fixture quick-access roles at 390 with zero Supabase requests, and no runtime errors.
- Post-deploy authenticated student/teacher/admin route audit passed at 390/1440; Bottom Sheet matrix passed 18 cases; no production writes/deletes. The real student/teacher upcoming-class journey remains owner-blocked because no real upcoming class is assigned.
- Canonical 29-item disposition remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED; partial #06/#07/#11/#14/#17/#18/#28, blocked #16/#25. Nusuk remains `not_signed_off`.
- #14/#28 cannot be promoted from synthetic failures or response interception. #17/#18 require owner-managed session inputs; #06/#07/#11 and #16/#25 are outside this batch.

## Goal

Reuse the existing authenticated, read-only natural-state audit against the exact live release before merge and the exact merge SHA after deployment. This is a real observation of the running app, not a new screenshot/evidence archive layer and not a product-feature change.

## Planned changes

1. Add this plan as the first branch commit.
2. Register only this exact branch in the existing live workflow's PR trigger, production-write opt-out, PR natural-audit selector, and exact merged-PR post-deploy resolver/required-outcome gate.
3. Extend the existing natural-audit contract test to verify every exact branch route and ensure the audit remains mutation-blocked and uses no response interception.
4. Reuse `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs` unchanged. Do not add another audit script, screenshot set, or evidence directory.

## Safety and product constraints

- No production writes/deletes, class creation/reuse, attendance, assessment, homework, postponement, account changes, schema/RLS/permissions/secrets changes, or cleanup.
- No response interception, injected errors, synthetic fixtures, or retries that mask natural failures.
- No source/UI changes absent a demonstrated product defect; preserve public landing, internal-only moving mascot, dynamic admin prices, existing Bottom Sheet behavior, and #200 untouched.
- Keep #14/#28 PARTIAL unless the exact natural audit observes a genuine backend error; no automatic map promotion from loading/empty observations alone.
- Preserve 20/7/2 and Nusuk `not_signed_off`.

## Validation and acceptance

- Focused natural-audit contract test, repository validate, both builds, and live-production-qa.
- All five required checks must be SUCCESS on the exact final PR head; SKIPPED is not success.
- PR audit must pin the live SHA/bundle and capture six authenticated role/viewport records (student/teacher/admin × 390/1440), including natural loading/empty/error observations, raw backend leak scan, runtime errors, blocked mutation count, and zero production writes/deletes.
- If no genuine backend error occurs, keep #14/#28 PARTIAL and merge only if the read-only audit and all required checks pass.
- After merge: verify automatic Cloudflare production deployment, exact `version.json` SHA/bundle, home/login, and exact post-deploy natural audit on the merge SHA. Delete the branch only after verifying merge.

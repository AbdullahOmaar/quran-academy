# Plan — Post-#410 natural WIRD-14 / WIRD-28 live-state evidence

Date: 2026-12-27
Base: `751790d4220beb3cebf69c5573f228fcedb5db7f`
Branch: `qa/wird-14-28-natural-post410-live-audit-2026-12-27`

## Inspection findings

- #410 is merged as `751790d4220beb3cebf69c5573f228fcedb5db7f`; its PR-head checks were all SUCCESS. The automatic Cloudflare deploy workflow for the merge SHA completed SUCCESS.
- The existing WIRD-14/28 natural audit `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs` already authenticates only the three existing owner-managed roles, pins the exact deployed SHA and bundle, observes real app/backend states without response fulfillment or injection, captures 390×844 and 1440×1000, and blocks every non-allowlisted Supabase mutation.
- Existing WIRD-14 matrix artifacts on #410 are explicitly `local-preview-fixture-not-production-live`; they prove responsive fixture rendering only, not natural production backend states.
- Existing WIRD-28 evidence uses client-side read-only fault injection. It proves the production code's presentation under controlled responses, not that natural backend error states occurred.
- The existing workflow already contains the natural audit but must route this exact branch consistently through the PR classifier, write-opt-out guard, PR natural-audit selector, and exact-merge-SHA post-deploy resolver.
- The closed #411 branch was six commits ahead and one behind main, with three changed files. Its workflow routing and teacher-waiting contract assertions are distinct commits, not identical file-for-file with main. Their content has been ported into this branch; the original #411 plan remains preserved at `docs/plans/2026-12-27-wird-17-18-post409-readonly-plan.md`. The #411 branch is not to be deleted until its full unique diff is safely represented here and the owner-visible archive disposition is recorded.

## Goal

Run one consolidated, authenticated, read-only natural-state audit for WIRD-14 and WIRD-28 against the exact post-#410 production release and its PR-preview base, while retaining the WIRD-17/18 read-only schedule-audit routing inherited from the unique #411 branch work. No synthetic backend states or production writes.

## Planned changes

1. Preserve the unique #411 workflow/test/plan work on this branch, replacing the retired #411 branch identifier with this canonical branch identifier.
2. Update `.github/workflows/live-production-role-mushaf.yml` so this exact branch is:
   - eligible for the existing PR preview/live QA workflow;
   - explicitly excluded from production-write opt-in;
   - classified UI/UX-only;
   - routed to the natural WIRD-14/28 audit on PR and exact-SHA post-deploy;
   - routed to the WIRD-17/18 read-only schedule audit, without enabling lifecycle writes.
3. Extend `apps/web/scripts/wird-17-teacher-waiting-dark-contract.test.mjs` to assert both exact branch routing modes and the production-write exclusion.
4. Run the existing natural audit without response rewriting, fixtures, injected failures, session creation, account mutation, or cleanup. Keep unavailable natural states as `not_observed`.
5. Archive exact post-deploy evidence JSON/PNGs/SHA256 manifests and reconcile the 29-item map conservatively.

## Required validation

- Focused WIRD-17/18 and WIRD-14/28 contract tests.
- validate, GitGuardian, both builds, and live-production-qa all SUCCESS on the exact same final PR head. SKIPPED is not PASS.
- PR preview audit and post-deploy audit must pin the exact SHA/bundle; student/teacher/admin at 390 and 1440; no runtime errors, raw backend leaks, or non-allowlisted mutation; zero production writes/deletes.
- Capture Home/Login and the WIRD-17/18 student/teacher schedule states at 390/1440 as a separate post-#410 live proof. A preview screenshot or `SKIPPED` step does not satisfy this.
- If natural loading/empty/error is absent, record `not_observed`; do not promote WIRD-14 or WIRD-28 solely from fixtures or fault injection.
- Preserve 20 proven / 7 partial / 2 blocked unless exact item acceptance is met. Nusuk remains `not_signed_off`; #06/#07/#11 owner gates remain unchanged.

## Safety and non-goals

No production writes/deletes, no session creation/reuse, attendance, assessment, homework, postponement submission/decision, account mutation, schema/RLS/secrets, pricing, landing-page edits, or cleanup. Bottom Sheets, dynamic admin prices, “قريبًا” dormant states, internal-only mascot, and the Nusuk reference rules remain unchanged. #200 stays deferred and untouched.

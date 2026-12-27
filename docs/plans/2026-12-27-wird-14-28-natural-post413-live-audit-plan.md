# Plan — post-#413 natural WIRD-14/WIRD-28 live audit

Date: 2026-12-27
Base: `59f0749fa29ae736e78b11fde949cdeef5e38e24`
Branch: `qa/wird-14-28-natural-post413-live-audit-2026-12-27`

## Inspection findings

- PR #413 is merged. Its exact head is `c0d222f926ae1e5a5efd101444fb14c2ff2301a0`; merge/main SHA is `59f0749fa29ae736e78b11fde949cdeef5e38e24`.
- All five required PR check runs on the exact #413 head completed SUCCESS: validate, GitGuardian, two independent build runs, and live-production-qa. The merge deployment run 52040575672 completed SUCCESS.
- The #413 natural WIRD-14/28 audit was intentionally SKIPPED because #413 was a documentation-only reconciliation branch. That skip is not evidence and must not be counted as success.
- The canonical ledger remains 20 proven / 7 partial / 2 blocked. #14 and #28 remain partial because natural backend error states have not been observed. Owner-gated #06/#07/#11 are excluded from this batch.
- The existing read-only natural audit script `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs` verifies exact deployed SHA and bundle, authenticates existing owner-managed student/teacher/admin accounts, observes natural dashboard and learning-route loading/empty/error states at 390 and 1440, blocks all production mutations, records raw backend leaks/runtime errors, and hashes screenshots. It does not inject/intercept responses to fabricate states.
- The existing live workflow already supports the natural-audit mode but must explicitly route this new branch through the PR trigger, write opt-out, natural-mode selector, and post-deploy merged-PR resolver. The existing contract test must assert those exact routes and read-only guards.

## Goal

Run one combined, read-only natural-state evidence batch for WIRD-14 and WIRD-28 against the pinned live release and again after the resulting merge/deploy. Preserve the exact machine-readable evidence and keep both items PARTIAL unless a natural backend error is actually observed.

## Planned changes

1. Add this plan as the first branch commit.
2. Add branch `qa/wird-14-28-natural-post413-live-audit-2026-12-27` consistently to the existing live workflow trigger allowlist, production-write opt-out, PR natural-state mode selector, and post-deploy natural-state resolver. Do not change the audit script's assertions or make skipped steps pass.
3. Extend `wird-17-teacher-waiting-dark-contract.test.mjs` with assertions for the new branch's read-only PR and post-deploy routing.
4. Add a durable evidence readback only from actual completed PR/post-deploy artifacts, including exact SHA, bundle, artifact IDs/digests, six role/viewport records, screenshots, and explicit state dispositions.

## Validation and acceptance

- Focused contract tests and validate must pass locally/CI.
- Required PR checks: validate, GitGuardian, both builds, and live-production-qa must all be SUCCESS on the same exact final PR head. No SKIPPED result is PASS.
- PR natural audit must run against the pinned live SHA and bundle and produce six records (student/teacher/admin × 390/1440). If the natural backend error is not observed, record that honestly and keep #14/#28 PARTIAL.
- After merge, automatic Cloudflare deployment must complete; post-deploy natural audit must pin the exact merge SHA/bundle and produce its own artifact. Verify Home/Login and authenticated role/learning routes at 390/1440 from the live site.
- No response interception, synthetic error injection, production writes/deletes, session creation, price changes, account changes, schema/RLS/secrets changes, cleanup, landing-page changes, or edits to #200.

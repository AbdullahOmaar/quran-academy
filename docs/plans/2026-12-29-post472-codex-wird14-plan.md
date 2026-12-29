# Plan — post-#472 production evidence, Codex quota classification, and WIRD-14 boundary

Date: 2026-12-29
Repository: AbdullahOmaar/quran-academy
Base/main SHA: d3a0c5bb3635d2bcbe3bf987a798bec58beee545
Branch: docs/post472-codex-wird14-evidence-2026-12-29
PR: one Draft PR only; no Ready transition, no self-merge.

## Goals

1. Preserve exact post-#472 production evidence from GitHub Actions, including release identity, live bundle parity, Home/Login at 390px and 1440px, canonical Arabic hero, admin-managed package values and repeated fingerprints, public mascot absence, raw/runtime error checks, and zero production writes/deletes/mutations.
2. Create an independent repository evidence ledger for Codex PR review attempts on #470 and #471. Distinguish operational usage-limit failure from code findings and from a successful review. Record accountable owner, date, and the required-check consequence.
3. Reconcile the oldest remaining non-owner-excluded partial item, WIRD-14, against the latest exact post-#472 production evidence and the already merged #470 retry-continuity implementation. Promote only if the complete natural authenticated evidence criterion is met; otherwise document the precise unmet prerequisite and preserve PARTIAL.
4. Keep the evidence map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED unless independently sufficient evidence justifies a change. Keep Nusuk parity not_signed_off.

## Read-only inspection completed before this plan commit

- main points to exact merge SHA d3a0c5bb3635d2bcbe3bf987a798bec58beee545; PR #472 is merged squash.
- Only open PR is deferred #200; it is explicitly excluded and will remain untouched.
- Post-merge deployment run 52445093874 is SUCCESS on the exact merge SHA.
- Post-merge public readiness run 52445120941 is SUCCESS on the exact merge SHA. Its production artifact records expectedSha=deployedSha=d3a0c5bb3635d2bcbe3bf987a798bec58beee545, bundle /assets/index-DV3klCoR.js HTTP 200, Home/Login at 390 and 1440, approved Arabic hero, three admin-managed packages, no raw backend errors, no public mascot, no console/runtime errors in the captured public-readiness pages, authentication none, productionWrites=0, productionDeletes=0, and Supabase mutations=[].
- The separate price-freshness artifact records three identical full plan fingerprints at 375, 390 and 1440. The package rows are 8/40 USD, 12/55 USD (featured), and 16/70 USD. Its RPC-failure branch deliberately blocks requests in the browser test and seeds stale localStorage values; that is controlled test evidence for the unavailable state, not a naturally occurring backend failure and not WIRD-14 evidence.
- The public readiness summary reports strictConsoleErrors=false while consoleErrors=[] and runtimeErrors=[]. Preserve this distinction; do not describe the console check as strict.
- PR #470 comment 8172486477 reports the review could not be completed; follow-up comment 8172487013 explicitly reports Codex usage limits. PR #471 comment 8173030524 has the same incomplete-review summary; follow-up comment 8173031271 explicitly reports the usage limit. Neither discussion contains an actionable Codex inline finding on those heads. These events are not findings and are not a Codex approval.
- WIRD-14 is still the oldest partial after excluding #06/#07/#11. Current source uses Promise.allSettled for all six independent learning reads and collectLearningLoadFailures; tests already cover independent failures, mixed outcomes, all-source failure, missing/unexpected results, and safe generic retry copy. PR #470 additionally merged same-identity retry continuity with focused tests.
- The complete WIRD-14 acceptance still requires naturally observed backend-error evidence on an authorized authenticated learning route. No owner-approved authenticated identity/test target is available. Controlled request blocking, local fixtures, response interception, transport failures, or source-only tests do not satisfy that requirement. No LIVE_DEMO, sign-in, session creation, or injection is permitted in this batch.
- GitHub API reads for main branch protection and required status checks returned 403 Resource not accessible by integration. Repository rulesets endpoint returned an empty list. Therefore the current branch-protection required-check configuration cannot be verified or changed through this connection. Record the owner action and limitation rather than claiming Codex has already been removed from required checks.

## Planned files

1. docs/plans/2026-12-29-post472-codex-wird14-plan.md — this pre-work plan; first commit on the branch.
2. docs/evidence/codex-review-usage-limit-ledger-2026-12-29.md — independent incident ledger for #470/#471, including exact comment IDs, classifications, owner/date, and required-check consequence/action status.
3. docs/evidence/post-472-production-and-wird14-boundary-2026-12-29.md — exact post-merge production evidence plus WIRD-14 source/test/live evidence reconciliation and explicit non-promotion boundary.

No application code, migrations, workflow behavior, branch protection, pricing, secrets, or production data will be changed in this batch unless inspection uncovers a separately authorized, reproducible defect. No landing redesign, mascot change, or Bottom Sheet redesign.

## Validation and acceptance

- Verify all evidence URLs, run IDs, job/artifact IDs, exact SHA and check conclusions from GitHub.
- Run focused document/contract checks where available, full npm run check and the configured build/validate workflows on the PR head.
- Require build x2, validate, live-production-qa, preview-eligibility and GitGuardian to be terminal SUCCESS on one identical exact head. SKIPPED, absent, in-progress, and quota-exhausted Codex review are not PASS.
- Ensure PR remains Draft/open and no branch/PR other than this single batch is created.
- Publish exact-head SHA, diff/files, all check results, production evidence, Codex classification and WIRD-14 evidence boundary in one PR comment. Stop for Boss judgment.
- No production writes/deletes, no auth/session creation, no LIVE_DEMO, no injected backend failures, no owner-only changes, no #200 activity.

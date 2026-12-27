# Plan — repair #415 live evidence evaluator syntax

Date: 2026-12-27
PR: #415
Branch: `qa/wird-14-17-18-28-post414-readonly-audit-2026-12-27`
Inspected head: `6f1b4117af642271d90c2aeda50e19eaedfb75b5`

## Inspection and root cause

- On the inspected head, validate, GitGuardian, and both independent builds are SUCCESS.
- The live-production-qa job completed FAILURE in the final `Evaluate independent live evidence outcomes` step.
- The job log shows a Node.js SyntaxError: `Unexpected token ';'` in the inline evaluator, at the closing parenthesis of `scheduleReadinessValid`.
- The `every(role => every(width => some(...)))` predicate is missing one closing parenthesis. This is a syntax defect, not an evidence failure.
- The same run successfully produced the required read-only evidence: natural WIRD-14/28, PR-preview WIRD-17/18 readiness, authenticated roles at 390/1440, learning routes, official Nusuk comparison, Bottom Sheets, bottom-nav clearance, and public plans.
- The branch was classified UI/UX-only. Production class/session writes and other mutation paths were skipped by the explicit guard; no production write is authorized.

## Planned changes

1. Add this root-cause plan before code changes.
2. Correct only the unmatched parenthesis in the WIRD-17/18 schedule evidence predicate in `.github/workflows/live-production-role-mushaf.yml`. Preserve every assertion and fail-closed condition.
3. Extend the existing WIRD-17/18 contract test to extract the inline evaluator heredoc and run Node's syntax checker, so future syntax regressions fail focused validation.
4. Run focused tests and validate, then push only to this existing PR branch. Re-run and monitor all five required checks on the new exact head.

## Acceptance

- validate, GitGuardian, both builds, and live-production-qa are all SUCCESS on one exact final head; SKIPPED never counts as success.
- The evaluator produces its outcome artifact and passes its read-only evidence gates.
- No production writes/deletes, owner-controlled financial changes, account/session creation, landing-page edits, Nusuk sign-off claims, or #200 changes.

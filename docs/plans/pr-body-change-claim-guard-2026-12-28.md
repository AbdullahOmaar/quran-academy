# PR body change-claim guard — implementation plan

Date: 2026-12-28
Base/main SHA: fa05e9c475fbb976159684a4df655f5ae13114a2
Branch: fix/pr-body-change-claim-guard-2026-12-28

## Inspection findings

- PR #456 merged as fa05e9c475fbb976159684a4df655f5ae13114a2. Its body said explanatory comments only, while the merged diff changed workflow behavior by bootstrapping trusted PR event identity/body into the workflow-only classifier context. The discrepancy is confirmed by the PR body and merge diff.
- The existing workflow-only classifier is deliberately fail-closed and only accepts the exact allowed path prefixes. This batch must stay within .github/workflows/, apps/web/scripts/, and docs/; no classifier allowlist expansion or package manifest edit.
- The repository already runs live-production-role-mushaf-workflow.test.mjs from npm run check; the new contract test will be imported there rather than widening the existing check command or changing package.json.
- #446's exact-head CI and merge records are retrievable. Its live QA run was executed before merge against the then-deployed baseline SHA 5f534fea6c49d01716521bce03418b2d692140a9, not its later merge SHA. The evidence file will preserve this distinction and make no retrospective verdict.

## Goal

Require every main-targeting PR (except deferred #200) to declare whether its diff is executable or comments/docs-only, then compare that claim with GitHub's exact changed-file patches. A mismatch or incomplete evidence must fail closed.

## Files

1. .github/workflows/pr-body-change-claim.yml
   - Uses pull_request_target with read-only contents: read and pull-requests: read.
   - Checks out only the exact trusted base SHA, never the PR head.
   - Fetches paginated changed-file patches with the read-only GitHub token.
   - Skips #200 without changing or querying its PR state.
2. apps/web/scripts/pr-body-change-claim.mjs
   - Parses exactly one explicit change-class marker.
   - Classifies docs as documentation and only permits comment-only classification for changed workflow/script patches whose added/deleted lines are all comments or blank.
   - Treats app/config/unknown paths, missing patches, malformed paths and unrecognized syntax as executable or invalid; no optimistic inference.
3. apps/web/scripts/validate-pr-body-change-claim.mjs
   - Consumes only the trusted PR body and paginated GitHub file response; never executes PR content.
4. apps/web/scripts/pr-body-change-claim.test.mjs
   - Positive and negative tests for both classes, workflow and script executable changes, opposite-direction mismatch, missing/duplicate markers, absent files, unsafe paths and read-only workflow contract.
   - Imported into the existing workflow contract suite so npm run check executes it without modifying package.json.
5. apps/web/scripts/live-production-role-mushaf-workflow.test.mjs
   - Imports the new test module into the existing check entrypoint.
6. docs/evidence/wird-446-retrospective-exact-head-2026-12-28.md
   - Records PR/head, all five exact-head check runs, PASS comment, merge SHA and the separate pre-merge live baseline. It records evidence only; no owner verdict or roadmap promotion.

## Acceptance

- Positive: comments/docs-only claim passes only when changed content is docs or pure comment/blank lines in workflow/scripts.
- Positive: executable claim passes only when at least one executable change is present.
- Negative: either claim fails when the opposite change class is present.
- Missing marker, multiple markers, missing/invalid file evidence, or missing patch for a workflow/script must fail closed for comments/docs-only.
- No LIVE_DEMO_*, production auth, production writes/deletes, Supabase mutation, secret, schema/RLS, pricing or public landing changes.
- Preserve the 210000-byte initial JS gzip cap, #200, Nusuk not_signed_off, Bottom Sheet rules, admin-managed pricing and all owner blockers.
- Final Draft PR requires all five existing checks SUCCESS on one exact head plus this new guard check; publish exact-head evidence and stop for Boss review. No self-merge.

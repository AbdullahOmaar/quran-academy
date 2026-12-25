# WIRD Post-Deploy Proof Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ensure WIRD-22 and WIRD-28 read-only proof captures execute after the exact deployed main commit and use the bundle actually served by Cloudflare.

**Architecture:** The workflow will identify the merged pull request from the deployed merge commit message, then verify the PR's merged state, merge SHA, and head ref before enabling only the approved read-only captures. The live readiness artifact will be the single source of truth for the deployed bundle path; WIRD-28 will consume that exact path rather than a hardcoded asset.

**Tech Stack:** GitHub Actions YAML, Node.js ESM, Node built-in test runner, Cloudflare Pages, Playwright, existing read-only WIRD-22/WIRD-28 scripts.

**Spec:** PR #374 follow-up plan comment (2026-12-25); project rules in `gee-wird-rules.md`.

## Global Constraints

- One active branch and one PR; #200 remains deferred and untouched.
- No production writes, session creation, attendance/evaluation/homework writes, or cleanup.
- No migrations, schema changes, Vercel, Browser Use, or TinyFish.
- WIRD-22 and WIRD-28 post-deploy proofs are read-only.
- Nusuk remains `not_signed_off` until owner approval and required side-by-side evidence.
- The 29-item map stays 17 proven / 9 partial / 3 blocked until new artifacts satisfy an item's acceptance criteria.

## Review Focus

- A merge commit that does not match the expected PR number, branch, or SHA must not enable the proof flags.
- A workflow_run event without a merge commit message must stay fail-closed and must not enable production-write mode.
- A missing or mismatched readiness summary must prevent WIRD-28 capture rather than falling back to a stale bundle.
- Candidate-preview and post-deploy WIRD-28 steps must both consume the exact bundle output.
- The UI/UX-only path must continue to gate off class/session lifecycle writes and owner-only workflows.

---

### Task 1: Contract tests for post-deploy classification and bundle selection

**Files:**
- Create: `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs`
- Modify: `apps/web/package.json`

**Interfaces:**
- Test input: deployed merge commit message, deployed SHA, verified PR metadata, and live-readiness summary.
- Expected behavior: only the exact merged PR and exact deployed SHA enable WIRD-22/WIRD-28; the exact bundle path comes from the readiness summary.

- [ ] Write tests for matching and mismatching PR number, branch, merge SHA, and merged state.
- [ ] Write tests for missing/mismatched bundle summaries and valid `/assets/*.js` bundle paths.
- [ ] Add the contract test to the existing `check` command.
- [ ] Run the focused test and record the expected RED result against the current workflow contract.

### Task 2: Repair workflow merge classification and exact bundle propagation

**Files:**
- Modify: `.github/workflows/live-production-role-mushaf.yml`

**Interfaces:**
- Consume: `DEPLOYED_HEAD_SHA`, `git show -s --format=%B`, and the PR record returned by `gh api /repos/$GITHUB_REPOSITORY/pulls/$PR_NUMBER`.
- Produce: explicit `ui_ux_only`, `wird22_readonly`, and `wird28_postdeploy` outputs plus `live_bundle.outputs.bundle`.

- [ ] Parse the PR number from the deployed merge commit message.
- [ ] Fetch that PR and require `merged=true`, `merge_commit_sha == DEPLOYED_HEAD_SHA`, and the expected head ref before enabling WIRD-22/WIRD-28.
- [ ] Log only non-secret identifiers and final mode flags for diagnostics.
- [ ] Add the follow-up branch to the intended UI/UX-only and WIRD-22/WIRD-28 allowlists.
- [ ] After the exact-live readiness step, validate `artifacts/live-production-readiness/summary.json` and expose its `bundle` as a step output only when its `deployedSha` matches the expected SHA.
- [ ] Use the dynamic bundle output in both WIRD-28 candidate and post-deploy steps; remove the stale hardcoded bundle.
- [ ] Run the focused contract test and verify GREEN.

### Task 3: Evidence reconciliation

**Files:**
- Modify: `docs/evidence/wird-22-404-investigation-2026-12-25.md`

- [ ] Append the post-deploy WIRD-22 result only if it reports authenticated linked teacher, GET 200, local-only edit/remount baseline, and zero writes.
- [ ] Append WIRD-28 provenance only if all 36 captures use the exact deployed SHA/bundle and record zero writes/deletes.
- [ ] Promote #22 from PARTIAL only if its post-deploy proof meets the complete acceptance criteria; otherwise preserve 17/9/3.
- [ ] Keep #14/#17/#28 partial and Nusuk `not_signed_off` wherever their remaining proof gaps persist.

### Task 4: Full verification and integration

- [ ] Run `npm run check` and `npm run build`.
- [ ] Wait for validate, both builds, GitGuardian, and live-production-qa to finish on the same PR head; skipped required checks are not passed.
- [ ] Merge only the fully green exact head.
- [ ] Verify Cloudflare's exact SHA, home/login, and bundle HTTP 200.
- [ ] Wait for post-deploy WIRD-22/WIRD-28 artifacts and reconcile the 29-item map from those artifacts only.
- [ ] Confirm the branch is deleted after verified merge.


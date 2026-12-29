# Post-#479 live proof and Boss verdict-record gate

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Production/main SHA: `16056a63b7a6c368b5403cc9807e56cb8136d1e7`
Merged PR: [#479](https://github.com/AbdullahOmaar/quran-academy/pull/479)
Gate branch: `feat/boss-verdict-record-gate-2026-12-29`

## 1. Post-#479 merge and deployment

- Boss verdict: PASS on PR #479's exact reviewed head `9f53fdbc` (per owner-provided merge record).
- Squash merge: 2026-12-29 09:17:32 EET; resulting `main` SHA: `16056a63b7a6c368b5403cc9807e56cb8136d1e7`.
- Branch deleted after merge (per owner-provided merge record).
- Independent GitHub branch read confirmed `main` at the full SHA above.
- Cloudflare deploy run [52471491487](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52471491487): SUCCESS on the exact main SHA. Its job log shows Cloudflare accepted the build trigger; this alone is not treated as live proof.
- Post-deploy live read-only run [52471522546](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52471522546): SUCCESS on the exact main SHA; `live-filled-demo` job completed all steps.

## 2. Live production observations

Source: exact-main Actions job log and artifact [live-public-readiness-390-1440](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52471522546/artifacts/18124595626) (artifact ID `18124595626`).

- `version.json`: version `2.0.0`; `expectedSha` and `deployedSha` both equal `16056a63b7a6c368b5403cc9807e56cb8136d1e7`.
- Live bundle `/assets/index-D--jf9YD.js`: HTTP 200. Bundle-parity log reports exact path parity and matching local/live SHA-256 `c04a224aca5606fa0747a9c1d668984c71dc0e79aa6f61cc515305bd56f70528`.
- Home `/` and `/login` were directly captured at 390px and 1440px (four captures). Arabic/RTL root metadata and viewport/document/body widths matched each target width.
- Approved Home hero remained `رحلتك مع القرآن تبدأ بوِرد`; Home and Login public checks reported `rawBackendError=false`.
- Three active admin-managed plans were read at both widths: 8 sessions / 40 USD, 12 sessions / 55 USD, 16 sessions / 70 USD. No plan or price was edited.
- Three quick-access role buttons were visible at both widths; visibility only. No button was activated, no role route authenticated.
- Readiness proof reported `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`. Two POSTs were read-only `public_academy_plans` RPC reads.
- Public Home mascot count was zero. This batch did not change landing-page code or assets.
- The readiness JSON reported `consoleErrors=[]` and `runtimeErrors=[]`, but `strictConsoleErrors=false`. Therefore this is **not** a strict-console pass. The separate price-freshness fixture deliberately blocks simulated RPC requests (including `net::ERR_FAILED`) to test stale-cache rejection; these were test interceptions, not production writes.
- Additional artifact: [live-public-price-freshness-390-1440](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52471522546/artifacts/18122519246).

Classification: the main SHA and deploy result were read from GitHub Actions; the Home/Login/plan/version/bundle observations were live-observed by the successful production Playwright workflow. No claim is made about authenticated role paths.

## 3. Verdict record contract

A Boss decision must be a top-level PR conversation comment containing exactly one standalone line:

```text
<!-- WIRD-BOSS-VERDICT: v1 pr=PR_NUMBER sha=FULL_40_CHAR_HEAD_SHA decision=PASS -->
```

- Eligible author: GitHub login `AbdullahOmaar` and `author_association=OWNER`.
- The **latest owner-authored top-level PR comment** is authoritative, ordered by `updated_at`, then `created_at`, then comment ID. It must contain exactly one valid marker line. A later ordinary owner comment without a marker, malformed marker, wrong PR number, `CHANGES_REQUESTED`, or stale SHA fails closed. Older PASS comments cannot silently revive after a later owner comment/edit.
- The evaluator fetches the PR from GitHub at runtime and compares the full 40-character marker SHA to the fetched current head; it does not trust an event payload SHA or PR-body text.
- Every PR head gets a stable external check-run ID. A new push is evaluated against the new current SHA; an old green check remains attached to the old SHA and cannot satisfy the new head.

## 4. Automatic execution and retry

Workflow: `.github/workflows/boss-verdict-record.yml`

Triggers:
- `pull_request` opened/synchronize/reopened/ready-for-review: read-only bootstrap check on PR head.
- `pull_request_target` opened/synchronize/reopened/ready-for-review: trusted-base check-run and Draft guard (active once workflow is on default branch).
- PR conversation comment created or edited: trusted-base re-evaluation and check-run refresh (active once workflow is on default branch).
- Manual `workflow_dispatch` with `pr_number`.

Behavior:
- All events for one PR share a non-cancelling concurrency group.
- Privileged jobs check out trusted `main` only and never execute PR-controlled scripts. The PR-local bootstrap job uses PR-head code only with read-only permissions.
- It fetches current PR metadata and paginated issue comments, evaluates the latest owner comment, then creates or updates the `Boss verdict record` check run on the exact current SHA.
- Missing or mismatched PASS produces a failing check. If the PR is Ready, the workflow converts it back to Draft. A valid PASS only makes the check green; it never marks the PR Ready.
- After this workflow is merged to the default branch, posting/editing the Boss verdict triggers `issue_comment` automatically, so no new push is needed to wake the gate. A new push triggers `synchronize` and re-evaluates the new head. Bootstrap exception for PR #480 itself: GitHub does not trigger `issue_comment` workflows until the workflow exists on the default branch, so after the Boss comment on #480 the owner must use **Re-run jobs** on the failed `Boss verdict record (bootstrap)` run; that rerun reads the latest comments and current PR head.
- If a GitHub Actions run fails transiently, use the run's **Re-run jobs** action or dispatch `Boss verdict record` manually with the PR number. Re-evaluation is idempotent: it updates the same check run for that PR/SHA instead of creating an unbounded series of duplicates.

## 5. Test results

Local Node 22 test command:

```bash
node --test apps/web/scripts/boss-verdict-record.test.mjs
```

Result: **12 tests passed, 0 failed**. The three mandatory verdict cases (no record, stale/wrong SHA, exact current SHA) are included.

| Required case | Expected | Result |
|---|---|---|
| No verdict comment | Fail closed | PASS |
| Verdict names old/wrong head SHA | Fail closed | PASS |
| Exact PR + full current SHA + owner PASS | Accept | PASS |

Additional passing tests:
- A push to a new full SHA invalidates a previously matching PASS (`stale_head`).
- Later stale verdict supersedes earlier exact-head PASS.
- Non-owner marker is ignored.
- Wrong PR number and non-PASS decision fail.
- Later ordinary owner comment without marker invalidates an earlier PASS.
- Edited latest owner comment is ordered by `updated_at`.

Node syntax checks passed for evaluator, runner and test files. The first PR run (run 52473021584, head 73bfb7eb) exposed a bootstrap checkout defect: it checked out main, where the new test script did not yet exist. The job log was inspected and the workflow was redesigned into a read-only PR-head bootstrap job plus trusted-main privileged jobs (`pull_request_target` / `issue_comment`). On corrected head `9a4a6be7a6e6d765fd3799bef761caa6e4da755f`, run [52473497608](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52473497608) passed the then-current 11 unit/workflow-contract tests; its evaluator then failed with `missing_owner_verdict`, the intended fail-closed result before Boss posts a verdict. On current head `cf13a011d90f6d971a9feaad18c907e28ecc9e59`, run [52474866046](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52474866046) checked out that exact SHA and passed all 11 tests; the evaluator then failed with `missing_owner_verdict`. This is not a checkout defect. The earlier checkout defect is isolated to run 52473021584 on older head `73bfb7eb`, whose log showed it checked out `main` before the new test script existed. The workflow YAML parsed locally; GitHub Actions validation remains authoritative.

## 6. Pre-verdict gate state and bootstrap exception

- The CI check is deliberately fail-closed. Before a Boss PASS comment exists, `Boss verdict record (bootstrap)` must be red with `missing_owner_verdict`; it cannot truthfully be green at the same time as requiring a PASS to go green. The exact-head package before judgment necessarily reports all other checks green and this one expected gate failure, then requests Boss's written decision; it is impossible for the verdict gate itself to be green before the required PASS exists. Once the marker is posted, rerun the failed `Boss verdict record (bootstrap)` job on the same PR run: its `MODE=evaluate` path re-fetches current PR metadata/comments, exits 0 on an exact PASS, and remains read-only. For subsequent PRs after this workflow reaches default branch, `pull_request_target` publishes the authoritative check-run and `issue_comment` refreshes it automatically.
- The first corrected PR-head run on `9a4a6be7a6e6d765fd3799bef761caa6e4da755f` completed its 11-test step successfully and failed only at the verdict evaluation because no Boss record had yet been posted.

## 7. Independence and settings limits

- The current verdict author identity is the same `AbdullahOmaar` repository-owner account. This gate proves **binding of a written verdict to the exact current PR head**, not independent review or separation of duties.
- A dedicated QA account is still an explicit owner decision. This PR does not create an account, grant permissions, or claim independence.
- Preflight repository metadata marked `main` protected but reported `required_status_checks.enforcement_level=off` and empty required-check contexts. The detailed branch-protection endpoint returned 403 to the connected GitHub integration. This PR adds a failing check and Draft-return automation; it does **not** claim to have configured the GitHub branch-protection required-check setting. If strict server-side required-check enforcement is desired, the owner must add `Boss verdict record` to required status checks in GitHub settings.

## 8. Fixed boundaries

- WIRD-14 and WIRD-17 remain PARTIAL; evidence map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- Nusuk remains `not_signed_off`.
- #200, #06, #07, #11, #438 and #439 remain outside scope and untouched.
- No production authentication, writes, deletes, Supabase mutations, schema/RLS/migrations, secrets, package/price edits, or cleanup.
- No application, UI, landing-page, public mascot, or pricing code changed.
- No Ready transition, no assistant PASS, and no self-merge.

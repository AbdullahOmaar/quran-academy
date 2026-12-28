# PR body change-claim guard — post-#459 follow-up

## Startup failure investigation and verified resolution
Runs 52352194217, 52355442998, 52355683769, and 52356676902 all used `pull_request_target` and ended `startup_failure` before any job was created. The jobs endpoint returned `total_count: 0`; the logs endpoint returned 404 because no job log exists. The workflow was active on main and run 52356676902 was explicitly associated with PR #460 targeting main, so workflow registration/bootstrap alone did not explain the failures. GitHub exposed no runner/platform diagnostic for those no-job failures; no underlying internal service cause is claimed.

The workflow trigger was changed from `pull_request_target` to ordinary `pull_request`, retaining only `contents: read` and `pull-requests: read`. It checks out only the trusted base SHA, never checks out or executes PR code in the guard job, and has no write permissions or deployment secrets. This is not a permission expansion.

**Empirical confirmation:** on PR #460 head `c89f2368bdf09cb92d4729765f00da646365a177`, run `52356843733` (event `pull_request`) completed SUCCESS. Job `161938407409` created and completed; its log confirms the token had only Contents: read and PullRequests: read, checkout used base SHA `db36a9c7585026a1902e4cdb3bca77656a867ebf`, the guard tests in the trusted base passed, and the actual PR body/diff comparison printed `PR body change-claim guard: PASS claim=executable actual=executable reason=claim_matches_diff`. Thus the event-path change restores actual execution and the live guard can evaluate and reject mismatches. The added head-side regression tests are separately wired into TypeScript build validation and must pass there too.

**Latest exact-head confirmation before this evidence refresh:** PR #460 head `5d46203c18118c1ce3fac27ee42b08c800830791` ran `52358507956` on `pull_request` and completed SUCCESS; job `161944122312` completed all steps, including `Run guard and policy contract tests` and `Compare the declared change class with exact PR file patches`. The parallel `pull_request_target` run `52358504926` still ended `startup_failure` with zero jobs. This is expected to persist until the base-branch workflow definition changes; a PR cannot rewrite the already-triggered base-side event configuration before merge. The branch-side `pull_request` workflow is now the functioning replacement, with read-only permissions and trusted-base checkout. No internal GitHub runner cause is exposed by the no-job run, so the evidence deliberately does not attribute it to an unverified mechanism.

## Regression coverage added
- Validator process rejects a body with no change marker (exit 1).
- False `comments-docs-only` claim against executable workflow diff fails (exit 1).
- Truthful docs-only marker passes (exit 0).
- Duplicate markers, unsafe paths, missing files, and claim/diff mismatches remain fail-closed.
- Tests exercise the actual shell preview namespace case statement: the nine exact lower-case prefixes pass; lookalike prefixes, case variants, and incomplete roots fail.
- Production-write tests deny every preview prefix and uppercase/case variants even when exact allowlist, approval reference, and opt-in are supplied.
- All three contract suites are wired into TypeScript build validation and the guard workflow for future PRs.

## Evidence boundaries
No production write/delete and no `LIVE_DEMO_*`. No landing-page or #200 changes. Evidence map remains **20 proven / 7 partial / 2 blocked**; Nusuk remains `not_signed_off`. Owner-gated `SKIPPED` checks remain skipped, not passed. This change does not claim authenticated roles, Mushaf, Bottom Sheet, or Nusuk parity proof.

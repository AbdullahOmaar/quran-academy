# PR body change-claim guard — post-#459 follow-up

## Root-cause finding
The repeated #459 `startup_failure` runs (including 52352194217 and 52355442998) had no created jobs and no downloadable job logs. The workflow file `.github/workflows/pr-body-change-claim.yml` was introduced by PR #459 itself. GitHub Actions does not execute a newly introduced pull_request_target workflow for the PR that first adds it; the workflow becomes registered on the base/default branch only after that PR is merged. GitHub's workflow metadata now reports this workflow as active, with creation after the failed #459 runs. This is a bootstrap/registration ordering issue, not evidence of a token-permission failure or a failing validator.

The root-cause resolution is operational: #459 merged at `db36a9c7585026a1902e4cdb3bca77656a867ebf`, making the workflow part of `main`. This follow-up PR is the first subsequent PR that can exercise it from the trusted base branch. The guard remains read-only (`contents: read`, `pull-requests: read`), checks out only the base SHA, and now runs executable contract tests before inspecting the live PR body and file patches.

## Regression evidence added
- Missing change marker fails the validator process (exit 1).
- False `comments-docs-only` claim against executable workflow diff fails (exit 1).
- Truthful docs-only marker passes (exit 0).
- Existing duplicate-marker, unsafe-path, missing-files, and claim/diff mismatch checks remain.
- Preview eligibility tests exercise the actual shell `case` policy extracted from the production workflow: all nine approved lowercase prefixes pass; lookalike prefixes and case variants fail.
- Production write tests prove every preview prefix and its uppercase/case variants remain denied even when exact allowlist, approval reference, and opt-in are supplied.
- Fork/base/event guards remain required before the credential-bearing job; the preflight job has no permissions.

## Boundaries and evidence status
No production write/delete, no `LIVE_DEMO_*`, no landing-page or #200 changes. The evidence map remains **20 proven / 7 partial / 2 blocked**; Nusuk remains `not_signed_off`. Any owner-gated workflow checks that report `SKIPPED` remain skipped, not passed. This document records the guard repair and regression coverage only; it does not claim authenticated role, Mushaf, Bottom Sheet, or Nusuk parity evidence.

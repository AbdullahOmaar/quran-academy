# PR body change-claim guard — post-#459 follow-up

## Startup failure investigation
Runs 52352194217, 52355442998, 52355683769, and 52356676902 all ended `startup_failure` before any job was created. The jobs endpoint returned `total_count: 0`; the logs endpoint returned 404 because no job log exists. The workflow metadata is `active`, and run 52356676902 is explicitly associated with PR #460 targeting main. This rules out the earlier bootstrap-only explanation: registration on main was necessary but not sufficient.

The available GitHub evidence does not expose a runner/service diagnostic for these no-job startup failures, so an internal GitHub Actions cause cannot honestly be named from the logs (there are no logs). To remove the special `pull_request_target` execution path rather than guess at hidden permissions, the guard now uses ordinary `pull_request` with only `contents: read` and `pull-requests: read`. It checks out only the trusted base SHA, never checks out or executes PR code, and does not receive write permissions or deployment secrets. The same-repository PR event is sufficient to read the event body and changed-file list. The next run on this PR is the required empirical confirmation; if it still has no jobs, record a GitHub Actions platform/runner startup blocker for the repository owner rather than claiming a code fix.

## Regression coverage
- The validator process rejects a body with no change marker (exit 1).
- A false `comments-docs-only` claim against executable workflow diff fails (exit 1).
- A truthful docs-only claim passes (exit 0).
- Duplicate markers, unsafe paths, missing files, and class mismatches remain fail-closed.
- The actual shell preview namespace case statement is tested: the nine exact lower-case prefixes pass; lookalike prefixes, case variants, and incomplete roots fail.
- Production-write tests deny every preview prefix and uppercase variants even when exact allowlist, approval reference, and opt-in are supplied.
- The contract tests run in the TypeScript build and in the PR body guard.

## Evidence boundaries
No production write/delete and no `LIVE_DEMO_*`. No landing-page or #200 changes. Evidence map remains **20 proven / 7 partial / 2 blocked**; Nusuk remains `not_signed_off`. Owner-gated `SKIPPED` checks remain skipped, not passed. This change does not claim authenticated roles, Mushaf, Bottom Sheet, or Nusuk parity proof.

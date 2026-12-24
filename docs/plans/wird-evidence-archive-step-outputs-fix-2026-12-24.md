# Plan: repair WIRD-14/17 evidence archive step handoff

## Scope
Fix only the GitHub Actions evidence-archive plumbing and its idempotency regression coverage. No product source, landing page, production data, #200, or evidence-status/map changes.

## Root cause (verified from runs 51576747644 and 51579752271)
The archive workflow step downloaded the exact artifact and assigned `source_run_id`, `source_artifact_id`, and `source_artifact_name` as step-local shell variables, then wrote them to `GITHUB_ENV`. A later Commit step incorrectly re-ran `test -n "$source_artifact_id"` and attempted to write the same variables, although shell variables do not persist across GitHub Actions steps. The empty variable made that redundant test fail after the archive had already been created/pushed. This is a workflow step-output handoff bug, not an evidence capture/validation failure.

## Implementation plan (after this plan is committed)
1. In the Download step, declare a stable step id and publish the three exact source identifiers through `$GITHUB_OUTPUT` (the artifact id is looked up once for the current run and exact artifact name; require exactly one match).
2. In each downstream Archive/Commit step, map `steps.<download-id>.outputs.*` into that step's `env`. Remove all references to shell-local variables from later steps and remove duplicate archive/commit blocks; preserve stale-head guard, exact-run artifact binding, branch restriction, permissions, and no-production-write behavior.
3. Keep the Python archiver's existing verified no-op contract: when the exact archive summary/provenance already exists, print the no-op message and exit status 0 without changing files. Add a focused test that runs it against a temporary valid existing archive and asserts exit 0, no file mutation, and no production access; add a workflow contract test for output propagation and absence of cross-step shell-variable references.
4. Run focused tests, validate workflow syntax, then full required CI on the one PR head. If any failure occurs, inspect its logs before making one root-cause fix on the same branch. No bot-generated commits or archive loops; archive job must not push commits to its own PR branch.
5. Merge only when all required checks are green on the exact head; verify Cloudflare automatic deployment and live read-only health checks. This PR changes CI/test/docs only.

## Acceptance criteria
- Artifact identifiers are produced once and consumed only through explicit step outputs/environment mapping.
- No later step references `$source_artifact_id`, `$source_run_id`, or `$source_artifact_name` as inherited shell state.
- A valid already-archived no-op returns 0 and leaves the archive byte-for-byte unchanged.
- No duplicate archive/commit sequence, bot-head loop, production writes/deletes, product code, landing changes, or #200 changes.
- #14/#17/#28 remain PARTIAL; 29-item map remains 18 proven / 8 partial / 3 blocked; Nusuk remains `not_signed_off`.

# WIRD-438 owner-controlled Draft gate — implementation plan

Date: 2026-12-28
Base: `5f534fea6c49d01716521bce03418b2d692140a9`
Branch: `fix/wird-438-owner-draft-clearance-gate-2026-12-28`

## Inspection findings

- The existing `.github/workflows/single-active-pr-draft-guard.yml` only converts a PR when another non-#200 PR is already open, or when the special #437/#439 condition applies. A lone non-draft PR can therefore pass, contrary to #438's acceptance.
- The workflow uses `pull_request_target` and no checkout; the prior runs `52212412576` and `52212938407` ended `startup_failure` with zero jobs. Those runs do not prove the workflow logic succeeded or failed.
- The static contract `apps/web/scripts/single-active-pr-draft-guard.test.mjs` checks fork-safety but does not assert the required default-deny clearance gate or the current single-PR case.
- The existing `wird-14-28-learning-state-closeout.test.mjs` is already in `npm run check` and covers the learning loading/error/empty states, retry, Bottom Sheet preservation, and source-dependent student insight visibility. It is not an unfinished test to duplicate.
- Remaining map evidence boundaries are retained: #06/#07 need genuine internal Nusuk references and owner review; #11 needs an approved non-production writable media target; #14/#28 need a naturally occurring backend error; #17/#18 need a designated real session and postponement request; #16 needs an authorized real session identity; #25 needs an owner permission decision. No fixture, synthetic error, demo credential, production write, or unsupported promotion will be used.

## Goal

Make the #438 Draft guard default-deny for every main-targeting PR except #200 until explicit owner clearance is present; preserve least privilege, avoid checkout/untrusted code execution, and prove both the automatic conversion and the owner-cleared exception using the same legitimate PR lifecycle.

## Files

1. `.github/workflows/single-active-pr-draft-guard.yml`
   - On relevant PR lifecycle events, exclude #200.
   - Require an explicit owner-authored clearance marker and evidence-debt clearance state before allowing a non-draft PR to remain ready.
   - Otherwise convert any non-draft PR to Draft, even when it is the only open PR.
   - Keep no checkout, no dependency installation, no production access, and least-privilege `pull-requests: write` / `issues: read`.
2. `apps/web/scripts/single-active-pr-draft-guard.test.mjs`
   - Assert default-deny for a lone PR, #200 exclusion, owner-only clearance, marker/state requirements, idempotence, and no checkout or untrusted script execution.
3. `docs/evidence/wird-438-draft-guard-acceptance-2026-12-28.md`
   - Record the exact event/run/head evidence and distinguish static contract from actual event behavior.

## Validation and acceptance

- Run focused Node contract tests through the required CI workflow; full validate/build ×2/GitGuardian/live-production-qa must be SUCCESS on the exact final PR head. SKIPPED, absent, or startup_failure is not PASS.
- On this legitimate PR, first verify that an unapproved non-draft state is converted to Draft; then add the explicit owner-clearance marker backed by the completed #443/#445 audit and post-merge live evidence, mark ready, and verify the guard allows it.
- Verify #200 remains open and untouched.
- Merge only with the five exact-head checks SUCCESS and a documented PASS.
- Verify automatic Cloudflare deploy, exact `/version.json` SHA, public home/login at 390 and 1440, no runtime errors, and the unchanged admin-managed 8/12/16 packages at $40/$55/$70. Delete the merged branch only after merge/deploy/live verification.
- Do not modify landing UI, pricing, mascot scope, schema/RLS/secrets, production data, sessions, #200, or automatic deployment settings.

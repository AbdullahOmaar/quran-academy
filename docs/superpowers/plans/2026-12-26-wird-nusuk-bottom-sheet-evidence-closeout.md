# Wird Nusuk + Bottom Sheet Evidence Closeout Plan — 2026-12-26

## Inspection
- Base main SHA: `25c93b2c5d405fed2c784fd3ba206f4fa8c71ca0` (post-#388 merge).
- PR #388 is merged; its branch is absent from the branch search.
- Post-deploy live QA `51893444616` completed successfully. It proves 390px public home/admin sheet, exact bundle parity, desktop English home, authenticated desktop role matrix, authenticated 390px student/teacher/admin matrix, and postponement read-only checks. Mushaf synchronization was skipped due missing owner-managed session ID.
- Post-merge build `51893407976` has successful `npm run build`, `npm run check`, and Bottom Sheet verification steps 29 and 30; its broader student-teacher-admin journey is still running.
- Canonical map is stale relative to #388 and needs an evidence-only addendum; current defensible totals remain 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- #06 needs a raw, matching 390px Nusuk in-app screenshot; #07 needs owner-approved source tokens. Store artwork is not a substitute.
- Existing role Bottom Sheet audits already cover student/teacher/admin forms at 390px and 1440px, including internal scrolling and persistent navigation. No new runtime defect is currently supported by evidence.

## Goal
Record the exact #388 post-deploy evidence in the canonical 29-item map and preserve the owner-gated Nusuk comparison boundary without changing application behavior.

## Files
- Create: this plan.
- Modify: `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md`.
- Modify: `.github/workflows/live-production-role-mushaf.yml` to route this exact docs/evidence PR through the existing read-only live QA path; do not change assertions or write permissions.
- Modify: `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs` to contract-test the exact branch allowlist and post-merge UI/UX-only classification.

## Checks
- Verify PR #388 merged SHA and branch absence.
- Verify run `51893444616` completed SUCCESS and inspect each relevant step.
- Verify run `51893407976` completed or explicitly record any still-running/failing steps; never treat pending as success.
- Add the workflow routing contract first and confirm CI fails on the missing branch route; then add the exact branch to the PR trigger, production-write opt-out, PR UI/UX classifier, and exact-merge UI/UX classifier without changing any live assertion.
- Run exact-head CI required by repository policy on this branch.
- Confirm no app/runtime files, production data, prices, secrets, schema, or #200 are touched.

## Acceptance
- The map addendum names the deployed SHA `25c93b2c5d405fed2c784fd3ba206f4fa8c71ca0`, live QA run `51893444616`, successful 390px/1440px role and Bottom Sheet checks, and the skipped Mushaf owner blocker.
- #14 and #28 remain PARTIAL because no genuine natural backend error was observed.
- Totals remain 20 PROVEN / 7 PARTIAL / 2 BLOCKED; `parityStatus=not_signed_off`.
- #06/#07 remain explicitly owner-blocked; no speculative UI changes are made.
- No production writes/deletes and no unrelated branch/PR operations.
- The PR live QA runs only the existing read-only UI/UX checks; no class/session lifecycle or writes.

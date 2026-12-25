# Plan — PR #384 post-merge review and 29-item map reconciliation

Date: 2026-12-26
Base main: `6b7f7ecb24c18074ff569a1f05c7e3ebb425e5b2`
Branch: `evidence/pr384-review-and-map-reconcile-2026-12-26`
Scope: evidence audit plus narrow CI-only routing so this branch receives mandatory read-only live QA; no product runtime code, landing-page changes, production writes, secrets, migrations, or data cleanup.

## Goal

1. Record an alternate post-merge code review because Codex reached its review usage limit before the final PR #384 head.
2. Preserve exact evidence that the public landing page remained unchanged.
3. Reconcile the stale 20/6/3 aggregate against the row-level 19/7/3 ledger and add only promotions directly supported by PR #384.
4. Preserve all owner blockers and keep Nusuk parity unsigned.

## Inspection findings before edits

- PR #384 merged at `6b7f7ecb24c18074ff569a1f05c7e3ebb425e5b2`; its source branch ref returns GitHub 404 (deleted).
- PR #384 changed-file list contains no public landing/App.tsx file. The App.tsx blob at pre-PR base `9d7fbaba...` and merged main is identical: `955eae7a58faafbfeab9ce2be9ae8dcecb465fda`.
- Codex review limit notice was recorded at 2026-12-25T21:42:52Z. The final head `cd6dd498...` has no Codex review submitted after that notice.
- Post-deploy WIRD-28 artifact `17876183339` is pinned to the exact deployed SHA and contains 48 authenticated live captures (roles × themes × states × viewports), with 8 layers / 7 independently animated layers, measured movement, blink, reduced-motion checks, and 0 production writes/deletes.
- The WIRD-28 state matrix uses client-side interception/injection for read-only loading/empty/error states; it is not natural backend state evidence and must not promote WIRD-14 or WIRD-28.
- The old 20/6/3 aggregate from #380/#381 silently treated #11 as proven. The row-level ledger correctly keeps #11 partial because file-picker cancellation is not upload/save/reload proof.
- PR #384 supplies new evidence for #02: source-pixel masks derived from the approved flattened artwork create eight independent SVG layers (stationary body + seven animated parts), with exact live movement/reduced-motion proof. This resolves the former "no independently animated parts" blocker without replacing the approved artwork.

## Files

- Add `docs/evidence/pr384-alternate-review-2026-12-26.md`.
- Update `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md` to add #02 to PROVEN, preserve #11 as PARTIAL, and record 20/7/2.
- Update `docs/evidence/post-382-readback-2026-12-25.md` with the post-#384 evidence and corrected current map count.
- Add this exact evidence branch to the live QA PR allowlist, production-write opt-out, UI/UX-only classifier and merged-PR classifier; add a contract test so the live QA check is not SKIPPED and cannot enter production-write mode.

## Acceptance

- The review report distinguishes post-merge alternate review from a pre-merge human approval; it records no blockers found in the reviewed final diff, and documents review limitations.
- Landing-page preservation is evidenced by changed-file list and identical App.tsx blob SHA, plus internal-only contract checks.
- The 20/6/3 discrepancy is explained explicitly: #11 remains partial; 20/6/3 is not the correct row-level count.
- #02 is promoted only with exact deployed live evidence. #14/#17/#18/#28 and owner-blocked #16/#25 remain unchanged.
- No product runtime files or production data are changed. CI workflow/test files only route the PR through read-only QA and fail closed against production writes.
- Validate, both builds, GitGuardian, and read-only live-production QA must be SUCCESS on one exact PR head; SKIPPED is not PASS.

# WIRD-14 matrix + post-archive CI hardening — 2026-12-23

## Scope and ordering

One WIP only, one branch/PR: `evidence/wird-14-matrix-and-ci-archive-hardening-2026-12-23`, based on main `a9fd9fbe525e2a7eed7fd3a6307ba284d0c7c2e0`.

First close the post-#364 archive/CI debt in this same PR, then complete one bounded evidence slice for partial item **#14 — learning loading/empty/error states**. No second branch or parallel PR.

## Inspection findings

1. `.github/workflows/typescript-build.yml` grants `contents: write` to the entire build job. The only reason is the obsolete WIRD-17 archive step that commits fixture evidence from the PR job. WIRD-17 evidence is already committed under `docs/evidence/wird-17-teacher-waiting-dark-2026-12-23/`.
2. The one-off archive workflow `.github/workflows/archive-wird-evidence-361-362.yml` is present on main but only triggers on a push to its historical archive branch. It has broad write permission, copies unfiltered JSON metadata, and duplicates the four #362 Nusuk comparison images into the later-main archive directory.
3. The current controlling map document is stale: it lists 17 proven / 9 partial / 3 blocked and leaves #26 partial, despite the recorded live read-only same-session lifecycle evidence. The current owner baseline is 18 proven / 8 partial / 3 blocked. #17's new evidence is explicitly a local preview fixture and MUST remain partial.
4. The existing #14 fixture script captures six 390px Arabic-only images with a fixed test overlay. It is not a live-production matrix and cannot promote #14. Improve coverage/provenance without altering product runtime UI.

## Planned changes

### A. Archive and CI debt — in this PR before merge

- Change the TypeScript build job to `contents: read`; remove the obsolete #17 capture-and-push step from this general build job because #17 evidence is already committed.
- Keep evidence persistence in a narrowly scoped archive job/workflow with write permission only where a successful evidence archive actually needs to update the PR branch; do not give the general build/test job repository write access.
- Make the historical #361/#362 archive workflow explicitly manual from the default `main` ref and accept a target evidence branch; do not let it write directly to main. Keep its destination branch explicit and fail closed if the requested ref is not an evidence branch.
- Add recursive JSON sanitization before evidence JSON is committed: redact values under credential-bearing keys (token, password, secret, authorization, cookie, private key, API key), redact sensitive URL query parameters, validate every remaining JSON document, and record that sanitization ran. Do not redact ordinary lesson IDs or non-secret evidence metadata.
- Remove the four byte-identical #362 Nusuk PNG copies from `main-7c0dbaab-nusuk-comparison/`; retain the canonical copies in `362-nusuk-comparison/` and the true current-main images. Reconcile provenance and SHA256SUMS exactly after removal.
- Correct the 29-item map to 18 proven / 8 partial / 3 blocked by promoting only #26 on its existing live read-only evidence. Keep #17 PARTIAL with an explicit local-preview-fixture limitation. Keep Nusuk `not_signed_off`.

### B. One bounded #14 evidence slice

- Reuse the existing `LearningModulesPage`, `LearningLoopPanel`, app shell, existing role quick-access fixture and current Nusuk-derived tokens; no new product UI and no from-scratch redesign.
- Capture explicit loading/empty/error state panels for Student, Teacher and Admin at 390×844 and 1440×900, in Arabic/RTL and English/LTR, light and dark: 3 roles × 2 viewports × 2 locales × 2 themes = 24 captures, each visibly labelled as a local preview fixture.
- Keep the test-state fixture non-persistent and separate from production; assert the real learning page still contains independent source loading, partial-source error/retry and section-specific empty states.
- Commit PNGs, per-capture JSON, a summary, provenance and SHA256SUMS under `docs/evidence/wird-14-learning-state-matrix/`. Evidence remains preview/fixture only; #14 remains PARTIAL until the required production-live matrix is independently available.
- Preserve existing Bottom Sheet geometry, persistent bottom navigation, and dynamic admin-controlled packages/prices; do not touch landing pages or pricing implementation in this evidence-only slice.

## Validation and guardrails

- Run the targeted contract tests, `npm run check`, production build, exact-head CI, and evidence checksum verification.
- Check every required workflow by exact run/check name. `SKIPPED`, `action_required`, `pending`, or an unfinished job are not passes.
- Verify deployed main and live pages after merge using GitHub deployment evidence plus a direct HTTP/browser check if available; distinguish source SHA, deployment request and observed live bundle.
- `productionWrites: 0`; `productionDeletes: 0`. No production account/session/meeting/class/lesson/postponement/photo/schedule/package mutation. No migrations, RLS, secrets, environment changes, or PR #200 changes.
- No Nusuk parity sign-off; no landing-page changes. One branch/PR only; do not start another WIP until this PR is merged, deployed and live-checked.

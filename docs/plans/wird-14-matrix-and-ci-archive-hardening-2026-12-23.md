# WIRD-14 matrix + post-archive CI hardening — 2026-12-23

## Scope and ordering

One WIP only, one branch/PR: `evidence/wird-14-matrix-and-ci-archive-hardening-2026-12-23`, based on main `a9fd9fbe525e2a7eed7fd3a6307ba284d0c7c2e0`.

First close the post-#364 archive/CI debt in this same PR, then complete one bounded evidence slice for partial item **#14 — learning loading/empty/error states**. No second branch or parallel PR.

## Inspection findings

1. `.github/workflows/typescript-build.yml` previously carried branch filters for push and pull-request triggers. The implementation now removes both trigger branch filters and keeps the main build job at `contents: read`; a separate `archive-wird14-evidence` job alone has `contents: write`, gated to this exact same-repository PR branch, and commits only the two evidence directories. The job's write scope is explicit and isolated; no write permission is granted to the build job.
2. The historical one-off archive workflow `.github/workflows/archive-wird-evidence-361-362.yml` had a broad `contents: write` permission. This PR deletes it rather than deferring it. The archive reconciliation script now recursively sanitizes JSON, validates documents, removes only four byte-identical duplicate Nusuk PNGs, and regenerates provenance and SHA256SUMS.
3. The map is reconciled to 18 proven / 8 partial / 3 blocked without promoting #14 or #17. #17 remains PARTIAL because its four screenshots are a local preview fixture only. #22 is counted proven on source + contract-test evidence (`TeacherAvailabilityEditor` and `wird-063-067-accessibility-contract.test.mjs`), explicitly not as a live editor interaction. #14 remains PARTIAL.
4. The existing #14 fixture script captures six 390px Arabic-only images with a fixed test overlay. It is not a live-production matrix and cannot promote #14. Improve coverage/provenance without altering product runtime UI.

## Planned changes

### A. Archive and CI debt — in this PR before merge

- Change the TypeScript build job to `contents: read`; remove the obsolete #17 capture-and-push step from this general build job because #17 evidence is already committed.
- Keep evidence persistence in the separately scoped `archive-wird14-evidence` job in `typescript-build.yml`: only that job has `contents: write`, and its `if` restricts it to this exact same-repository PR branch. The build job remains `contents: read`. Remove both broad `on.push.branches` and `on.pull_request.branches` trigger filters; do not add a second archive workflow that cannot run pre-merge from the default branch.
- Delete the obsolete one-off #361/#362 archive workflow: its artifacts are already archived in the repository by the completed #363 work, and no further manual write-capable entry point is needed. Keep the existing archive content and its reconciliation script; the PR's narrowly scoped `archive-wird14-evidence` job writes only to this PR evidence branch.
- Add recursive JSON sanitization before evidence JSON is committed: redact values under credential-bearing keys (token, password, secret, authorization, cookie, private key, API key), redact sensitive URL query parameters, validate every remaining JSON document, and record that sanitization ran. Do not redact ordinary lesson IDs or non-secret evidence metadata.
- Remove the four byte-identical #362 Nusuk PNG copies from `main-7c0dbaab-nusuk-comparison/`; retain the canonical copies in `362-nusuk-comparison/` and the true current-main images. Reconcile provenance and SHA256SUMS exactly after removal.
- Correct the 29-item map to 18 proven / 8 partial / 3 blocked: #17 and #14 remain PARTIAL; #22 is proven only by source + contract-test evidence, not a live editor interaction. Keep Nusuk `not_signed_off`.

### B. One bounded #14 evidence slice

- Reuse the existing `LearningModulesPage`, `LearningLoopPanel`, app shell, existing role quick-access fixture and current Nusuk-derived tokens; no new product UI and no from-scratch redesign.
- Capture explicit loading/empty/error state panels for Student, Teacher and Admin at 390×844 and 1440×900, in Arabic/RTL and English/LTR, light and dark: 3 roles × 2 viewports × 2 locales × 2 themes = 24 captures, each visibly labelled as a local preview fixture.
- Keep the test-state fixture non-persistent and separate from production; assert the real learning page still contains independent source loading, partial-source error/retry and section-specific empty states.
- Commit PNGs, per-capture JSON, a summary, provenance and SHA256SUMS under `docs/evidence/wird-14-learning-state-matrix/`. Evidence remains preview/fixture only; #14 remains PARTIAL until the required production-live matrix is independently available.
- Preserve existing Bottom Sheet geometry, persistent bottom navigation, and dynamic admin-controlled packages/prices; do not touch landing pages or pricing implementation in this evidence-only slice.

## Validation and guardrails

- Run targeted contract tests, `npm run check`, production build, exact-head CI, and evidence checksum verification. The read-only live-production QA allowlist must include this branch in both the PR gate and merged-PR UI/UX-only detection; no full-mode session/class writes are allowed.
- Check every required workflow by exact run/check name. `SKIPPED`, `action_required`, `pending`, or an unfinished job are not passes.
- Verify deployed main and live pages after merge using GitHub deployment evidence plus a direct HTTP/browser check if available; distinguish source SHA, deployment request and observed live bundle.
- `productionWrites: 0`; `productionDeletes: 0`. No production account/session/meeting/class/lesson/postponement/photo/schedule/package mutation. No migrations, RLS, secrets, environment changes, or PR #200 changes.
- No Nusuk parity sign-off; no landing-page changes. One branch/PR only; do not start another WIP until this PR is merged, deployed and live-checked.


## Execution closeout — exact evidence and debt disposition (2026-12-23)

- `archive-wird-evidence-361-362.yml` is deleted in this PR; no deferral or 2026-12-24 deadline remains.
- `typescript-build.yml` has no push/pull_request trigger branch filters. Its main `build` job is `contents: read`; only `archive-wird14-evidence` has `contents: write`, restricted to the exact same-repository WIRD-14 PR branch. This is a narrow archival permission, not a general build permission.
- The archive reconciliation run reports `jsonSanitization.status = "recursive sensitive-key and URL-query redaction applied; all JSON parsed and validated"` with `filesReviewed: 17`; the WIRD-14 matrix reports sanitization applied to 25 JSON files. Provenance records `duplicateNusukCopiesRemoved: 4`; `SHA256SUMS` and provenance were regenerated.
- Exact live-production QA on head `91f8498c16e712d5eae5cf023b7b2ad5463901f9` succeeded in read-only UI/UX mode. It verified production homepage/login, public admin-managed packages, authenticated role routes, learning routes at 390/1440, bottom-nav end-scroll, and Bottom Sheets. The class/session lifecycle, attendance/assessment/homework and cross-account Mushaf sync steps were SKIPPED by the read-only mode; they are not passes.
- #14 remains PARTIAL: the 24-image/72-combination archive is local preview fixture evidence. The production run verified authenticated learning routes but did not capture true production loading/empty/error states for every role.
- #17 remains PARTIAL: its waiting-state images are local preview fixture only. #22 is counted proven by source + contract-test evidence only; no live editor interaction is claimed.

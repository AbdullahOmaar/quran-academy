# WIRD-14 — authenticated learning-route closeout plan (390px / 1440px)

Date: 2026-12-23
Repository: `AbdullahOmaar/quran-academy`
Base: `460c200baf301243947e9f8e1c3726de38f1d802`
Branch: `evidence/wird-14-live-focused-route-2026-12-23`
WIP: one branch / one PR only.

## Why this is the next partial item

Select partial item **#14 — learning states and focused learning routes**. Learning is a core student/teacher workflow; route failures, hidden sections, overflow, broken collapse behavior, or terminal content behind the fixed navigation directly block day-to-day use.

The prior WIRD-14 evidence from PR #358 is already merged and archived:
- 18 role × theme × loading/empty/error fixture combinations (3 roles × 2 themes × 3 states).
- Six 390×844 PNGs with SHA-256 manifest.
- The matrix is explicitly `local-preview-fixture-not-production-live`; it does not prove authenticated production route behavior.
- The item remains partial because the long-page/focused-route audit is still missing.

## Baseline inspection

- Main is `460c200baf301243947e9f8e1c3726de38f1d802`; no other active feature PR is open (PR #200 is unrelated and must remain untouched).
- `LearningModulesPage.tsx` loads six independent sources with `Promise.allSettled`, retains successful sections on partial failure, exposes a retryable page-level error, and displays section-level empty states.
- `LearningLoopPanel.tsx` loads plans, assessments, errors, sessions, progress and private attachments. Some controls can write data; the audit must not activate them.
- Existing `live-role-screen-matrix.mjs` visits role destinations but only records generic route metrics; it does not perform a focused learning-page audit or verify reversible accordion interactions/end-of-page clearance on the learning route.
- Existing `live-bottom-nav-end-scroll-390.mjs` demonstrates the correct terminal-leaf geometry and a narrow read-only PostgREST exception: `POST /rest/v1/rpc/academy_visible_people`, whose SQL function is `STABLE` and SELECT-only.
- First live run exposed one additional exact POST on every learning route: `/rest/v1/rpc/halaqa_learning_progress`. Source tracing from `LearningLoopPanel.tsx` → `loadHalaqaLearningProgress()` in `lib/sync.tsx` → migration `20261217130000_wird_025_027_learning_progress.sql` proves this is a `LANGUAGE sql STABLE SECURITY INVOKER` aggregate SELECT scoped by `private.can_read_student`, with no INSERT/UPDATE/DELETE/MERGE. It supplies the read-only learning-progress summary cards. It is therefore added as the second and final exact RPC path in the allowlist; this is not a blanket POST exception.
- Existing `live-production-role-mushaf.yml` has an explicit owner-approved UI/UX-only allowlist and a consolidated evaluator. This branch must be added to the UI/UX-only path; no production lifecycle steps are to be enabled.

## Written implementation plan — before code changes

1. Add one focused Playwright audit script:
   - Authenticate only with the existing owner-provided student, teacher and admin QA accounts.
   - Navigate to each existing `/<role>/learning` route on the deployed production origin; do not create accounts or records.
   - Capture 390×844 and 1440×1000 evidence per role (six captures), with origin, deployed SHA/bundle, role, viewport and source classification in JSON.
   - Assert the learning page heading and existing learning sections render; wait for loading to settle; record observed loaded/empty/partial-error states without fabricating states or treating an unobserved state as passed.
   - Exercise only existing accordion disclosure controls: open, verify expanded content, close, verify restoration. Never activate create/join/review/submit/save/upload/play controls.
   - At 390px, scroll to the true document end and measure the last visible in-flow text leaf against the fixed bottom navigation; require non-negative clearance and no horizontal overflow. At 1440px, require no horizontal overflow and content within viewport.
   - Record browser runtime errors and all PostgREST requests. Permit only the exact known read-only `POST /rest/v1/rpc/academy_visible_people`; fail on every other non-GET/HEAD/OPTIONS request under `/rest/v1/`.
2. Add the script as a dedicated step in `.github/workflows/live-production-role-mushaf.yml`, pass the existing role credentials and exact deployed origin, upload its JSON/PNGs, and make the consolidated UI/UX evaluator fail closed if the step/summary is missing or failed.
3. Add only this branch to the workflow's PR UI/UX-only allowlist. Keep lesson/session lifecycle, postponement, Mushaf cross-account sync, package edits, and all production-write paths skipped/disabled.
4. Add a source-contract test for the audit's exact read-only RPC allowlist, no-write guard, role/viewport matrix, and no-submit interaction constraints. Include it in `npm run check`.
5. Update this plan with evidence and the exact disposition; do not change application runtime/UI unless a read-only capture reveals a concrete product defect. If it does, stop and write a separate explicit plan before touching runtime code.

## Acceptance

- Exact PR head: Build, Validate, GitGuardian, and `live-production-qa` all SUCCESS; no pending or failed required gate.
- Live production origin is exactly `https://wirdacademy.pages.dev`, and observed deployed SHA/bundle is recorded.
- 3 authenticated roles × 2 viewports = six saved PNG captures with matching JSON.
- All existing learning sections and route heading render; each accordion tested is reversible.
- 390px: no horizontal overflow; true document end reached; final in-flow content is at or above the fixed nav; nav remains visible.
- 1440px: no horizontal overflow or clipped main content.
- Zero runtime errors and zero mutating PostgREST requests. The exact read-only directory RPC is recorded separately and is the sole allowed POST.
- No production data writes/deletes, no session/class creation, no uploads, no pricing/package edits, no Supabase schema/RLS/migration/env/secret changes, no manual deploy, and no change to automatic deployment.
- Preserve Nusuk as the ready-made UI/UX reference; no from-scratch UI. No form or pricing UI work is in this evidence-only scope. Dynamic admin-controlled packages/prices remain untouched.
- Keep #14 **PARTIAL** unless the evidence closes every remaining acceptance requirement. Do not promote based on SKIPPED, local fixtures, or screenshots without matching source metadata.
- Starting map: **18 proven / 8 partial / 3 blocked**. Nusuk parity remains `not_signed_off`.

## Explicit exclusions

- PR #200, duplicate repositories, unrelated branches.
- Product runtime/UI changes, new Supabase records, deletes, migrations, RLS, secrets, environment variables.
- Any production write or mutation, including class/session, learning plan, assignment, assessment, report, audio-progress or attachment operations.
- Any manual deployment or modification to automatic deployment settings.


## Follow-up diagnosis — evaluator syntax failure (2026-12-23)

- The exact-head run `51321156858` confirms the focused learning-route audit itself passed: six authenticated role × viewport captures (student/teacher/admin at 390px and 1440px), no mutating PostgREST requests, no runtime errors, `productionWrites:0`, and `productionDeletes:0`. The exact read-only POST allowlist includes only `academy_visible_people` and `halaqa_learning_progress`; no production writes were attempted.
- The aggregate `Evaluate independent live evidence outcomes` step failed before evaluating any outcomes because its inline Node module had an unmatched closing parenthesis in the `learning_route_audit` predicate. The Node log reports `SyntaxError: missing ) after argument list` at the following `nusuk_theme_matrix` property.
- Corrective scope: add the missing closing parenthesis in that single predicate, and extend the existing source-contract test to guard the predicate's balanced closure. No application runtime/UI, auth, database, workflow permissions, deployment configuration, or production data is changed.
- Keep all owner-approved UI/UX-only exclusions and lifecycle `SKIPPED` states intact. Nusuk parity remains `not_signed_off` pending owner comparison/sign-off at 390px.

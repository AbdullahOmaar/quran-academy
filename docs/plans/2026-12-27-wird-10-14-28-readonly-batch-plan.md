# Plan — WIRD-10/14/28 read-only live evidence batch after #407

Date: 2026-12-27
Base: `9594a42882dc1bd159592103fcb963829dbabb5a`
Branch: `qa/wird-10-14-28-post407-readonly-batch-2026-12-27`

## Goal
Run one consolidated, read-only evidence batch for the remaining independently verifiable parts of the 29-item map, focusing on #10 (role settings visibility/state inventory), #14 (authenticated natural loading/empty/error observations), and #28 (mascot state observations). Preserve the map baseline at **20 PROVEN / 7 PARTIAL / 2 BLOCKED** unless exact acceptance criteria are genuinely met. Nusuk parity remains `not_signed_off`.

## Inspection findings
- Post-#407 live release is deployed at SHA `9594a42882dc1bd159592103fcb963829dbabb5a`, bundle `/assets/index-C3EThIAR.js`.
- Existing `live-role-screen-matrix.mjs` opens the drawer for student/teacher/admin, checks theme and reminder control visibility, reversibly previews theme preference, and records 390/1440 evidence without exercising reminder permission/scheduling.
- Existing `wird-14-28-natural-live-state-audit.mjs` authenticates the three owner-managed roles and captures natural dashboard/learning-route states at 390/1440. It blocks non-read-only Supabase writes and records states as observed/not_observed; it does not manufacture backend errors.
- Post-#407 QA completed SUCCESS, but its WIRD-14/28 natural-state and WIRD-28 post-deploy capture steps were SKIPPED for that branch. The new branch must explicitly enable those existing read-only audits.
- `live-filled-demo-390` verified authenticated student/teacher homework API reads, but no production write or delete is authorized.

## Planned files
1. `.github/workflows/live-production-role-mushaf.yml`
   - Add this branch to the explicit UI/UX QA allowlist.
   - Enable only the existing WIRD-14/28 natural-state and WIRD-28 post-deploy read-only audit flags for this branch and its exact merged-SHA post-deploy run.
   - Do not change deploy triggers, permissions, production-write guards, assertions, retry limits, or owner-gated steps.
2. `docs/plans/2026-12-27-wird-10-14-28-readonly-batch-plan.md`
   - This inspection/acceptance plan; final evidence addendum will be appended only after artifacts are inspected.
3. If required by test coverage, the matching workflow contract test only; no app product UI or data model changes in this evidence-only batch.

## Checks
- Local syntax/contract tests for workflow changes.
- `npm run check` and `npm run build` on the candidate.
- PR CI: validate, build, GitGuardian, and applicable read-only live QA checks on the same PR head; SKIPPED is not success for any required check.
- Post-merge automatic Cloudflare deploy; verify exact `version.json` SHA and bundle.
- Inspect uploaded WIRD-10/14/28 artifacts, including source origin, auth classification, role/viewport coverage, runtime errors, raw backend leaks, blocked mutation requests, and screenshot checksums.

## Acceptance criteria
- Exact deployed SHA and bundle match the merge SHA.
- Settings visibility evidence is recorded for all three authenticated roles at 390/1440; no reminder permission or scheduling is triggered.
- Natural-state audit contains six authenticated captures (student/teacher/admin × 390/1440), with explicit observed/not-observed state classifications. Missing natural error states remain PARTIAL, never fabricated.
- WIRD-28 evidence is recorded only for actually observed live states. Preview/fixture captures do not count as production evidence.
- Zero production writes/deletes; no schema/RLS/env/secret changes.
- 29-item map remains 20/7/2 unless independently proven criteria are met. Nusuk remains not_signed_off.
- No changes to landing page, pricing, mascot animation behavior, or production data. No edits to deferred PR #200.

## Non-goals / owner gates
- No raw Nusuk in-app capture or parity sign-off without owner-provided reference and approval.
- No avatar upload (requires designated writable non-production environment).
- No postponement lifecycle, Mushaf two-account sync, class creation/reuse, attendance, assessment, or homework mutations.
- No price edits or admin financial settings changes.
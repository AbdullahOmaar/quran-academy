# Plan — WIRD-18 single-source postponement dedupe and production-write allowlist

Date: 2026-12-28
Base/main SHA: `38dac4fc1a4c49c0db04aca17116294f0a0909ed`
Branch: `fix/wird-18-single-source-dedupe-write-allowlist-2026-12-28`
Scope: one consolidated owner-independent code/security batch. This is not a live postponement persistence proof and does not change the 29-item classifications.

## Why this is the next executable batch

- PR #452 completed the malformed-timestamp and identity safeguards for WIRD-18, but Boss's exact-head PASS recorded two separate non-blocking debts for the next plan.
- The tested `src/lib/postponement-dedupe.mjs` and the shipped duplicate algorithm in `src/lib/session-utils.ts` are separate implementations. The production App imports the session-utils function, while the focused tests import the helper. This leaves a drift risk and means tests do not directly execute the canonical implementation used by the shipped path.
- The production-write workflow has a positive owner-selected exact-branch approval condition, but it is followed by a growing list of branch-name denylist exclusions duplicated across multiple workflow expressions. Replace that with one explicit fail-closed allowlist evaluator and a single workflow output; retain the exact branch, approval-reference, and secret requirements.
- This batch is owner-independent: it changes code and CI policy only. It does not require real postponement records, sessions, owner assets, or a writable environment.

## Separate non-blocking debts from Boss PASS

1. **WIRD-18 dedupe unification:** one canonical implementation must be imported by the shipped `session-utils.ts` path and exercised directly by focused tests. Remove the duplicated algorithm; do not weaken identity, malformed-date, stability, or immutability coverage.
2. **Production-write gate allowlist redesign:** remove the branch denylist from the write-authorization predicate and use one positive exact-branch allowlist evaluator. Writes remain false unless the event is a PR, the head exactly matches the owner-managed approved branch, a non-empty approval reference exists, and the owner opt-in secret equals `true`. No allowlist entry or approval is granted to this PR.

## Inspection and implementation

### A. One dedupe implementation

- Keep `apps/web/src/lib/postponement-dedupe.mjs` as the canonical runtime implementation.
- Preserve deterministic newest-first ordering for valid timestamps; malformed timestamps sort after valid timestamps and keep stable relative order.
- Remove repeated non-empty request IDs only; retain blank/missing IDs independently.
- For pending rows, dedupe only when both session and student identity are complete. Prefer student ID; otherwise use normalized student name. Keep blank/missing identities independent.
- Namespace request-ID and session/student keys to prevent cross-domain collisions.
- Never mutate the source array or rows.
- Make `session-utils.ts` a thin typed import/delegation boundary to the canonical helper, with no second algorithm body.
- Make the focused test import the same helper used by the shipped path; add a source contract proving `App.tsx` uses the session-utils export and the wrapper delegates to that helper.

### B. One fail-closed write allowlist

- Add a small pure evaluator `apps/web/scripts/production-write-allowlist.mjs` and a direct test suite.
- The evaluator returns true only for: `eventName === 'pull_request'`, a non-empty exact match between PR head and owner-approved branch, a non-empty approval reference, and an exact `true` opt-in token. Every missing, mismatched, unlisted, push, or workflow-run case returns false.
- The live workflow invokes this evaluator once in the batch-mode detection step, publishes only a boolean output, and passes that output to later steps.
- Remove the duplicated branch denylist only from the production-write predicate. Preserve the separate UI/UX-only and post-merge classifiers; do not weaken or delete their routing protections.
- Update every workflow contract that previously asserted branch-specific write-denylist strings to assert the shared positive allowlist behavior instead.
- Keep this branch read-only; do not provide role credentials, session IDs, `LIVE_DEMO_*` values, or owner approval.

## Files expected

- `apps/web/src/lib/postponement-dedupe.mjs`
- `apps/web/src/lib/postponement-dedupe.d.mts`
- `apps/web/src/lib/session-utils.ts`
- `apps/web/scripts/teacher-postponement-triage.test.mjs`
- `apps/web/scripts/teacher-postponement-triage-contract.test.mjs`
- `apps/web/scripts/production-write-allowlist.mjs` (new)
- `apps/web/scripts/production-write-allowlist.test.mjs` (new)
- `.github/workflows/live-production-role-mushaf.yml`
- Existing contract tests that currently bind the write gate to branch denylist strings, including `live-role-audit-contract.test.mjs`, `live-production-role-mushaf-workflow.test.mjs`, `wird-17-teacher-waiting-dark-contract.test.mjs`, `wird-14-28-natural-live-state-audit-contract.test.mjs`, `student-lesson-readiness-contract.test.mjs`, `single-active-pr-draft-guard.test.mjs`, `live-learning-route-focused-audit-contract.test.mjs`, `nusuk-internal-shell-contract.test.mjs`, and any additional exact hits found during inspection.

## Validation and acceptance

- Run focused dedupe tests and production-write allowlist tests first.
- Run the full `npm run check` and `npm run build`; preserve the fixed initial JS gzip cap of 210000 bytes exactly.
- On one final exact PR head require terminal SUCCESS for validate, GitGuardian Security Checks, live-production-qa, PR build and push build. SKIPPED is not PASS.
- Candidate visual evidence and production baseline must be reported separately.
- Obtain Boss's independent exact-head PASS before Ready or merge. Any new commit after PASS voids it.
- After merge verify mergeCommit/main/deployed `version.json`, delete the merged branch only after merge/deploy verification, then perform read-only live Home/Login checks at 390/1440.

## Guardrails

- No production writes/deletes, data cleanup, real session/class creation or reuse, postponement decisions, Supabase mutations, schema/RLS/secrets/pricing changes, or demo sessions.
- No `LIVE_DEMO_*` credentials or owner approval are enabled for this branch.
- Do not change the 210000-byte bundle cap or weaken any assertion, check, or fail-closed gate.
- Keep the 29-item map at **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. WIRD-18 remains PARTIAL pending a genuine owner-designated non-zero request and natural lifecycle proof.
- Nusuk remains the ready-made UI/UX reference and `parityStatus=not_signed_off`.
- Forms remain Bottom Sheets from below the visible/pressable bottom bar with internal scrolling; crowded flows remain separate pages.
- Admin packages/prices remain dynamically sourced from the admin; no financial changes.
- Public landing stays unchanged; mascot animation stays internal; dormant features retain designed `قريبًا` states.
- #200 remains deferred and untouched.

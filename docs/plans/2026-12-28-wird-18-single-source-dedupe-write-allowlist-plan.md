# Plan — WIRD-18 single-source postponement dedupe and production-write allowlist

Date: 2026-12-28
Base/main SHA: `38dac4fc1a4c49c0db04aca17116294f0a0909ed`
Branch: `fix/wird-18-single-source-dedupe-write-allowlist-2026-12-28`
Scope: one consolidated owner-independent code/security batch. This is not a live postponement persistence proof and does not change the 29-item classifications.

## Why this is the next executable batch

- PR #452 completed the malformed-timestamp and identity safeguards for WIRD-18, but Boss's exact-head PASS recorded two separate non-blocking debts for the next plan.
- The tested `src/lib/postponement-dedupe.mjs` and the shipped duplicate algorithm in `src/lib/session-utils.ts` are separate implementations. The production App imports the session-utils function, while the focused tests import the helper. This leaves a drift risk and means tests do not directly execute the canonical implementation used by the shipped path.
- The production-write workflow has a growing branch-name denylist duplicated across workflow expressions. Replace it with a pure exact-match positive allowlist evaluator using owner-managed `PRODUCTION_WRITE_ALLOWED_BRANCHES`, `PRODUCTION_WRITE_APPROVAL_REFERENCE`, and `PRODUCTION_WRITE_OPT_IN_SECRET`; all are unset by default.
- This batch is owner-independent: it changes code and CI policy only. It does not require real postponement records, sessions, owner assets, or a writable environment.

## Separate non-blocking debts from Boss PASS

1. **WIRD-18 dedupe unification:** one canonical implementation must be imported by the shipped `session-utils.ts` path and exercised directly by focused tests. Remove the duplicated algorithm; do not weaken identity, malformed-date, stability, or immutability coverage.
2. **Production-write gate allowlist redesign:** remove the branch denylist from the write-authorization predicate and use one positive exact-branch allowlist evaluator. Writes remain false unless the event is a PR, the head exactly matches the owner-managed approved branch, a non-empty approval reference exists, and the owner opt-in secret equals `true`. No allowlist entry or approval is granted to this PR.

## Inspection and implementation

### A. One dedupe implementation

- Keep `apps/web/src/lib/postponement-dedupe.mjs` as the canonical runtime implementation.
- Preserve input order in the dedupe helper. The workspace read boundary orders the database snapshot newest-first, while the existing teacher triage prioritizer independently sorts pending oldest-first and reviewed newest-first with malformed timestamps last and stable ties. Keep those responsibilities separate.
- Remove repeated non-empty request IDs only; retain blank/missing IDs independently.
- For pending rows, dedupe only when both session and student identity are complete. Prefer student ID; otherwise use normalized student name. Keep blank/missing identities independent.
- Namespace request-ID and session/student keys to prevent cross-domain collisions.
- Never mutate the source array or rows.
- Make `session-utils.ts` directly re-export the canonical helper; its `.d.mts` declaration preserves the generic typed API without a wrapper or second algorithm body.
- Make the focused test import the same helper used by the shipped path; add a source contract proving `App.tsx` uses the session-utils re-export from that helper.

### B. One fail-closed write allowlist

- Add a pure evaluator `apps/web/scripts/production-write-allowlist.mjs` and direct positive/negative tests.
- The evaluator returns true only for a PR event whose exact head appears in the comma/newline-separated owner-managed `PRODUCTION_WRITE_ALLOWED_BRANCHES`, with a non-empty `PRODUCTION_WRITE_APPROVAL_REFERENCE` and exact `PRODUCTION_WRITE_OPT_IN_SECRET === 'true'`. Missing, mismatched, unlisted, push, workflow-run, prefix, and wildcard cases return false.
- The workflow invokes the evaluator once in batch-mode detection, emits only the boolean `production_write_opt_in`, and passes that boolean downstream. The new settings are unset by default, so production writes remain disabled until owner configuration.
- Remove the duplicated production-write branch denylist. Preserve the separate UI/UX-only and post-merge classifiers.
- Update every workflow contract that previously asserted branch-specific write-denylist strings to assert the shared positive allowlist behavior instead.
- Keep this exact PR branch explicitly excluded from authenticated read-only `LIVE_DEMO_*` credential injection and route it through the minimal workflow-only QA lane.
- Keep this branch read-only; do not provide role credentials, session IDs, `LIVE_DEMO_*` values, or owner approval.

## Files expected

- `apps/web/src/lib/postponement-dedupe.mjs`
- `apps/web/src/lib/postponement-dedupe.d.mts`
- `apps/web/src/lib/session-utils.ts`
- `apps/web/scripts/teacher-postponement-triage.test.mjs`
- `apps/web/scripts/teacher-postponement-triage-contract.test.mjs`
- `apps/web/scripts/production-write-allowlist.mjs` (new)
- `apps/web/scripts/production-write-allowlist.test.mjs` (new)
- `apps/web/scripts/live-production-readiness.mjs` (public-only Home/Login checks at 390/1440: dynamic 8/12/16 prices, quick-access visibility without clicks, no public mascot/raw errors/auth)
- `apps/web/scripts/live-production-readiness-public-contract.test.mjs` (new)
- The public readiness audit records all non-read Supabase methods as forbidden mutations. The only allowed POST is the separately recorded `public_academy_plans` RPC, whose migration declares the SQL function `STABLE` and whose body is SELECT-only.
- `.github/workflows/live-production-role-mushaf.yml`
- Existing contract tests that currently bind the write gate to branch denylist strings, including `live-role-audit-contract.test.mjs`, `live-production-role-mushaf-workflow.test.mjs`, `wird-17-teacher-waiting-dark-contract.test.mjs`, `wird-14-28-natural-live-state-audit-contract.test.mjs`, `student-lesson-readiness-contract.test.mjs`, `single-active-pr-draft-guard.test.mjs`, `live-learning-route-focused-audit-contract.test.mjs`, `nusuk-internal-shell-contract.test.mjs`, and any additional exact hits found during inspection.

## Validation and acceptance

- Run focused dedupe tests, production-write allowlist tests, and the public-only post-deploy readiness contract first.
- Run the full `npm run check` and `npm run build`; preserve the fixed initial JS gzip cap of 210000 bytes exactly.
- On one final exact PR head require terminal SUCCESS for validate, GitGuardian Security Checks, live-production-qa, PR build and push build. SKIPPED is not PASS.
- Candidate visual evidence and production baseline must be reported separately.
- Obtain Boss's independent exact-head PASS before Ready or merge. Any new commit after PASS voids it.
- After merge verify mergeCommit/main/deployed `version.json`, delete the merged branch only after merge/deploy verification, then perform read-only live Home/Login checks at 390/1440.

## Dedupe responsibility boundary

- The shipped workspace query already orders postponement rows newest-first; `filterAndPrioritizePostponements` separately owns teacher inbox status ordering and malformed-timestamp placement. The canonical dedupe helper therefore preserves input order and only removes duplicate IDs/complete pending identity pairs. This retains the shipped runtime behavior while eliminating the second algorithm.

## Bundle-budget diagnosis

- The first build on the initial batch head measured `210133` gzip bytes against the unchanged `210000` cap, a 133-byte overage. The failure came from moving the previously inline shipped dedupe into a larger canonical helper and a forwarding wrapper; no other UI or bundle-budget file changed.
- Keep the canonical helper compact and use a direct typed re-export from `session-utils.ts`, removing the wrapper. Dedupe preserves incoming order; the database query and teacher triage prioritizer remain the sole ordering owners. Re-run the normal build and inspect its exact byte result; never raise the cap or weaken the check.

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

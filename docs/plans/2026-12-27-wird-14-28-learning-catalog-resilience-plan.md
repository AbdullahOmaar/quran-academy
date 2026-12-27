# Plan — WIRD-14/28 learning data-source resilience

Date: 2026-12-27
Base/main: `de293d71a52a0e23ed256a85648ca869d27d0e68`
Branch: `qa/wird-14-28-learning-catalog-resilience-2026-12-27`
Scope: one reproduced learning-route partial-failure defect; no owner-gated work.

## Inspection

- The 29-item ledger is 20 PROVEN / 7 PARTIAL / 2 BLOCKED. #06/#07/#11 remain owner-gated; #14/#28 are the eligible learning-state partials. Nusuk remains `not_signed_off`.
- Post-#415 natural audit is pinned to deployed SHA `de293d71a52a0e23ed256a85648ca869d27d0e68`: loading and empty observed; natural backend error `not_observed`; writes/deletes 0; blocked mutations, runtime errors and raw backend leaks all empty. No new evidence-only audit layer is planned.
- In `LearningModulesPage.tsx`, six independent sources are loaded with `Promise.allSettled`: contests, entries, audio, homework, reports, and audio-catalog options.
- Five failures are collected for the localized partial-load alert, but `optionsResult` only updates state on success. A rejected audio-catalog-options request is silently omitted from the failure list, so the shared retryable error state is not shown despite a failed learning source.
- Existing UI already has the approved mascot-backed accessible alert and a retry action. Reuse it; do not introduce a new visual system or raw exception copy.

## Changes

1. Add this plan before source changes.
2. Include audio-catalog-options rejection in the same partial-load failure aggregation while preserving all successfully loaded sections and current fallback metadata behavior.
3. Extend `learning-modules-resilient-load.test.mjs` to assert that every independent source, including catalog options, contributes to the retryable failure state.
4. Run the focused test, full `npm run check`, both builds, and workflow validation before pushing. Review the exact diff for no landing-page, pricing, schema, secrets, or production-data changes.

## UI and safety constraints

- Reuse current approved Wird loading/error/empty mascot components and existing copy.
- Keep all forms in their existing Bottom Sheet/page patterns: sheets remain above the visible bottom navigation and scroll internally; crowded forms stay pages.
- Keep admin-managed plan values dynamic and untouched.
- No raw backend exception text. No dormant feature activation; unavailable features remain designed `قريبًا`.
- No landing-page edits. Animated mascot remains internal only.
- No production writes/deletes, account/session changes, pricing edits, migrations, RLS/schema/secrets changes, or cleanup.
- Do not touch #200 or any owner-gated #06/#07/#11/#16/#25 work.

## Acceptance

- Focused resilience test proves all six independent sources are included in partial failure handling.
- Full validate, GitGuardian, two independent builds, and live-production-qa are SUCCESS on the exact same final PR head; SKIPPED is not success.
- Existing live QA remains read-only and catches runtime errors/raw backend leaks; no duplicate evidence archive is added.
- Merge immediately only after all five required checks are green on the exact head; verify merge, branch deletion, Cloudflare deployment and post-deploy version/role evidence.
- Keep 20/7/2 and Nusuk `not_signed_off` unless a distinct item meets its full acceptance criteria.

# Plan — WIRD-14/17/18/28 local failure and safe-state regression batch

Date: 2026-12-28
Base SHA: `807178a2c606ac6a403fa40513e65d53b7a2bef5`
Branch: `feat/wird-14-17-18-28-local-failure-regression-2026-12-28`

## Inspection and current evidence

- Verified `main` at 807178a2c606ac6a403fa40513e65d53b7a2bef5; the only open PR is deferred #200. No other branch/PR work is active.
- WIRD-14's six independent learning modules already use `Promise.allSettled`, preserve fulfilled results, and show one localized retryable message. `collectLearningLoadFailures` currently maps the six positional results and fails closed for missing positions, but ignores unexpected extra results.
- Student learning insights independently model plans, assessments, and recitation-error sources. Their UI already hides unavailable metrics instead of reporting zero and uses generic localized retry copy; tests currently exercise rejected-result state mapping but not the real Promise.allSettled aggregation boundary.
- WIRD-28 has existing loading/empty/error mascot component contracts and natural-state audit tooling. This batch will strengthen executable local failure-boundary tests only; it will not claim a natural production backend error was observed.
- WIRD-17 calendar recovery and WIRD-18 postponement gating / teacher metrics deduplication already exist in main. This batch will add regression assertions around real-session-only behavior, waiting-state safety, and the absence of fabricated links or write paths; no owner-controlled session lifecycle will be simulated.
- #06/#07/#11 remain owner-gated. #17/#18 remain PARTIAL absent the owner-provided real session and postponement authorization. The 29-item ledger remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. Nusuk remains `not_signed_off`.

## Planned changes

1. Add this plan as the first commit on the single branch.
2. Harden `collectLearningLoadFailures` so unexpected extra settled results are represented by a generic user-safe source label rather than silently ignored; preserve existing labels and fail-closed behavior.
3. Extend local Node tests to exercise actual `Promise.allSettled` outcomes for independent synthetic backend rejections, mixed successes, missing results, and unexpected additional sources. Assert that backend exception text never reaches user-facing messages.
4. Extend WIRD-17/18 regression coverage for the existing calendar next-real-session recovery, role-limited waiting states, postponement availability only with a real planned session, and no fabricated meeting links or mutations.
5. Append a dated evidence reconciliation to the 29-item ledger. Keep all four relevant rows PARTIAL and explicitly distinguish source read, local test, fixture, and live evidence.

## Validation and acceptance

- Focused tests: `learning-modules-resilient-load.test.mjs`, `student-learning-insights-load-state.test.mjs`, `wird-14-28-learning-state-closeout.test.mjs`, `wird-17-calendar-next-session-recovery.test.mjs`, `wird-17-teacher-waiting-dark-contract.test.mjs`, `wird-28-mascot-state-matrix-contract.test.mjs`, and postponement triage tests.
- Run full `npm run check`, both configured build paths, and the exact workflow validations available in CI. No local test/build success will be claimed until actually run.
- Required PR checks must all be SUCCESS on one identical final head: validate, GitGuardian, build #1, build #2, and live-production-qa. SKIPPED is not success. Merge only after all are green.
- Keep natural live audit read-only; do not use LIVE_DEMO session variables, create sessions, write production data, or perform cleanup.
- After any merge, verify exact merge SHA, branch deletion, Cloudflare deploy, `version.json`, and read-only live routes before calling it live-verified.

## Guardrails

- One branch and one Draft PR only; no direct main pushes. #200 remains untouched.
- No production writes/deletes, session creation, secrets, migrations, schema/RLS changes, pricing edits, or owner-gated work.
- Nusuk remains the ready UI/UX reference; existing Bottom Sheets, admin-managed dynamic pricing, fixed landing page, internal-only mascot animation, and designed dormant-feature states remain unchanged.

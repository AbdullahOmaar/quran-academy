# WIRD-14/28 — truthful student learning insight loading and recovery

Base/main: `c415284717309d8ac1914cc90e2f0ed4e2b2e17b`
Branch: `feat/wird-14-learning-insights-load-truth-2026-12-27`
One product branch and one PR. #200 remains deferred and untouched.

## Inspection findings

- The current `LearningLoopPanel` starts its read-only learning queries with empty arrays and renders `StudentLearningInsightsPanel` immediately. Before the requests settle, the student can see empty/zero metrics and 30 “not assessed” tiles that look like real settled data.
- `StudentLearningInsightsPanel` collapses both a missing academy timezone and any exception during derivation into the same “Waiting for academy time” state. That message can be false when the actual issue is malformed/unavailable learning data.
- The parent already loads student-scoped plans, days, assessments and errors with `Promise.allSettled`, preserves fulfilled sources, and offers a read-only retry. Reuse that loader and retry; do not create another data path.
- Existing `WirdMascot` loading/error poses and the shared design tokens are ready. No new visual language or mascot art is needed.
- WIRD-14 and WIRD-28 remain PARTIAL because natural backend error was not observed. This batch improves honest product loading/degraded/error behavior; it will not fabricate a backend error or claim those map items fully proven.

## Product change

1. Model the student learning-insights data lifecycle explicitly as loading, ready, partial, or unavailable.
2. Keep the panel in a designed loading state until the initial read settles; never present initial empty arrays as a completed zero-progress result.
3. On partial reads, retain successful data but label it clearly as partial and expose the existing safe retry action.
4. On a fully unavailable read, show the existing internal error mascot with generic, localized, non-technical copy and a retry action.
5. Distinguish missing academy timezone from derivation/data failure. Only the former may say “Waiting for academy time”; the latter must use a safe unavailable state.
6. Keep all reads student-scoped and read-only. No schema/RLS/RPC, account, session, assignment, assessment, attendance, homework, pricing, or production-data changes.

## UI and scope constraints

- Reuse the existing StudentLearningInsightsPanel, WirdMascot, semantic tokens, and existing role shell. No new navigation.
- Arabic/English, RTL/LTR, light/dark; validate 390px and 1440px.
- No forms are introduced. If a later edit form is needed, it must use the existing Bottom Sheet above the visible/pressable bottom bar with internal scroll; crowded flows remain pages.
- Nusuk remains the ready-made UI/UX reference; reuse existing approved patterns. Do not infer new tokens or claim parity sign-off.
- Dynamic admin-managed packages/prices remain untouched.
- Public landing remains untouched. Mascot remains inside the authenticated app only.
- Dormant features continue to use polite handled states, never raw error.message text.

## Files

- `apps/web/src/LearningLoopPanel.tsx`: explicit load-state lifecycle; pass safe state and retry callback.
- `apps/web/src/StudentLearningInsightsPanel.tsx`: loading/partial/unavailable/timezone states without conflation.
- `apps/web/scripts/student-learning-insights-load-state.test.mjs`: source/contract tests for lifecycle, no misleading zeros, safe copy, retry, and no raw diagnostics.
- This plan: record implementation, focused tests, exact-head CI and live results.

## Implementation update

- Added `resolveStudentInsightsLoadState` for the three critical read-only sources and wired loading/ready/partial/unavailable state through the existing parent loader.
- Student panel now shows the internal loading mascot before reads settle, safe retryable unavailable state on read/derivation failure, a partial-data warning when only some critical sources fail, and a distinct academy-timezone waiting state.
- Added focused helper/contract tests to `npm run check`.
- The first PR live-production-qa attempt was SKIPPED because the new branch was absent from the existing UI/UX-only selector. The same branch now has explicit PR/post-deploy read-only classification and production-write opt-out; no natural-error or demo-session audit was enabled.

## Acceptance and verification

- Before reads settle, the student panel shows a designed loading mascot/state and does not show “0”, “no plan”, or “not assessed” as settled values.
- Successful reads show the existing learning insights unchanged.
- Partial failures retain fulfilled data, clearly identify partial availability, and offer retry.
- Full failure and derivation failure show a safe, localized error state and retry; no backend error.message, SQLSTATE, PostgREST code, or stack text appears.
- Missing academy timezone remains its own accurate waiting state.
- Tests cover ready/loading/partial/unavailable/timezone states, retry callback, no raw error leak, and existing student scoping.
- Run focused Node contract tests, `npm run check`, `npm run build`, validate, GitGuardian, both build workflows, and live-production-qa on the exact PR head. SKIPPED is not SUCCESS.
- Live QA must stay read-only and verify student/teacher/admin role routes, learning routes, Bottom Sheets, dynamic plans, and home/login at 390/1440. No session/demo secrets are required for this batch.
- Merge only after every required check is SUCCESS on the exact latest head. Then verify Cloudflare deploy, post-merge build and live-filled-demo, exact deployed SHA/version/bundle, Home/Login and authenticated routes at 390/1440, then delete the merged branch.

## Non-goals

- No natural backend error injection or production response interception.
- No promotion of WIRD-14/WIRD-28 solely from fixture evidence.
- No session/demo variables, owner blockers #06/#07/#11, PR #200, landing page, prices, database schema/RLS/secrets, or production writes.

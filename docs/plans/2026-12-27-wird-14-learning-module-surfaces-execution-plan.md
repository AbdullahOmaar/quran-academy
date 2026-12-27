# Plan — WIRD-14 preserve student insights during retry

Date: 2026-12-27
Base/main SHA: `efa1eb777f5156980f3eb84cd970bf4c2e3b7855`
Branch: `feat/wird-14-learning-module-surfaces-2026-12-27`
Scope: keep successfully loaded student learning insights visible while retrying failed independent sources; retain the existing truthful loading/partial/unavailable model.

## Preflight inspection

- Current map is 20 PROVEN / 7 PARTIAL / 2 BLOCKED. #06/#07/#11 are owner-gated; #17/#18 require owner-controlled real-session inputs. This batch targets the owner-independent WIRD-14 student learning experience and does not claim to close any map item.
- #431 added explicit loading/ready/partial/unavailable classification and retains each fulfilled source when a sibling source rejects.
- A concrete UI regression remains: `LearningLoopPanel.refresh()` unconditionally sets the insight state to `loading` at the start of every refresh. The student panel then replaces its entire content with the initial loading view, even when this is a retry after partial success. Fulfilled data is held in React state but hidden until the retry settles, contradicting the partial-data continuity promise.
- Student panel retry is routed through the existing reload key; no new endpoint, RPC, schema, RLS, migration, or data write is needed.
- The existing student panel already renders approved-only juz evidence, daily Wird/streak, monthly recap, and repeated-error focus. Existing Nusuk-ready tokens/components and the current OS-223 Bottom Sheet remain unchanged.

## Product goal

1. Distinguish first load from refresh/retry. Only the initial request renders the blocking loading view.
2. During retry after a prior settled result, keep fulfilled insights visible and show a compact localized, accessible “updating” status.
3. Keep partial/unavailable messaging accurate after retry settles; preserve the last successful source data when another source fails.
4. If a retry turns a partial/unavailable state into ready, update normally. If it fails again, do not blank the successful data.
5. No raw backend error text; no optimistic zero values; no production writes.

## Files

- `apps/web/src/LearningLoopPanel.tsx`: track whether initial insights have settled and whether a refresh is in progress; do not revert to blocking loading after first settlement.
- `apps/web/src/StudentLearningInsightsPanel.tsx`: render a localized non-blocking refresh status while retaining existing metrics and partial-state notice.
- `apps/web/scripts/student-learning-insights-load-state.test.mjs`: add regression contracts for initial-only blocking loading and non-blocking retry status.
- This plan.

## Validation and acceptance

- Focused load-state and student insights contract tests.
- `npm run check` and `npm run build`.
- PR required checks on exact final head: validate, both independent builds, GitGuardian, live-production-qa — all SUCCESS; SKIPPED is not success.
- Live QA at 390/1440 must verify the student insights route remains visible during retry and that Bottom Sheet, role routes, no raw errors, and zero production writes remain intact.
- After merge: verify exact merge SHA, Cloudflare deploy, live version marker, home/login, authenticated role routes at 390/1440, then delete the merged branch.

## Guardrails

- No writes/deletes, cleanup, account/session/class creation, schema/RLS/RPC/secrets changes, or Supabase connector writes. No Allow once is needed for this UI-only change.
- #200 untouched. Landing page unchanged. Nusuk is the ready-made UI/UX reference; no redesign or parity sign-off.
- Bottom Sheets remain below the visible/pressable bottom bar with internal scrolling; crowded forms remain pages.
- Admin-managed package prices remain dynamic and untouched.
- Dormant features retain designed `قريبًا` states; no raw errors.

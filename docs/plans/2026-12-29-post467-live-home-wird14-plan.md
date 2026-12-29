# Plan — post-#467 exact production Home/Login proof + WIRD-14 evidence strengthening

Date: 2026-12-29
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `e54ac48d991f1bdf87d3ebb14ce502cc7dbc99aa`
Branch: `fix/wird-14-learning-catalog-options-resilience-2026-12-27`
PR: one Draft only; no Ready transition or self-merge.

## Inspection and current evidence

- PR #467 merged squash as `e54ac48d991f1bdf87d3ebb14ce502cc7dbc99aa`; this is the current main SHA.
- The existing 29-item ledger remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. PARTIAL: #06, #07, #11, #14, #17, #18, #28. BLOCKED: #16, #25. Nusuk remains `not_signed_off`.
- After excluding owner-bound #06/#07/#11, #14 (learning states) is the oldest partial candidate. Its acceptance requires naturally observed backend-error evidence on the authorized authenticated learning route matrix; local fixture errors, response interception, transport failures, or source-only tests do not satisfy it.
- Owner-controlled authenticated credentials/test identities are not approved for this batch. No `LIVE_DEMO_*` credentials, demo access, authentication, session creation, or error injection will be used. #17/#18 also require owner-designated real records; #28 shares the natural-error provenance limitation. No remaining partial item can be honestly promoted without an owner prerequisite.
- The prior stale branch plan `2026-12-27-wird-14-learning-catalog-options-resilience` proposed that audio-catalog-options failures were omitted from the partial-load aggregation. Inspection at current main `e54ac48d` disproves that old hypothesis: `LearningModulesPage.tsx` uses `Promise.allSettled` across all six sources and `collectLearningLoadFailures(results)`; the current regression suite covers all six independent rejections, mixed results, all-source rejection, missing results, and safe generic retry copy. Do not reintroduce or duplicate that fix.

## Goal

1. Capture post-#467 production Home and `/login` at 390px and 1440px, pinned to exact deployed SHA `e54ac48d...`.
2. Reconfirm approved hero, three dynamic admin-managed packages (8/12/16 sessions, $40/$55/$70, 12-session featured), no raw backend/runtime errors, visibility-only quick access (no clicks/auth), and zero production writes/deletes/Supabase mutations.
3. Strengthen the public live proof's error measurement by recording browser console errors and failing the strict post-#467 audit if any occur. Keep page errors and raw-body error checks.
4. Record why #14 cannot be promoted without authorized natural authenticated evidence. Preserve the 20/7/2 map and Nusuk status.

## Files

- `.github/workflows/live-production-role-mushaf.yml`: add a branch-scoped, read-only production Home/Login readiness step and exact-head artifact upload. It uses trusted PR base SHA, public origin only, and no credentials.
- `apps/web/scripts/live-production-readiness.mjs`: capture console errors; enforce zero console errors only when the explicit strict flag is set.
- `apps/web/scripts/live-production-readiness-public-contract.test.mjs`: regression assertions for strict console evidence and the production step's pinned SHA/no-auth contract.
- `docs/plans/2026-12-29-post467-live-home-wird14-plan.md`: this plan.
- `docs/evidence/2026-12-29-post467-live-home-wird14.md`: fill only from terminal exact-head CI artifacts and observed live output.

## Checks and acceptance

- Focused Node tests for public readiness and live workflow contracts.
- Full `npm run check` and both configured TypeScript build runs.
- Required PR checks: validate, GitGuardian Security Checks, build x2, live-production-qa, preview-eligibility; every required result SUCCESS on the same final head. SKIPPED is not PASS.
- Production artifact must show expectedSha = deployedSha = `e54ac48d...`, bundle HTTP 200, Home/Login screenshots at 390/1440, correct hero and package data, zero console/page errors, authentication none, productionWrites=0, productionDeletes=0, Supabase mutations=[].
- No natural authenticated WIRD-14 failure is claimed. #14 stays PARTIAL; map remains 20/7/2.
- After the Draft PR is fully green, provide exact-head bundle and stop for Boss judgment. No Ready, no self-merge, no production writes, no #200 activity.

## Guardrails

Read-only production only. No session creation, sign-in, account/password changes, data cleanup, schema/RLS/migration/secrets changes, pricing edits, UI/CSS/landing changes, public mascot, or Bottom Sheet changes. Keep all new workflow behavior branch-scoped and fail-closed.
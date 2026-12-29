# Plan — post-#468 live release proof and WIRD-17 safe evidence

Date: 2026-12-29
Repository: `AbdullahOmaar/quran-academy`
Base/main: `821e4f2faf04bf82472a9f27444e7a35eeb6ab9c`
Branch: `qa/post468-live-wird17-safe-evidence-2026-12-29`

## Goal
- Verify the post-#468 production release against exact main SHA `821e4f2faf04bf82472a9f27444e7a35eeb6ab9c`: version.json, Home and /login at 390×844 and 1440×1000, approved Arabic hero, admin-managed 8/12/16-session plans at 40/55/70 USD, three quick-access role buttons visible but never activated, strict console errors, authentication=none, and zero production mutations.
- Assess the oldest eligible partial after WIRD-14: WIRD-17. Keep PARTIAL unless natural, owner-authorized evidence meets its complete acceptance criteria.
- Strengthen workflow classification so this evidence-only PR is UI/UX-only on preview and exact post-merge resolution. Never enable authenticated credentials or production lifecycle steps.

## Preflight findings
- Owner reports #468 PASS on exact head 92d2dbc6 and squash merge `821e4f2faf04bf82472a9f27444e7a35eeb6ab9c`; GitHub open-PR search returned only owner-deferred #200, which is excluded.
- Main already contains the public readiness script and contract. It checks exact SHA convergence, approved hero, Home/Login at 390/1440, dynamic package prices, visibility-only quick access, raw errors, strict console errors when enabled, authentication=none, and zero production mutations.
- The live-production QA workflow runs the public readiness baseline for main-targeting PRs using the PR base SHA, not the candidate head.
- Direct live HTTP inspection from this execution environment failed at DNS resolution; web retrieval of /version.json was also unavailable. No live SHA match is claimed yet. The PR QA artifact must show expectedSha=deployedSha=`821e4f2faf04bf82472a9f27444e7a35eeb6ab9c`; an old deployment is not proof.
- WIRD-17 implementation already uses the existing role-scoped upcoming-session list. Focused tests cover student/teacher scope, saved title/date/time, no fabricated session or meeting link, timezone fail-closed behavior, and no mutation.
- The authenticated WIRD-17/18 audit requires owner-managed student/teacher credentials and an exact deployed bundle. WIRD-17 promotion also requires a real owner-assigned upcoming teacher session. This task forbids LIVE_DEMO auth/session activity; no authorized natural session is available here. Keep #17 PARTIAL. Do not create/reuse sessions, authenticate, inject errors, or claim fixture state as natural proof.
- #18 is not the oldest eligible item and is not changed. #06/#07/#11 remain owner-gated. Map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. Nusuk remains not_signed_off.

## Planned files
1. This plan, committed first.
2. `.github/workflows/live-production-role-mushaf.yml`: add only this exact QA branch to the merged-PR UI/UX-only resolver and exact post-deploy UI/UX-only classification. Do not enable wird17_18_readonly, auth, credentials, or lifecycle/write flags.
3. `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs`: assert this branch stays UI/UX-only for PR and exact merge resolution, is excluded from auth approval, receives no LIVE_DEMO credentials, and does not activate WIRD-17/18 evidence selectors.
4. `docs/evidence/post468-live-public-and-wird17-disposition-2026-12-29.md`: add only after inspecting exact-head workflow artifacts; record observed exact SHA/bundle and viewport/price/quick-access/console/mutation evidence, or the precise blocked reason.

## Explicit exclusions
No UI/CSS/landing/Bottom Sheet/mascot/pricing/business-logic changes; no schema/RLS/migration/secrets; no production data, sessions, authentication, account changes, writes, deletes, cleanup, class creation/reuse, or injected failures. No map promotion without complete evidence. #200 untouched. Nusuk remains not_signed_off.

## Validation and acceptance
- Plan is the first branch commit.
- Run focused contract tests, complete npm run check, and build via CI.
- Required PR checks must all be SUCCESS on the same exact final head: validate, both builds, live-production-qa, GitGuardian, and applicable preview eligibility. SKIPPED is never PASS.
- Public live artifact must prove exact version.json SHA and bundle; Home/Login at both widths; exact hero and prices; three visible unclicked role buttons; strict consoleErrors=[]; authentication=none; productionWrites=0; productionDeletes=0; no Supabase mutations. If production has not converged to `821e4f2faf04bf82472a9f27444e7a35eeb6ab9c`, do not claim proof.
- Add exact-head artifact/check references in a PR comment after final head and checks are fixed.
- Stop at Boss judgment. Do not mark Ready or self-merge.

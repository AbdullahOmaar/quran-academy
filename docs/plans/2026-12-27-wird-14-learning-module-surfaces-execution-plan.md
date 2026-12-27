# Plan — WIRD-14 learning-module form surfaces

Date: 2026-12-27
Base/main SHA: `efa1eb777f5156980f3eb84cd970bf4c2e3b7855`
Branch: `feat/wird-14-learning-module-surfaces-2026-12-27`
Scope: correct the remaining learning-module form surfaces using the established OS-223 disclosure contract, and ensure the existing live matrix actually expands the learning cards before inspecting forms.

## Preflight inspection

- The canonical 29-item map is 20 PROVEN / 7 PARTIAL / 2 BLOCKED. The owner-independent application UX portion of WIRD-14 is eligible; #06/#07/#11 and owner-controlled live-session gates are not dependencies. This batch does not claim to close any evidence-map item.
- Existing `LearningModulesPage.tsx` includes contest, recitation-audio, homework, and report disclosures. Homework surfaces already use the standard OS-223 presentation; the contest lifecycle and audio/report surfaces require a complete audit and consistent classification.
- Existing OS-223 CSS already implements a fixed sheet above the persistent mobile navigation, internal form scrolling, and a page presentation for crowded forms. Reuse it; do not introduce a new design system.
- Learning cards are collapsed by default. The current role Bottom Sheet matrix must expand those existing cards before scanning visible disclosures, otherwise its route scan can miss the forms.
- Reuse the current Nusuk-ready app components/tokens and keep `parityStatus=not_signed_off`.

## Product goal

Make every learning-module disclosure explicit and safe:
1. Compact creation, review, cancel, and confirmation forms use `data-os223-presentation="sheet"`.
2. The crowded nine-control recitation editor uses `data-os223-presentation="page"`.
3. Every sheet remains above the visible/pressable bottom navigation at 390px and scrolls internally; desktop surfaces remain viewport-bounded.
4. Extend existing source contracts and the existing role matrix to prove all learning cards are expanded and all disclosures are inspected at 390/1440, without submitting forms.
5. Preserve localized, designed unavailable/coming-soon states; never render raw backend exceptions.

## Files

- `apps/web/src/LearningModulesPage.tsx`
- `apps/web/scripts/smoke-check.mjs`
- `apps/web/scripts/learning-module-role-scope.test.mjs`
- `apps/web/scripts/role-bottom-sheet-matrix.mjs`
- `apps/web/scripts/role-bottom-sheet-matrix-contract.test.mjs`
- This plan.

## Validation and acceptance

- Add focused regression assertions for complete disclosure classification, the crowded audio page presentation, and the existing completion panel surface.
- Add matrix-contract assertions for expanding learning cards before inspecting disclosures.
- Run focused tests, `npm run check`, and `npm run build`; do not weaken existing assertions.
- Required PR gates on the exact final head: validate, both independent builds, GitGuardian, and live-production-qa — all SUCCESS; SKIPPED is not success.
- Live QA must inspect student/teacher/admin learning routes at 390 and 1440, preserve bottom navigation and internal sheet scrolling, avoid submitting forms, and report zero runtime errors/raw backend leaks/production writes.
- After merge, verify exact merge SHA, automatic Cloudflare deploy, live `version.json`, home/login, and authenticated role surfaces at 390/1440 before deleting the branch.

## Fixed guardrails

- #200 untouched; no production writes/deletes, cleanup, account/session/class creation, schema/RLS/RPC/secrets changes, or Supabase writes.
- No Allow once is needed for this UI-only batch; do not request broader access.
- Nusuk is the ready-made reference, not a from-scratch redesign; no parity sign-off.
- All compact forms remain Bottom Sheets from beneath the visible bottom bar, with internal scrolling; crowded form stays a page.
- Dynamic admin packages remain sourced from the admin-managed catalogue and are not edited.
- Public landing page remains unchanged.
- Dormant features keep designed `قريبًا` states; no raw errors.

# Plan — WIRD-14/28 learning refresh and mascot continuity

Date: 2026-12-27
Base/main SHA: `d5a93afcd86975911e20475d91de4b36382f99cd`
Branch: `feat/wird-14-28-learning-refresh-mascot-continuity-2026-12-27`
Scope: one user-facing learning-route resilience batch covering WIRD-14 retry continuity and WIRD-28 lazy mascot state continuity.

## Pre-implementation inspection

- The current canonical map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. The remaining partials are #06, #07, #11, #14, #17, #18, and #28. #06/#07/#11 are owner-gated; #17/#18 require owner-controlled existing live records. This batch touches only the owner-independent #14/#28 experience and does not claim either map item is closed.
- #431 and #432 already made student learning insights truthful and preserved its visible data during retry. Do not repeat or rewrite those changes.
- `LearningModulesPage.refresh()` still sets the page-level loading flag and clears the current partial/error notice on every refresh, including post-action refreshes. Successful section data remains in component state, but the user loses the previous partial warning and sees the initial-load banner while the new six-source read is pending.
- The six learning reads are independent and use `Promise.allSettled`; successful sections are updated separately and failures are summarized by the existing localized generic alert. Preserve that behavior and never expose exception text.
- `WirdMascotSlot` lazy-loads the approved mascot component. Its Suspense fallback is a generic 112×112 blank span without the requested variant class or footprint. Actual student/teacher/loading/empty/error/achievement variants have different dimensions, so the fallback can create a transient layout shift and loses the state-specific footprint while the mascot chunk loads.
- The current mascot artwork, layered component, motion rules, and reduced-motion handling are already approved. Reuse them; do not redraw or replace the mascot.
- Existing short learning forms already use the shared Bottom Sheet presentation. Preserve the bottom navigation, internal sheet scrolling, and page presentation for crowded forms.
- No API, schema, RLS, migration, environment, pricing, package, account, session, or production-data change is needed. No demo-session variables or production writes are required.

## Product outcome

1. Make the learning page block only on its first load. On later refreshes, retain all previously loaded sections and the current partial/error notice while showing a compact localized, accessible updating status.
2. Replace the old partial/error notice only when the refresh settles: clear it after a fully successful read, keep the generic partial notice when any independent source fails, and keep the generic unavailable notice if auth/session preparation fails.
3. Keep retry controls disabled while either the initial load or a refresh is active. Do not blank successful sections, fabricate zero values, or show raw backend errors.
4. Give the lazy mascot fallback the correct variant-specific footprint and stable layout dimensions while the approved mascot chunk loads. Keep it decorative/aria-hidden and do not misclassify the placeholder as a fully rendered mascot in natural-state evidence.

## Files and changes

- `apps/web/src/LearningModulesPage.tsx`: add settled/refreshing state; initial-only blocking load; preserve the prior alert during retry; show localized nonblocking refresh status; clear/replace notices only after results settle.
- `apps/web/src/WirdMascotSlot.tsx`: render a variant-aware fallback placeholder with dimensions matching the approved mascot variants.
- `apps/web/src/WirdRoleHero.tsx` and `apps/web/src/LearningModulesPage.tsx`: identify the existing hero/loading/error contexts so the fallback can reserve their dimensions before the lazy stylesheet is available.
- Fallback geometry is inline and responsive (`clamp`) to avoid adding initial CSS bytes; no separate stylesheet, new artwork, motion, palette, or design system.
- `apps/web/scripts/learning-modules-resilient-load.test.mjs`: cover initial-only blocking loading, retry continuity, preservation of the prior alert/data, all six independent source failures, and no raw exception leakage.
- `apps/web/scripts/wird-14-28-learning-state-closeout.test.mjs`: cover variant-specific responsive lazy fallback dimensions and ensure it is not reported as a rendered mascot.
- `.github/workflows/live-production-role-mushaf.yml`: route this exact product branch through the existing read-only PR and post-deploy UI/UX checks; explicitly keep it excluded from production-write mode. Do not add a new workflow or evidence-only PR.
- This plan, updated with exact implementation and validation results.

## CI root-cause correction

- First exact-head builds failed only at the existing WIRD-068 bundle budget: initial CSS gzip was 40,831 bytes against the fixed 40,650-byte limit (181 bytes over). TypeScript and Vite transformation/rendering completed.
- The first fallback stylesheet was removed; dimensions use inline responsive geometry so the initial CSS budget remains unchanged. The follow-up push build then measured initial JavaScript gzip at 210,141 bytes against the fixed 210,000-byte budget (141 bytes over), so the fallback sizing implementation was compacted without changing the budget.

## Validation and acceptance

- Focused learning-load and mascot-state contract tests, then `npm run check` and `npm run build`.
- On the exact final PR head: validate, GitGuardian, both independent builds, and live-production-qa must all be SUCCESS. SKIPPED is not PASS.
- Read-only live checks must cover existing role routes and the affected learning page at 390px and 1440px, with no raw errors, horizontal overflow, or production writes. No artificial backend failure or demo/session fixture may be presented as natural production evidence.
- Confirm existing Bottom Sheet behavior, dynamic admin-managed packages/prices, and polite dormant-feature states remain unchanged.
- After merge: verify the exact Cloudflare deployment SHA/version marker, Home/Login, and 390/1440 role/learning route results; delete the branch only after merge is confirmed.
- Keep the map at 20/7/2 and Nusuk at `not_signed_off`. #200 remains deferred and untouched.

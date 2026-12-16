# Bottom Sheet standardization — 2026-12-16

**Repository:** AbdullahOmaar/quran-academy  
**Execution branch:** `feat/wird-audio-catalog-player-batch` (reuse the sole open branch/PR #185; do not create another branch)  
**Baseline inspected:** `bfa76d4820a3b655a31fec3f75e7a61f49ddca26`

## Goal
Standardize every existing Bottom Sheet so it sizes to content up to a bounded maximum, scrolls internally, rises from below the persistent mobile bottom navigation, and never covers or hides that navigation. Preserve the existing full-page presentation for crowded forms.

## Findings
- Shared disclosure forms are promoted by `FormPresentationPolicy` in `apps/web/src/main.tsx` to either `sheet` or `page`.
- Shared form sheets currently use a viewport-filling fixed wrapper; a later rule hides `.mobile-bottom-nav` for every open form.
- The profile editor uses `.profile-edit-bottom-sheet` and its own backdrop; its fixed layer is now portaled outside the route shell.
- Teacher attendance/recitation sheets also portal outside route ancestors; their mobile backdrop is separately constrained above the nav.
- Teacher quick attendance/recitation surfaces use `.lesson-bottom-sheet`.
- The admin notification popover was still pinned to the top of the mobile viewport (`inset:64px 0 auto`) and was not included in the original sheet visual matrix; it must follow the same bottom-navigation clearance contract.
- Existing bottom-sheet contract checks encode the old full-screen/hide-navigation behavior and need to assert the new shared contract instead.

## Files
- Add `apps/web/src/bottom-sheet-standard.css`, imported after the existing stylesheets so it is the single final override for shared, profile, lesson and notification surfaces.
- Update `apps/web/src/main.tsx` only to load the standard stylesheet.
- Update `apps/web/src/App.tsx` to portal profile and lesson sheets to `document.body`, preventing transformed route ancestors from redefining fixed-position geometry.
- Update `apps/web/scripts/bottom-sheet-contract.test.mjs` to assert bounded content sizing, internal scrolling, persistent nav clearance/stacking, profile, lesson and admin notification coverage, safe areas, reduced motion, and preservation of crowded full-page forms.
- Add a 390px Playwright visual check and wire it into the existing web CI workflow if its existing preview/test lifecycle supports it without new infrastructure.

## Acceptance
- Mobile sheet maximum height is 80dvh and also constrained by the space above the fixed bottom navigation.
- Short sheets remain content-height; long content scrolls inside the sheet.
- The bottom navigation remains visible, hit-testable, and below the sheet; the sheet/backdrop end at the navigation's top edge.
- Profile, lesson and admin notification surfaces use the same bottom-navigation clearance; notifications are full-width and internally scrollable.
- Crowded forms remain full-page and may retain their dedicated full-page navigation behavior.
- Build, full `npm run check`, Playwright screenshot at 390px, CI on the exact final head, merge, production deployment and live 390px screenshot/geometry verification.

## Execution
One writer and one branch until PR #185 is merged and closed. Do not open another branch. Do not claim CI/build/deployment/live evidence unless each is observed on the exact relevant SHA.

# OS-223 mobile Bottom Sheet navigation hit-test — execution plan

Date: 2026-12-16
Repository: `AbdullahOmaar/quran-academy`
Branch: `fix/os223-mobile-nav-hit-test-2026-12-16`
Base: current main after PR #193.

## Goal

Keep the persistent mobile bottom navigation visible and hit-testable while an admin Bottom Sheet is internally scrolled to its maximum scroll position.

## Confirmed live failure

Post-merge workflow `49775097324` now successfully matched the production bundle `/assets/index-o9Bb1Xpr.js` and reached the actual scroll test. At 390px the sheet form had `scrollHeight=800`, `clientHeight=611`, and positive `scrollTop=189`; the nav was visible but `navReceivesHitAfterScroll=false`. The failure is therefore in hit-testing/layering, not bundle selection or absence of scroll overflow.

## Proposed fix

- Raise the persistent mobile navigation above the shared sheet/backdrop layer only while a Bottom Sheet is open; keep its normal stacking order otherwise so drawer interactions remain unchanged.
- Add a source-contract assertion that the elevated nav rule is scoped to the open-sheet state.
- Enrich live failure evidence with the exact element hit at the nav center and geometry after scroll, so any remaining overlay is diagnosable.

## Files

1. `apps/web/src/bottom-sheet-standard.css` — mobile nav stacking level.
2. `apps/web/scripts/bottom-sheet-contract.test.mjs` — regression assertion.
3. `apps/web/scripts/live-home-390.mjs` — diagnostic target evidence for the hit-test.

## Checks

- `npm run build`.
- Full `npm run check`.
- 390px Bottom Sheet visual geometry.
- Exact-head post-deploy workflow on the deployed production bundle, including positive internal scroll and a successful bottom-nav hit test.

## Acceptance

- Bottom Sheet remains full width, content is internally scrollable, and the sheet bottom aligns with the nav top.
- Bottom navigation stays visible and receives hit-testing before and after the form scrolls.
- No pricing, admin plan data, database, auth, or secret changes.
- Do not weaken or skip the live scroll assertion.

## Execution boundary

One branch and one PR until merge and closure.

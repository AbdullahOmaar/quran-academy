# OS-223 production Bottom Sheet / navigation hit-test follow-up

Date: 2026-12-16
Repository: `AbdullahOmaar/quran-academy`
Branch: `fix/os223-live-nav-hit-test-followup-2026-12-16`
Base: merged PR #194, `48210df5a145d9c2315fc4d682057b84a4ed4de2`

## Production evidence

The main-branch post-merge run verified the exact deployed bundle `/assets/index-CZxXtC25.js` and the production page returned HTTP 200. The live 390px admin Bottom Sheet then failed only the post-scroll navigation hit-test:
- viewport: 390x844
- sheet: top 118.01, bottom 777.19, height 659.19 (max allowed 675.2)
- internal form scroll: 189px (working)
- bottom nav: top 776, bottom 844 (visible)
- before scroll: nav receives center-point hit
- after scroll: center-point hit resolves to a textarea at y790.9, so the sheet content intercepts the nav hit area

This is a real production-only stacking/hit-test failure; local preview checks are not sufficient.

## Single corrective plan

1. Keep the shared sheet content-sized, capped at 80dvh, internally scrollable, and bottom-anchored above the nav.
2. Make the body-portaled mobile nav an explicit top interaction layer while a sheet is open: fixed positioning, pointer events enabled, and a stacking level safely above sheet surfaces.
3. Keep the drawer-open exception from PR #194: when the mobile drawer is open, the nav yields its hit area to the drawer.
4. Extend the live probe to record computed nav positioning/z-index/pointer events and the ordered elements under the nav center before/after scroll.
5. Run full build/check, local 390px shared-sheet visual suite, then merge only on green. The main push must run the production live admin sheet + notification popover checks again.

## Acceptance

- At 390px, the sheet height is at most 80% of viewport height.
- The form scrolls internally by a positive amount.
- After scrolling to the bottom, the nav remains visible and the nav center receives the hit.
- Notification panel is compact, bell-anchored, and does not overlap nav.
- Exact production bundle parity and post-merge live 390px checks pass.

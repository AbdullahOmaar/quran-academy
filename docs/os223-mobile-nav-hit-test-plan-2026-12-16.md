# OS-223 shared mobile Bottom Sheet height and navigation contract

Date: 2026-12-16
Repository: `AbdullahOmaar/quran-academy`
Branch: `fix/os223-mobile-nav-hit-test-2026-12-16`
Base: main after PR #193.

## Owner visual feedback

The live student "طلب تأجيل حصة" form occupied almost the entire viewport. Root cause: `FormPresentationPolicy` classified any form with five controls as a full page. The postponement form has five controls (session, date, time, reason, submit), so the intended sheet CSS was bypassed.

## Plan and implementation

1. Raise the full-page threshold from five to seven controls. Five-field workflows remain sheets; genuinely crowded forms (seven or more controls) keep the dedicated full-page presentation.
2. Keep the shared sheet full-width, content-sized, capped at 80dvh, internally scrollable, and bottom-anchored immediately above the persistent mobile navigation.
3. Keep the nav's stable shell stacking level. The sheet and backdrop stop at the nav's top edge; do not elevate the nav over unrelated drawer controls.
4. Extend the live 390px assertion to fail if the sheet exceeds 80% of the viewport, if internal scrolling does not move, or if the nav is hidden/not hit-testable at the bottom edge.
5. Preserve actual production-bundle parity and the existing admin live-sheet test.

## Acceptance

- Five-control postponement workflow is classified as a sheet, not a full-page editor.
- The sheet is no taller than 80dvh and its content scrolls internally.
- The sheet bottom aligns with the nav top; the nav remains visible and receives pointer hits.
- Forms with seven or more controls can still use the full-page surface.
- No pricing, data, auth, secrets, or database changes.

## Verification

- Full `npm run build` and `npm run check`.
- 390px browser journey and deployed live visual/geometry verification on the exact production bundle.


## Additional root cause from the full 390px journey

The first full-suite run after the sheet/nav changes exposed a separate overlay collision: the persistent bottom navigation (z-index 1400) correctly sits above Bottom Sheets, but the mobile drawer remained at z-index 70. When the drawer's logout control was positioned behind the navigation, Playwright confirmed the nav intercepted pointer events. This is not a Bottom Sheet defect and must not be solved by lowering the nav.

### Corrective plan

- Keep the mobile navigation at z-index 1400 above sheets.
- Raise the open drawer to z-index 1600 and its scrim to 1590, so drawer actions remain reachable while the drawer is open.
- Add a contract assertion for this stacking order and rerun the full 390px student/teacher/admin journey.


## Stacking-context correction

The first correction raised the drawer's own z-index but the 390px journey still showed the body-portaled bottom nav intercepting the logout button. The app root/animated drawer stacking context prevents relying on a larger child z-index alone. The robust rule is state-scoped: keep nav z-index 1400 normally (above sheets), but lower it to 60 only while `#academy-drawer.sidebar.open`; the drawer and scrim remain at 70/65. This preserves the required sheet/nav order and restores drawer hit-testing.

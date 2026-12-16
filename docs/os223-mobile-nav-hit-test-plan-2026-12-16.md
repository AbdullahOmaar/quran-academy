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

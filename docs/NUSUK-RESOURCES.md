# NUSUK-RESOURCES — visual reference for Wird internal UI

Date: 2026-12-20
Scope: authenticated student, teacher, admin and chat screens only. The approved public landing page is excluded.

## Primary case studies
- Jorge Rabasco — https://www.jorgerabasco.es/work/nusuk
- Michele Sabty — https://www.michelesabty.com/work-nusuk

The original embedded case-study images are captured unchanged by the PR visual workflow in `apps/web/artifacts/nusuk-reference-comparison/`. The most useful screen comparison is Michele Sabty's `michele-05.png`: it shows the original light homepage, a wireframe, an early dark UI and the final dark UX/UI screen. Use the fourth phone as the final dark-theme visual reference; use the first phone as the light/original home reference. The surrounding portfolio page chrome is not part of the app palette.

## Pixel-sampled UI reference
Samples were taken from the embedded final-screen image, which is a downscaled/compressed case-study image; treat them as visual reference samples, not original Figma token exports.

| Use | Reference value | Evidence |
|---|---|---|
| Dark page / persistent nav canvas | `#1A1E22` | Flat screen and bottom-navigation area in final dark phone |
| Dark service/card surface | `#3C4044` | Dominant neutral surface in the final dark service card |
| Dark raised surface | `#484C50` | Lighter raised card/control surface |
| Dark primary text | `#F8F6F0` | White/off-white UI copy |
| Dark secondary text | `#C8CBCC` | Secondary labels; maintain WCAG contrast |
| Dark gold icon/selection | `#C8A070` | Top-bar/icon and sand-gold accents |
| Light page | `#FEFBF7` | Warm cream brand surface, very close to the sampled `#FCFCFC` light screenshot |
| Light card | `#FFFFFF` | White card surfaces in the original light home |
| Light primary text | `#1B211C` | Dark readable copy |
| Light accent | `#B9955B` | Restrained gold for selected/icon details |
| Sand highlight | `#F3E0BF` | Warm selected surface |

The public icon-palette reference also lists `#0C0D0C`, `#FEFBF7`, `#F3E0BF`, and `#E8CB99` (https://appicongallery.com/en/icon/10966). This is an icon/brand palette, not a complete UI surface specification. In particular, do **not** use `#0C0D0C` as the entire dark application canvas: the actual final Nusuk screen sample is a lighter charcoal `#1A1E22`.

## Visual comparison and deltas
Reference: Michele Sabty `michele-05.png`, final dark phone and original light phone.
Wird baseline: `live-role-screen-matrix/student-mobile-390-00.png` in the previous QA artifact.

1. The first internal dark palette attempt used a near-black canvas `#0C0D0C` and card `#1F2421`. This was too black and too close in luminance; the final reference uses a charcoal canvas with visibly lifted neutral cards. Corrected to `#1A1E22` canvas and `#3C4044` cards.
2. The dark theme must keep card text white/off-white and secondary labels readable; gold belongs on selected icons/indicators, not as a page background.
3. The light theme uses a warm near-white canvas, white cards, dark text and restrained sand/gold. It must never inherit the dark theme's pale text.
4. The app bar now uses the real profile photo, outline bell with one small gold unread dot, and translation icon. The unread count remains in the accessible label rather than a red numeric badge.
5. The active bottom-nav item uses a sand/gold treatment; the dark bar remains charcoal and the four role destinations remain persistent.
6. Wird keeps academy-specific content. Match Nusuk's hierarchy rather than copying Hajj wording: one clear next-class hero/primary action, compact secondary service cards, consistent icon alignment, spacing and readable typography.

## Acceptance checks
- Capture the same student home/dashboard type at 390px in both themes beside the reference screen.
- Capture all visible student, teacher and admin routes plus chat at 390px and 1440px.
- Dark: canvas `#1A1E22`, cards visibly lifted charcoal, white primary text, readable secondary text, gold icon/selected accents; no white cards.
- Light: warm cream page, white cards, dark primary text, no dark cards.
- Every visible text sample in a card must meet 4.5:1 contrast; do not weaken the check to get a pass.
- App bar and bottom navigation must preserve their Nusuk-style icon/selection treatment.
- Public landing/home remains unchanged.

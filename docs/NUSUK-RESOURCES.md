# NUSUK-RESOURCES — visual reference for Wird internal UI

Date: 2026-12-20
Scope: authenticated student, teacher, admin and chat screens only. The approved public landing page is excluded.

## Current official product references
- Apple App Store — Ministry of Hajj and Umrah: https://apps.apple.com/us/app/nusuk-%D9%86%D8%B3%D9%83/id6469515422
- Google Play — Ministry of Hajj and Umra: https://play.google.com/store/apps/details?id=com.moh.nusukapp
- Official store screenshots are captured unchanged by `apps/web/scripts/capture-nusuk-reference-assets.mjs` as `app-store-*` and `google-play-*`. These show current shipped product/brand visuals.

## Primary case studies
- Jorge Rabasco — https://www.jorgerabasco.es/work/nusuk (his page identifies him as Lead Product Designer for Nusuk, 2023, and describes the experience/visual identity/design-system work).
- Michele Sabty — https://www.michelesabty.com/work-nusuk (AKQA Experience Designer case study; includes research, journey maps, and before/after UI screens).

The original embedded case-study images are captured unchanged by the PR visual workflow in `apps/web/artifacts/nusuk-reference-comparison/`. The most useful screen comparison is Michele Sabty's `michele-05.png`: it shows the original light homepage, a wireframe, an early dark UI and the final dark UX/UI screen. Use the fourth phone as the final dark-theme visual reference; use the first phone as the light/original home reference. The surrounding portfolio page chrome is not part of the app palette.

## Pixel-sampled UI reference
The Michele case-study images are downscaled/compressed portfolio exports, not original Figma token exports. Use them to understand hierarchy, tone, and interaction. The current implementation targets below are the owner's measured 390px values, not claims that every hex was extracted from the compressed case-study crop.

| Use | Reference value | Evidence |
|---|---|---|
| Dark page / persistent nav canvas | `#1A1D22` | Owner's measured 390px acceptance target; the compressed Michele case-study crop sampled one channel lighter at `#1A1E22` |
| Dark service/card surface | `#23262B` | Owner's measured 390px acceptance target |
| Dark raised surface | `#2A2B2D` | Owner's measured 390px acceptance target |
| Dark primary text | `#F8F6F0` | White/off-white UI copy |
| Dark secondary text | `#C8CBCC` | Secondary labels; maintain WCAG contrast |
| Dark gold icon/selection | `#B49264` | Owner's measured gold accent |
| Light page / soft surface | `#FEEDCD` / `#FFEFD1` | Owner's measured cream page and soft-surface targets |
| Light card | `#FFFFFF` | White card surfaces |
| Light primary text | `#252729` | Dark readable copy |
| Light accent | `#B49264` | Restrained gold for selected/icon details |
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


## Owner measurement override — 2026-12-20

The values above are the current acceptance targets supplied by the owner from the 390px reference measurements. They supersede the earlier internal implementation's use of `#3C4044` / `#484C50` dark cards and `#C8A070` gold. Those older values were sampled from a compressed portfolio case-study crop and remain historical evidence only; do not use them as the current implementation target.

Required geometry at 390px: 20px page side padding, 12px card gap, 20px hero card radius/padding, 16px regular card radius/padding, 32–36px gold line icons with ~1.5px stroke, 44–48px pill primary buttons with 24px horizontal padding and 16px medium text, 40px profile avatar, 40–44px app-bar touch targets, 56px app bar, 64px bottom bar plus safe-area inset, 24px navigation icons and 12px labels. Type targets: 28–32px hero, 20px card title, 18px section, 15–16px body, 13–14px secondary. The dot indicator is 8px with gold active state.

The authenticated route audit now records computed geometry and captures a three-panel 390px comparison (Michele reference crop / live production baseline / PR candidate) for each matched route in light and dark. It also captures separate 1440px route evidence. A successful comparison run must be inspected before claiming parity; a green script alone is not a match claim.


## Light-surface correction — 2026-12-22

The earlier owner-measured cream target (`#FEEDCD` / `#FFEFD1`) is superseded for the current UI/UX review by the captured Nusuk light reference. The reference screenshot shows a near-white page (`#FDFDFD`), neutral raised surfaces (`#F7F5F0`), and subtle borders (`#E8E2D8`). Use these values for the authenticated internal light shell and persistent navigation. Keep the charcoal dark palette (`#1A1D22`, `#23262B`, `#2A2B2D`) and gold accent (`#B49264`) unchanged. This is a dated correction based on the current screenshot comparison; it does not claim complete Nusuk parity.

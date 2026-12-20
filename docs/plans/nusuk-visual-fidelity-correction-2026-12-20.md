# Nusuk visual fidelity correction — owner-directed plan
Date: 2026-12-20
Base: main @ 0074ac5283b3823d2945c722a4e2ae5d6270a5a3
Working branch: `fix/live-plans-postdeploy-qa-2026-12-20` (existing sole open writer/PR #307)
Status: plan and baseline comparison only; no visual application code changed in this addendum.

## Owner direction
The owner rejects the current dark student UI as Nusuk-matched. Stop describing the current implementation as Nusuk fidelity. Match the source visual language, including distinct light and dark surfaces, typography hierarchy, card treatment, spacing, icon family, app bar, and bottom navigation. Public landing/home is frozen.

## Sources reviewed directly
- Jorge Rabasco, Lead Product Designer case study (2023): https://www.jorgerabasco.es/work/nusuk
- Michele Sabty, Experience Designer case study (June 2023–January 2024): https://www.michelesabty.com/work-nusuk
- Current official Nusuk app listing/screenshots: https://play.google.com/store/apps/details?id=com.moh.nusukapp (updated 14 Dec 2026)
- Official Nusuk product imagery: https://alharamain.gov.sa/public/?page=nusuk-en
- Light-theme interface reference image: https://hajjumrahplanner.com/wp-content/uploads/2023/10/rawdah-permit-home.jpg
- Current official dark-theme interface image: https://alharamain.gov.sa/public/photos/46244331.png
- Public Nusuk palette reference (icon palette only, not asserted as the complete UI palette): https://appicongallery.com/en/icon/10966

The case studies describe a connected identity and design language across app/web, with reusable core UI components, patterns, guidelines, accessibility and localization. Michele's reflection explicitly warns that implementation can diverge from the design vision without close design/development validation. Jorge describes the visual identity as culturally grounded and system-wide; this is not a license to approximate from memory.

## Reference palette evidence and limits
The public icon-palette reference exposes:
- near-black: `#0C0D0C`
- warm off-white: `#FEFBF7`
- sand/gold: `#F3E0BF`, `#E8CB99`

These are measured/published icon palette values, not proof that every application surface uses those exact values. For UI surface tokens, use actual screen imagery and validate sampled pixels before calling them exact. Do not copy portfolio-site chrome colors.

## 390px baseline comparison (captured existing app artifact)
Baseline source: PR #307 prior workflow artifact `live-role-screen-matrix/student-mobile-390-00.png` (390×844, light theme, demo UI only; not authenticated-user proof).
Observed in current Wird screenshot:
1. Warm near-white page and white cards with dark-green headings: directionally compatible with light mode, but the hierarchy is over-stacked and card content density/spacing differs from Nusuk's compact service-led groupings.
2. Current app-bar includes profile, notification with red unread count, and language glyph; owner requires the restrained outline bell/gold dot and translation glyph pattern. No visible exact match is proven yet.
3. Current bottom bar has pale green active tile and four role destinations; Nusuk's reference uses a consistent thin outline icon family and restrained gold active treatment. Exact icon weight/spacing comparison still needs source image capture.
4. This screenshot is LIGHT mode. It does not prove dark-mode quality and must not be used to claim dark-mode acceptance.

Observed in the official Nusuk dark dashboard image:
1. Screen and card surfaces are both dark charcoal/graphite; card boundaries are subtle but visible.
2. Primary copy is bright, readable white/off-white; secondary copy remains readable.
3. Gold is reserved for selected icons, small indicators, and purposeful highlights; it is not used as a large page background.
4. Service cards use consistent icon/text alignment and compact spacing; persistent bottom navigation uses a consistent icon family.

Known implementation mismatch from source inspection:
- `design-system.css` currently defines dark tokens as navy/blue-green (`#111a26`, `#182230`, `#1d2a3a`) rather than the near-black charcoal shown in the reference.
- Some dark overrides are scoped to `body[data-theme="dark"]`, while the pre-paint theme setup and React theme state set `document.documentElement.dataset.theme`. This creates a root/body theme selector mismatch.
- Several light component rules are hardcoded (for example `.panel{background:#fffefa}`, form controls and chat surfaces). The low-specificity `:where(...)` token rule cannot reliably override higher-specificity light component selectors. This is a plausible source of white cards with inherited pale dark text.
- Role card rules also contain a separate dark green treatment; the current token/selector system is inconsistent rather than one semantic source of truth.

## One-batch implementation plan
1. Inspect actual source images in the two case studies and current official app screenshots; capture same-kind mobile dashboard references at 390px where available. Build a side-by-side comparison artifact and annotate the concrete deltas before styling changes.
2. Fix theme activation consistently (root and descendants) without changing the frozen public landing/home.
3. Consolidate internal role/chat surfaces onto one semantic theme system:
   - Light: warm cream page, white cards, strong dark text, restrained green and sand/gold accents.
   - Dark: near-black/charcoal page and dark raised cards; bright white primary text; readable secondary text; gold outline icons/selected states. Never mix white cards with pale dark-mode text.
4. Reuse existing Nusuk-like outline icons and shell/navigation components; do not create a parallel icon or card system.
5. Apply only to authenticated student, teacher, admin and chat surfaces. Preserve all data/auth behavior and existing routes.
6. Add computed-style/contrast contracts that assert card/background/text tokens for both themes and all four areas, plus visual screenshots at 390 and 1440.
7. Re-run full checks, capture a second side-by-side 390 comparison, review every affected role/chat screenshot, and only then request owner acceptance and merge.

## Files to inspect/change (only if required by the comparison)
- `apps/web/src/design-system.css`
- `apps/web/src/styles/01-calendar-and-operations.css`
- `apps/web/src/styles/02-role-overviews-and-shell.css`
- `apps/web/src/styles/03-forms-and-language.css`
- `apps/web/src/styles/05-public-and-admin-states.css`
- `apps/web/src/App.tsx` only if theme synchronization or app-bar behavior requires it
- focused screenshot/contrast contract scripts
- this comparison/evidence document

## Frozen / prohibited
- Do not change the approved public landing/home, public header, public pricing presentation or package data.
- No Supabase writes, migrations, grants, secrets, environment changes or project settings.
- No PR #200.
- PR #305 stays unmerged/unpublished pending the owner decision.
- Keep only this branch/PR as the active writer until merged and closed.
- Preserve dynamic admin-managed plans, shared Bottom Sheets, internal scrolling, visible bottom navigation, and designed `قريبًا` states.
- No merge until visual side-by-side evidence and all required CI gates are green.

## Bundle-budget recovery plan (written before the CSS split)
The current workflow build includes the new authenticated-workspace theme overrides in the initial public CSS bundle. This makes the unchanged public landing pay the transfer cost for styles that apply only under `.app-shell`. The measured initial CSS gzip is above the existing 40,600-byte budget.
1. Preserve the existing global `design-system.css` baseline and extract only the appended `.app-shell` Nusuk theme overrides into a separate internal stylesheet.
2. Serve that stylesheet as a separate static asset and gate its `<link>` to `/student`, `/teacher`, and `/admin` in the document head before React mounts; do not request it for `/` or `/login`. This avoids adding the loader to the budgeted initial JavaScript bundle.
3. Keep all selectors scoped to `.app-shell`, preserve the current tokens/visual treatment, and avoid increasing the bundle budget.
4. Re-run the full build and visual/theme matrix to prove the public landing remains unchanged and internal role screens receive the stylesheet.

## Contrast correction plan (written before the follow-up edit)
The live PR preview theme matrix now measures text against its nearest opaque ancestor surface. It found the calendar week strip still inherits muted text at 3.82:1 and a selected day with a white label on a near-white surface. Correct only the shared calendar week-strip controls inside .app-shell using the existing light/dark semantic tokens: readable muted weekday labels, primary date text, and a selected surface/border that retains visible keyboard/focus semantics. Re-run both theme modes at 390/1440; do not weaken the 4.5:1 assertion or change public homepage CSS.

The next preview run isolated one remaining light-mode label: the earned-achievement state uses the legacy accent green at 4.44:1 against its pale earned surface. Extend the same scoped token correction to that state label; retain the matrix's strict 4.5:1 threshold.

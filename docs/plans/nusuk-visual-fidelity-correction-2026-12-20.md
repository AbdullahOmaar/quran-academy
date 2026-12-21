> **Superseded implementation targets (2026-12-20):** This earlier correction note documented a compressed case-study sample of `#1A1E22` / `#3C4044` / `#484C50` / `#C8A070`. The owner has since supplied measured 390px acceptance targets for the current pass: dark canvas `#1A1D22`, surfaces `#23262B` and `#2A2B2D`, gold `#B49264`; light page `#FEEDCD` / `#FFEFD1` with white cards. Follow `docs/NUSUK-RESOURCES.md` and `docs/implementation-plans/nusuk-internal-ui-parity-2026-12-20.md` for the current source hierarchy, measurements, and acceptance checks. The earlier palette remains historical evidence only.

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

## Actual reference capture and measured comparison
The PR workflow successfully downloaded the original embedded images from both case studies unchanged. The contact sheet is `apps/web/artifacts/nusuk-reference-comparison/nusuk-reference-contact-sheet-1440.png`; the most useful direct comparison asset is Michele Sabty's `michele-05.png` (first phone = light original homepage; fourth phone = final dark UX/UI).
Pixel sampling of the fourth phone corrected the earlier palette assumption: the dark application canvas is approximately `#1A1E22`, with visibly lighter neutral cards around `#3C4044` and raised surfaces around `#484C50`. The gold accent sampled from the interface is approximately `#C8A070`. The `#0C0D0C` value belongs to a published icon palette and is not the right full-screen dark canvas; it was too black and has been replaced.
The light screenshot's canvas is near-white (`#FCFCFC`); the internal app uses the warmer `#FEFBF7` surface requested by the owner, white cards and dark text.

### Current implementation deltas now addressed
- Replaced the too-black dark canvas and near-black cards with the measured Nusuk charcoal canvas and visibly lifted neutral card surfaces.
- Kept bright primary text and stronger secondary text on dark cards; the visual matrix measures text against the nearest opaque surface, not an unrelated parent card.
- Applied the measured muted gold to dark app-bar icons, unread dot and selected bottom-nav state; light selection uses the sand surface.
- Changed the app-bar unread count pill into one gold dot while keeping the count in the accessible label.
- Darkened the earned achievement label and calendar/status labels where contrast was below 4.5:1.
- Kept the theme stylesheet scoped to `.app-shell`; the public landing has no matching selector and remains unchanged.

The next strict contrast pass isolated journal-card metadata and status labels (2.8:1–4.1:1) against white/pale surfaces. Add scoped semantic overrides for journal metadata to the existing muted token and positive status text to the existing teal token; preserve the current card backgrounds and strict WCAG AA threshold.

## Owner re-review addendum — full Nusuk visual alignment + plan stability
Date: 2026-12-20
Starting candidate: `ca3ec6ff909d0313aadeb31cdf732d635e07b6e9`
Scope: PR #307 only; keep the same branch and writer.

### Source availability
- The owner's Google Drive file was attempted through the connected browser, but the Browser Use account returned `insufficient_credits`; the Drive file itself therefore remains uninspected.
- The two designer case studies were successfully captured by the PR workflow. Original source assets are available in `apps/web/artifacts/nusuk-reference-comparison/`, including `michele-05.png`, `michele-06.png`, and the contact sheet.
- Use the fourth phone in Michele Sabty's `michele-05.png` as the strongest direct final-UI reference. Do not treat the case-study portfolio chrome as app UI.

### Direct 390px comparison — current gap
Reference: Michele Sabty final dark app screen, fourth phone in `michele-05.png`.
Candidate baseline: `live-role-screen-matrix/student-mobile-390-00.png` from the current pre-redesign artifact.
Observed mismatch:
1. Candidate is a vertically stacked set of white, heavily outlined rounded cards with a cream canvas and prominent green headings. The final Nusuk screen is an immersive charcoal surface with restrained raised graphite surfaces, a photographic hero, compact paired service tiles, fine outline icons and minimal gold highlights.
2. Candidate's selected bottom navigation is a large pale-green filled tile; the reference uses a quiet dark navigation rail with fine outline icons and a small warm-gold active accent.
3. Candidate's app bar and heading/card hierarchy are more dense and card-led; the reference has a compact utility header and gives the featured journey area the visual lead.
4. Candidate's light palette currently reads green/cream first; Nusuk's final dark mode reads graphite/neutral first and muted gold second. Palette resemblance alone is not acceptance.
5. The current PR screenshot is demo UI only. It is not authenticated-user evidence and is not owner visual acceptance.

### Concrete implementation pass
1. Redesign the authenticated shell and all existing role routes using the source-proven Nusuk tokens: dark canvas approximately `#1A1E22`, raised cards approximately `#3C4044` / `#484C50`, warm gold approximately `#C8A070`, bright primary text and readable secondary text. Keep a restrained light variant based on the original light app reference; avoid a green-dominant or cream-card template.
2. Rework the existing dashboard visual hierarchy without changing business behavior: next-class/today-class/next-session remains first; make it the featured surface, simplify surrounding stat/service groupings, reduce redundant borders, align icon sizes/strokes and remove the oversized filled selected-nav tile.
3. Apply the same tokens and component rules to student, teacher, admin, chat, profile, learning, calendar, assessment and operations routes; preserve role-specific four-item navigation and the visible bottom bar.
4. Preserve all existing interactions, role routing, dynamic data, language direction and accessibility. Bottom Sheets must rise from above the persistent bottom bar, scroll internally, and never cover/hide the bar.
5. Keep all styles scoped to `.app-shell`; public landing, public header, public packages and `/login` presentation remain frozen.
6. Produce a direct side-by-side 390px comparison using the captured designer source and the new candidate screenshot. Record the reference asset, route, viewport, and measured visual tokens. Capture 1440px as a responsive cross-check.
7. Keep the WCAG AA 4.5:1 text-contrast assertion strict; do not silence or weaken the matrix. The latest failed run identified journal metadata/status text; the follow-up at `ca3ec6ff909d0313aadeb31cdf732d635e07b6e9` adds scoped semantic text colors and must be re-tested on its exact head.

### Public plans reliability pass
- Keep `public_academy_plans('wird-academy')` as the only public source; do not add literal prices or database fallbacks.
- Replace the single 350ms retry with bounded exponential retry for transient PostgreSQL statement-timeout `57014` responses, preserving non-transient errors immediately.
- Ensure the public component remains loading during the bounded retry window and exposes a deliberate retry action after a final failure; never show stale or fabricated prices.
- Test repeated loads and require all three admin-managed rows (8 / USD 40, 12 / USD 55, 16 / USD 70) to remain visible at 390px and 1440px. No Supabase writes, migrations, grants, or price changes.

### Acceptance gates before merge
- Current exact-head `npm run check`, `npm run build`, validate, Mushaf, reference capture, all-route light/dark theme matrix, Bottom Sheet matrix and PR `live-production-qa` green.
- Every role route captured at 390px and 1440px in both themes, no horizontal overflow, no raw runtime errors, and no text contrast below 4.5:1.
- Side-by-side 390px reference comparison reviewed before merge; theme matrix success alone is not proof of full visual fidelity.
- Public plan test demonstrates repeated stable loads and exact three admin-managed plans without hardcoded prices.
- After merge: automatic deploy, verify deployed SHA and bundle, then personally open the live homepage, plans, `/login`, and role screens at 390px; verify 1440px homepage/plans too.
- PR #305 remains open/unmerged/unpublished pending owner decision. PR #200 remains untouched.

The latest 390px axe audit also exercises the root-path demo fixture before it has an internal role URL, so it does not request the route-gated stylesheet. The earned-achievement small text therefore retains its original 4.47:1 color. Put the same scoped achievement-only contrast correction in the existing shared role stylesheet as well, ensuring all internal entry paths pass while leaving public landing selectors untouched.

Bundle-budget refinement: rather than duplicate the achievement override into the initial stylesheet, keep the contrast rule in the route-only internal theme asset and enable that link when either the URL is an internal role route or the app shell appears after demo/auth entry. This keeps public landing requests unchanged and preserves the 40,600-byte initial CSS budget.

The next matrix pass identified the remaining low-contrast metadata on overview-dashboard-card and compact-card surfaces: "الواجب القادم" and "الورد المسجل" use legacy #929d96, while "ممتاز" uses #477b68 at 4.47:1. Scope the metadata to the existing card-muted token and status/badge text to the existing teal token on those two card types; keep card backgrounds and all public selectors unchanged.

The latest 390px axe audit found internal small labels rendered at 10px (student and teacher) and an admin next-session heading using near-white text on a white card (1.08:1). Raise only app-shell small labels to 12px minimum in the shared role stylesheet and set the admin next-session card heading to the semantic card-text token in the internal theme. Re-run responsive and axe checks; do not touch public home styles.


## Final exact-head CI diagnostics — 2026-12-20
- The 390px axe log on the earlier candidate identified the remaining light-theme contrast misses precisely: `.compact-focus-line > span:nth-child(2)` at 4.46:1 on white, plus the third compact-stat caption at 4.39:1 on `#f5f3f0`. The earlier `#59635c` rule lost to a later, more-specific shared stylesheet selector. The route-only Nusuk theme now uses a more-specific scoped selector and darker muted ink `#4f5b53`; no public landing selector is changed.
- The next exact-head CI run failed before the axe step because the initial CSS gzip was 40,604 bytes against the existing 40,600-byte budget (4 bytes over). This is not a reason to raise the budget. Removed the duplicate sidebar `font-size:12px` declaration because the shared `#root .app-shell small` rule already enforces the same 12px floor; the sidebar line-height remains.
- Re-run all checks on the new exact SHA, including axe 390, role/theme screenshots, Bottom Sheet matrix, 1440px matrix, reference asset comparison, and live plans stability. No changes to prices, Supabase data/schema/permissions, deployment controls, public landing, #305 or #200.


## Shared typography contract follow-through — 2026-12-20
- The 12px CSS budget reduction removed redundant `small` selectors because `#root .app-shell small` already owns that floor for every authenticated small-text node. The exact-head test still asserted the old duplicate selectors, so it failed with `missing component-owned mobile font rule .side-user-details small`; no runtime or visual assertion failed.
- Updated the contract to assert the shared 12px shell rule and retain the explicit top-date/topbar selectors for non-`small` metadata. No typography floor or visual acceptance condition is weakened.


- Follow-up exact-head test log clarified the shared 12px rule is in `public/internal-nusuk-theme.css`, not `src/design-system.css`. The assertion now reads the correct route-only theme asset; the typography rule itself was already present and unchanged.


- The follow-up contract run confirmed the rule was read from the correct file but the newly authored regular expression was over-escaped and therefore matched literal backslashes. Replaced that brittle pattern with an exact literal `includes` assertion; the runtime rule remains unchanged.


## Strict visual CI gate — 2026-12-20
- Review of the workflow evaluator found the six visual evidence steps (`roles_390`, `roles_1440`, `role_screen_matrix`, `nusuk_reference_assets`, `nusuk_theme_matrix`, `role_bottom_sheet_matrix`) had `continue-on-error: true`. GitHub could therefore report their step outcome as successful even when the underlying Playwright process failed, allowing the final evaluator to misclassify a failed visual run as green.
- Removed `continue-on-error` from all six visual acceptance steps. Each still runs under its existing `always()` / correct-server condition, so diagnostics and remaining screenshot steps continue, but any visual failure now makes the job fail and blocks merge. No visual assertions were weakened; no owner-authentication, Supabase, pricing, landing-page, #305, or #200 changes.


## Third contrast correction — assessment score chips (2026-12-20)
The exact authenticated student evaluation route at 390px exposed four score chips with foreground `#587767` on `#F0F5EF`, contrast **4.474:1**. Corrected only the internal score-chip text to the existing theme token `--card-muted` (light `#625A50`, dark `#C8CBCC`); retained the original chip surface and did not lower the 4.5:1 threshold. The regression contract now asserts this scoped rule.


## Fourth contrast correction — empty-state descriptions (2026-12-20)
The exact 390px student invoices empty state exposed `.empty span` using tertiary `#84948B` on white, contrast **3.19:1**. The internal workspace now uses `--card-muted` for empty-state descriptions in both themes. The rule is scoped under `.app-shell`, leaving public landing empty states unchanged; the contract test locks this behavior.


## Fifth contrast correction — admin stat captions (2026-12-20)
The authenticated admin 390px route exposed `.stat-card > div > span` using tertiary `#84948B` on white (contrast **3.19:1**). Added that selector to the existing scoped `--card-muted` contrast rule so the stat caption inherits the same light/dark token without altering the card surface or public landing.


## Sixth contrast correction — internal empty-state headings (2026-12-20)
The authenticated admin chat empty state still exposed its heading with computed foreground `rgb(140,153,146)` on white (contrast **2.96:1**) despite the description rule. Added a shell-scoped primary-token rule for `.empty b` while keeping descriptions on `--card-muted`; both remain theme-aware and public landing is unaffected.

# Permanent UI/UX reference — Nusuk first, Wird identity

**Owner directive — 13 Dec 2026, 13:42:** Nusuk is the primary UI/UX reference for every screen and every UI task in Wird. Before implementing any UI task, inspect the current Nusuk app, understand the specific pattern, and apply it. Do not invent a visual language from memory or personal preference.

**Owner corrections — 13:52–13:53:**
- App-bar RTL order: the user's real profile photo first, then the simple outline notification bell with a small gold dot, then the icon-only translation glyph.
- The avatar must be the user's profile photo, never the first letter of the name.
- The drawer/menu must be complete, coherent, accessible, and correct at 390px.

## Reference sources to inspect before each UI task

- Official Nusuk platform: https://www.nusuk.sa/en/
- Official Ministry of Hajj and Umrah Nusuk app page: https://alharamain.gov.sa/public/?page=nusuk-en
- Official Google Play listing: https://play.google.com/store/apps/details?id=com.moh.nusukapp

The app changes over time. Re-inspect current screens and record the date, app version/source, and exact screen/interaction being used for the task. A remembered screenshot is not a substitute for checking the current reference.

## Patterns to study and reuse

For every UI task, inspect the relevant Nusuk screen and compare:

1. **Hierarchy:** what is primary, secondary, and contextual; how the page title, profile, actions and navigation are ordered.
2. **App bar:** compact action cluster, profile affordance, restrained outline notification icon, language/translation glyph, and consistent touch targets.
3. **Icons:** simple, consistent outline weight and optical size; no decorative emoji or mixed icon families.
4. **Cards and surfaces:** grouping, density, corner treatment, separators, elevation, and how much information is visible without scrolling.
5. **Spacing:** alignment, rhythm, internal padding, inter-card gaps, and mobile safe-area behavior.
6. **Color:** dark surfaces, readable text, restrained gold accents, semantic states, and clear active/selected states.
7. **Dark mode:** a deliberate surface/text/border system, not a mechanical inversion; preserve contrast and hierarchy.
8. **Navigation/drawer:** identity header, clear grouped destinations, icons, selected state, preferences, reminders, close behavior, and sign-out placement.
9. **Interaction states:** default, open, selected, loading, empty, disabled, success, error, and permission-denied states.
10. **Responsive behavior:** especially 390px width, no horizontal overflow, no hidden primary actions, and no accidental long pages.

## Wird adaptation rules

- Reuse Nusuk's interaction and layout logic, not Nusuk's brand assets or identity.
- Keep Wird's existing brand identity, semantic colors, typography, Quran/learning vocabulary, and product tone.
- Translate the pattern into Wird's design tokens; do not hardcode Nusuk colors across the app.
- Keep icons from the same approved outline family and consistent stroke/size.
- Prefer concise cards and clear grouping over long stacked forms or dense dashboards.
- Do not add badges, pills, decorative gradients, or extra controls unless the reference or an explicit owner decision supports them.
- Dark mode must use the same semantic token system as light mode and be checked independently.
- Every meaningful UI change must include 390px evidence for affected roles/routes, including open drawer and dark mode when those states are touched.

## No-invention rule

If the current Nusuk app does not show a directly comparable pattern, reuse an already approved Wird pattern or ask the Owner for a decision. Do not invent a new component style, icon treatment, spacing scale, card layout, or dark-mode behavior and present it as Nusuk-inspired.

## App-shell acceptance baseline

- RTL order: profile photo → notifications bell with small gold dot → translation icon.
- No language text or capsule around the translation icon.
- The hamburger remains separate from the profile/notification/language cluster.
- Drawer is closed by default; opens and closes reliably by hamburger, close button, scrim, navigation, and Escape.
- Drawer identity area shows the real account photo, name, and role.
- Navigation items use clean outline icons and consistent spacing.
- Dark-mode and session-reminder controls are grouped and show their current state.
- Sign-out is visually distinct and easy to find.
- Profile photo is reused consistently in the app bar, drawer, and role profile surfaces.

This document is the canonical design contract for future UI work in the Quran Academy / Wird repository.


## Owner correction — 20 Dec 2026: internal visual parity batch

For the current internal-screen parity batch, use the **measured Nusuk palette and visual identity as the primary visual reference**, including the owner-specified light and dark surface colors and measured component geometry. The previous “keep existing Wird semantic colors” note is superseded for this batch where it conflicts with the measured Nusuk palette. Keep Wird's product language, Quran content, route/data behavior, and logo/assets; do not copy Nusuk logos or proprietary artwork. No palette or geometry may be guessed: compare the current official store screenshots and record computed values before applying the measured tokens.


## Responsive acceptance and form-density correction — 28 Dec 2026

Nusuk remains the ready, primary UI/UX reference. Reuse its applicable hierarchy, density, card, navigation, and interaction patterns in the existing Wird identity; do not restart the design from zero or copy Nusuk brand assets. The internal parity status remains `not_signed_off` until the required original 390px comparison, Boss review, and owner approval are complete.

Responsive regression coverage includes 375×812, 390×844, and 1440px. Compact forms continue to open as Bottom Sheets from below the persistent bottom navigation; the bar remains visible and hit-testable, and form content scrolls inside the sheet. Dense editors (group creation, class creation, and admin plan editing) use the dedicated full-page presentation rather than forcing a crowded sheet. These are layout acceptance rules, not permission to alter the public landing page.

Admin plan data and public prices remain dynamic and sourced from admin-managed records. Do not add hardcoded package or price fallbacks.


## Post-#462 public verification and internal review gate — 28 Dec 2026

- The public deployment at `779d7b82dd7584525bcd01d984a7e4edc8df9303` was verified at 390px and 1440px for Home/Login, dynamic public plans, quick-access visibility, no horizontal overflow, and zero public runtime errors.
- This public evidence does not assess the authenticated student/teacher/admin app shell and does not compare any internal screen with the original Nusuk app.
- The authenticated 390px Nusuk comparison remains pending: the registered capture workstation was Offline and no owner-approved authenticated test session was available. Do not infer a pass or claim zero visual defects from public landing screenshots or CI visual-only fixtures.
- `parityStatus=not_signed_off` remains until original authenticated internal 390px screenshots, direct side-by-side comparison against current original Nusuk screens, Boss review, and owner approval are complete.
- The existing responsive/form-density rules remain unchanged: compact forms use contained Bottom Sheets above persistent navigation; crowded editors use dedicated pages; the public landing remains untouched; admin-managed prices remain dynamic.


## #461 → #462 exact-production evidence chronology — 28 Dec 2026

- #461 merged to `553cf200b51f833825eb69d3eee6a94fee8b9189` at 21:55 Cairo. The pre-merge #461 live evidence was pinned to `99af6e9`, not the post-merge 553cf release.
- The #462 PR's live-production QA run [52389833939](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52389833939) subsequently verified exact deployed SHA 553cf at 390px and 1440px, including Home/Login, hero, admin-managed 40/55/70 plans, visibility-only quick access, no public mascot, no raw/runtime errors, and zero production writes/deletes/mutations. The log timestamp is 23:33 Cairo, about four minutes after the 23:30 closeout target.
- Record the chronology accurately: the 23:30 target was missed, but post-#461 live evidence was later captured before #462 merged. This does not replace authenticated internal 390px Nusuk comparison, Boss review of that comparison, or owner sign-off. `parityStatus=not_signed_off` remains.

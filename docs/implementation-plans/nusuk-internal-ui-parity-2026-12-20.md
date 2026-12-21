# Nusuk internal UI parity — audit and implementation plan

Date: 2026-12-20
Repository: `AbdullahOmaar/quran-academy`
Base: merge commit `aff8671117d44539cf807b5daa1682cae66ed6ed`
Branch: `feat/nusuk-internal-ui-parity-2026-12-20`

## Objective

Bring every **internal** Wird screen (student, teacher, admin) into a measured, evidence-led visual and interaction match with the current Nusuk reference. Nusuk is the primary UI/UX reference, including its measured palette and visual language for this batch. Reuse the existing application shell, components, styles, and motion patterns; do not rebuild the product or introduce a new visual direction. Preserve Wird's product language, Quran content, routes, and data behavior; do not copy Nusuk logos or proprietary artwork.

**Landing page is frozen**: do not edit its markup, styles, copy, assets, routing, or behavior in this batch.

## Research sources and evidence

### Nusuk product/reference
- Apple App Store official listing (Ministry of Hajj and Umrah): https://apps.apple.com/us/app/nusuk-%D9%86%D8%B3%D9%83/id6469515422 — current screenshot gallery is the primary shipped-product visual reference.
- Google Play official listing (Ministry of Hajj and Umra), includes current product screenshots: https://play.google.com/store/apps/details?id=com.moh.nusukapp — use as a second platform check for the current release, not as a substitute for the iOS screenshot dimensions.
- AKQA case study, “Nusuk — A spiritual companion”: https://www.akqa.com/work/nusuk/a-spiritual-companion/
  - Use the published “guiding light” concept, the end-to-end companion approach, and the visual language described in the official agency case study as context—not as permission to invent screens that are not in the references.
- Michele Sabty, “Nusuk Mobile App” project write-up: https://www.michelesabty.com/work-nusuk
  - The author identifies her Experience Designer role at AKQA and documents user interviews, journey mapping, personas, experience principles, and the design process. Use as a secondary process/design source.
- Jorge Rabasco — verified project page: https://www.jorgerabasco.es/work/nusuk (also resolves at https://jorgerabasco.es/work/nusuk). The page identifies his role as Lead Product Designer on Nusuk (2023), describes UX, visual identity, design-system work, the Faith / My Journey / Nusuk Pass / Community & Services structure, and 400+ designed screens. Treat it as the designer’s own case-study account, not as a Ministry or AKQA statement. Its images are captured unchanged by the existing reference-asset workflow.

### Inspection and token tooling
- Design Token Extractor (Chrome Web Store): https://chromewebstore.google.com/detail/design-token-extractor/iibemocnockckccgcihcmjkciicfoclh
  - Use to inventory rendered colors, spacing, typography, shadows, and contrast from reference and app pages; manually validate extracted values.
- Tokens Studio docs: https://docs.tokens.studio/
  - Use as a token organization/reference workflow, not a requirement to introduce a plugin dependency.
- Style Dictionary design tokens docs: https://www.styledictionary.org/info/tokens/
  - Use to structure platform-agnostic semantic tokens and avoid scattered hard-coded visual values.
- Figma Dev Mode guide: https://help.figma.com/hc/en-us/articles/15023124644247-Guide-to-Dev-Mode-in-Figma
  - Use for inspecting layout, spacing, typography, assets, and component properties when a Figma source is available. Do not assume private Figma access.
- Playwright computed CSS assertions: https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-css
  - Use `toHaveCSS` / `getComputedStyle` to validate actual rendered values, not just source declarations.

## Owner-mandated starting measurements

Treat these as the owner's mandatory starting measurements from 390px reference screenshots. Record actual reference values and actual app computed values before changing them; if a verified source screenshot disproves a starting value, document the discrepancy and use the measured source value.

### Layout and components
- 390px viewport: page side padding 20px; card gap 12px.
- Hero card: radius 20px, padding 20px.
- Regular card: radius 16px, padding 16px.
- Gold line icon: 32–36px, approximately 1.5px stroke.
- Primary button: 44–48px height, pill radius, 24px horizontal padding, 16px medium text.
- App-bar icon: 24px; touch target 40–44px; profile image 40px circular.
- App bar height approximately 56px; icon size 24px; inter-icon gap 16px.
- Bottom bar: approximately 64px plus safe-area inset; 24px icon above 12px label. Active icon/label white or gold; inactive gray.
- Pagination dots: 8px; active dot gold.

### Type scale
- Hero 28–32px.
- Card title 20px.
- Section title 18px.
- Body 15–16px.
- Secondary 13–14px.
- Bottom navigation label 12px.

### Themes
- Dark: background `#1a1d22`; surfaces `#23262b` and `#2a2b2d`; white text; gold line icons `#b49264`.
- Light: cream background starting references `#feedcd` / `#ffefd1`; white cards; gold headings/icons; dark text.
- Validate all text, icons, borders, overlays, disabled states, and focus indicators in both themes. Do not assume a single token value applies to every surface.

## Existing repository references to extend, not duplicate\n\n- `docs/ui-ux-reference-nusuk.md` is the canonical permanent Nusuk contract; this branch adds the 20 Dec owner correction that the measured Nusuk palette now governs internal visual parity.\n- `docs/ui-ux-inventory-wird-2026-12-20.md` is an earlier structural route/component inventory. Revalidate it against the current router and role navigation, then extend it with the complete screenshot matrix and computed-style measurements. Its prior status explicitly says it is not screenshot-derived and must not be treated as a visual match.\n- `docs/plans/nusuk-internal-roles-chat-redesign-2026-12-20.md` is an earlier plan from a different branch/base. Reuse only still-valid inspection findings; this branch and this plan are the active owner-approved work.\n\n## Scope and sequence

1. **Inventory and baseline capture**
   - Enumerate all internal routes and route variants for student, teacher, and admin from the router and role navigation.
   - Capture the current official Nusuk App Store and Google Play screenshots as reference evidence. Preserve original assets and record their exact source URLs; do not use store artwork, marketing banners, or portfolio page chrome as UI surface samples.
   - Capture every internal Wird route at 390px and 1440px in Arabic/RTL and English/LTR, in light and dark themes.
   - Keep the landing page out of scope and capture it only as a no-change regression reference.
   - Produce a route × role × viewport × language × theme inventory so no internal screen is silently omitted.

2. **Measured comparison**
   - Place 390px Wird screenshots side-by-side with the closest corresponding official Nusuk reference screenshots. Use the same route/state and crop where possible.
   - Also compare 1440px Wird layouts against the same reference principles, without pretending the native mobile screenshots are desktop references.
   - Record computed CSS for page padding, card spacing/radii, typography, icon dimensions/stroke, button dimensions, app bar, bottom bar, safe-area offsets, and sheet geometry.
   - Record each mismatch with screenshot, route, theme, viewport, measured current value, target value, and severity.
   - No “Nusuk-matched” claim without actual 390px live side-by-side evidence.

3. **Token and component audit**
   - Map existing CSS variables/tokens and shared components before edits.
   - Consolidate only verified reusable values into semantic tokens (light/dark, surface, text, accent, border, radius, spacing, typography, elevation).
   - Prefer existing app shell/components and adjust them once centrally. Avoid per-screen overrides where a shared component is responsible.
   - Preserve Arabic RTL and English LTR behavior across app shell, drawer, cards, dialogs/sheets, and navigation.

4. **Implementation order**
   - Shared app bar and profile drawer.
   - Persistent bottom navigation and safe-area layout.
   - Typography, icons, buttons, card primitives, surfaces, and theme tokens.
   - Role dashboards and internal route-specific components.
   - Bottom Sheets and dedicated pages for crowded forms.
   - Package cards and admin-controlled package presentation, without hard-coding prices or package contents.
   - Motion and transitions only where the existing interaction model supports them.

5. **Interaction and product constraints**
   - Reuse Nusuk-like patterns and the current app's existing implementation; no from-scratch redesign.
   - Bottom Sheets are full-width, rise from below the persistent bottom bar, never cover or disable it, and scroll internally. If a form is too crowded, use a dedicated page.
   - Forms stay collapsed until the user explicitly opens them, except login and the chat composer.
   - Packages and prices remain dynamically controlled by admin settings; do not bake current prices into components.
   - Keep the development quick-entry demo access visible as directed by the owner; PR #305 was closed without merging for this reason.
   - Do not touch deferred PR #200.
   - Supabase access is restricted to the explicitly approved “Allow once” card-only operation on project `xcgyepborwglivrmyyto`; no URL/env/secrets/migrations/RLS changes.
   - Features not yet released must use a designed “قريبًا” state, not raw error or broken controls.
   - Owner explicitly excludes Boss from publishing; leave automatic deployment enabled and do not change deployment settings.

6. **Verification and release**
   - Add/adjust Playwright assertions against computed CSS for both themes and viewports.
   - Verify all role routes at 390px and 1440px, Arabic/English, light/dark.
   - Verify Bottom Sheet opening/closing, scroll containment, bottom-nav visibility/hit target, and dedicated-page fallback for crowded forms.
   - Verify package display remains admin-driven and quick entry remains visible.
   - Run the full CI suite; no skipped required steps and no unresolved review threads.
   - Deploy through the repository's existing automatic deployment flow; verify the deployed commit and production bundle.
   - Capture production screenshots at 390px and 1440px and attach before/after 390px comparisons for each changed internal screen.
   - Do not declare completion until all required checks are green and the live production evidence is attached.

## Out of scope / prohibited
- No landing page changes.
- No parallel branches; this branch remains the only active implementation branch until its PR is merged and closed.
- No new visual design system unrelated to Nusuk.
- No direct writes to `main`.
- No disabling automatic deployment.
- No Supabase changes outside the narrowly approved card-only Allow once operation.
- No claiming Jorge Rabasco authored or designed Nusuk without verifiable evidence.


## CI diagnosis and correction — 2026-12-20

The first exact-head comparison run exposed a validation-order defect, not a proven visual mismatch: the script applied the new owner palette/geometry acceptance thresholds to the *production baseline* before it compared the candidate. The measured baseline is intentionally older (`#FCFCFC` light shell, 62px app bar, 12px side padding), so failing the baseline against the new `#FEEDCD` / 56px / 20px targets is expected and cannot judge the candidate. Keep responsive/raw-error checks on both baseline and candidate; apply the new palette, contrast, and 390px geometry acceptance gates only to the candidate. Continue to capture all three panels (official Nusuk reference, production baseline, candidate) and report baseline-to-candidate deltas without asserting baseline must already match the target.

A separate earlier test failure was an incorrect physical left-to-right assertion for RTL app-bar controls. The measured positions prove the correct RTL order: profile at x=140, bell at x=80, language at x=20; the assertion now follows document direction and requires profile > bell > language in RTL. No visual change to the public landing is in scope.


## Accessibility follow-up from exact-head build

The full 390px axe gate found one remaining real contrast miss in the student light-theme third stat caption: foreground `#657367` on owner light surface `#FFEFD1` measured 4.4:1, below WCAG AA 4.5:1. The existing `.app-shell .compact-stats small` rule is too weak to beat the component-owned color. Correct only light-theme stat captions with a higher-specificity `#root .app-shell` selector and AA-safe `#52645A`; retain the dark-theme `#C8CBCC` override, then rerun the full axe matrix and build on the new exact head.


## WIRD-068 — teacher assessment sheet clearance correction (2026-12-21)

**Root cause from exact-head CI log:** at 390×844 the teacher assessment form scroll surface measured top=400.8125px, bottom=810px while the persistent navigation began at 780px. The form itself had a 409px max-height, but the sheet header consumes approximately 80px and the sheet overlay ends at 778px; the existing 266px reserved-space subtraction left the scroll surface 32px too tall for the available sheet body. This is a real layout defect, not a test-only mismatch.

**One-change plan:** adjust only the mobile .assessment-sheet-form max-height reserve in apps/web/src/bottom-sheet-standard.css from 266px to 298px. This gives the measured form body the missing 32px of clearance while retaining its internal overflow-y:auto, the overlay's bottom-nav exclusion, and the nav's visible/clickable hit area. Do not alter desktop rules or other sheets. Re-run the exact same role-bottom-sheet-matrix.mjs and full build; acceptance is teacher assessment surface bottom at least 2px above nav top at 390px, scrollHeight greater than clientHeight with overflow-y:auto, and all other role/sheet cases green.


## WIRD-069 — fixed Bottom Sheet container anchoring (2026-12-21)

**Second exact-head CI diagnosis:** the WIRD-068 reserve reduction shortened the teacher form by 32px but its bottom coordinate remained 810px while the sheet container ended at 778px. The measured container was only 425px tall (top 352px), even though its summary plus form required 457px. Root cause: the fixed flex details container used an auto top inset, so the browser retained its static-position top from the page instead of spanning the available viewport above the persistent navigation. Its children therefore overflowed the short container; changing the form max-height only moved its top and never moved its bottom. This is a container anchoring defect, not a missing 32px of form padding.

**Corrective plan:** anchor the mobile fixed sheet container explicitly from viewport top to the persistent-nav edge using top=0 and bottom=calc(--wird-bottom-nav-height + 2px), keeping the full-height flex container transparent with overflow hidden and its content aligned to the bottom. Restore the teacher-specific reserve to its prior 266px because the full-height container now provides the correct available flex region. Re-run the same role matrix. Acceptance: the sheet container spans y=0 to nav top−2; summary and form remain bottom-aligned; the scroll surface bottom is at least 2px above nav top; internal overflow remains auto; nav remains visible and clickable. Desktop behavior remains unchanged.


## WIRD-070 — update Bottom Sheet contract for full-height viewport container (2026-12-21)

The WIRD-069 CSS correction intentionally replaces the old auto-top/content-sized fixed details container with an explicit viewport-top-to-navigation-edge flex container. The shared sheet's visible form surface remains content-sized and bottom-aligned inside that full-height container. Update the two source-contract assertions that still required the obsolete auto-top inset; preserve the independent checks for navigation clearance, internal scrolling, full-width presentation, and the role-specific Playwright geometry gate. No product behavior is relaxed.


## WIRD-071 — dark-theme student dashboard contrast correction (2026-12-21)

**Root cause from official-reference comparison CI:** the 390px dark student route measured caption text #4F5F52 on the #2A2B2D card surface at only 2.09:1. The offending rule in public/internal-nusuk-theme.css was unscoped by theme and overrode the correct dark Nusuk token #C8CBCC. This is a real WCAG AA contrast failure; the light-theme fix had inadvertently been applied to dark mode too.

**Corrective plan:** scope the student compact-stat caption override explicitly to light mode (#52645A on the warm #FFEFD1 surface) and dark mode (#C8CBCC on #2A2B2D). Add a source contract proving both theme-specific rules exist. Keep all other colors, the public landing, and dashboard geometry unchanged. Re-run full npm run check, the 390px axe audit, and the live official Nusuk light/dark comparison. Acceptance: no text contrast below 4.5:1 in either theme; preserve the already-passing light theme and dark shell.


## WIRD-071 — fix remaining stale shared-sheet assertion (2026-12-21)

CI on 8db3aba39bd1f21252aeb33e417a84694dbc017a shows both `npm run check` and build failing in the same source-contract assertion at bottom-sheet-contract.test.mjs:112. WIRD-070 updated the two earlier auto-top assertions, but a third assertion later in the file still required the obsolete auto-top/content-sized container. Replace only that stale selector expectation with the explicit viewport-top-to-nav-bottom inset already used by the stylesheet; retain the independent overflow-y:auto and overscroll-behavior:contain checks. No test is skipped or weakened.


## WIRD-072 — update learning-progress sheet contract (2026-12-21)

The next exact-head CI run passed the prior Bottom Sheet contract but exposed one more stale source assertion in `wird-025-027-learning-progress.test.mjs:50`. It required `position:fixed; inset:auto ...` while the verified shared CSS now explicitly anchors the sheet container from viewport top to the persistent-navigation edge. Update only that regex to the current inset; keep the z-index and overscroll assertions intact. This is a source-contract alignment, not a runtime change or a relaxed test.


## WIRD-073 — update persistent-navigation accessibility contract (2026-12-21)

The next `npm run check` failure on ca0760c1ac6a883396ae3fe5f5dcba3ba83e2770 was another obsolete source regex, in `wird-063-067-accessibility-contract.test.mjs:43`. It still asserted the old `inset:auto` container. Update it to the explicit full-height `inset:0 0 calc(nav-height + 2px) 0` container while preserving safe-area, 44/48px touch-target, and persistent-navigation assertions. Runtime remains unchanged.


## WIRD-074 — fill the fixed sheet viewport instead of shrinking to content (2026-12-21)

**Exact Playwright failure on 0d5b54d5421a16c7d9db93674b0de0fd715c1518:** bottom-sheet-visual.mjs:139 measured the admin notification form at y=506.06 while the persistent nav began at y=780. The form was internally scrollable (overflow-y:auto, scrollHeight=440, clientHeight=433), the nav was visible and hit-testable, and the route transform was neutralized. The failure is the 274px bottom gap: the sheet's height:auto!important override let the fixed flex container shrink to its intrinsic content height despite the top/bottom insets.

**Correction:** retain the explicit top=0 and bottom=nav-height+2px insets, but set the container height and max-height explicitly to calc(100dvh - var(--wird-bottom-nav-height) - 2px). This makes the existing display:flex; flex-direction:column; justify-content:flex-end stack occupy the full available region, keeping summary + scroll surface bottom-aligned exactly above the nav. Add a source contract for the explicit height. Preserve internal overflow, 2px clearance, visible/hit-testable navigation, and 80dvh form cap. Re-run bottom-sheet-visual and the full role matrix at 390px/1440px.


## WIRD-075 — wait for teacher assessment sheet entrance animation before measuring (2026-12-21)

**Exact Playwright evidence on 85c606d96c96bf9e716d68ff48ded0a6b00fc345:** the shared Bottom Sheet visual check passed after waiting for its final geometry. The role matrix's teacher-assessment special-case opened the portal sheet and measured immediately, without the animation-settled wait already used by the matrix's regular sheet candidates. It reported overlay bottom=778, nav top=780, but the form bottom=810 (30px apparent overlap) while the 0.34s translate3d entrance animation was still running. This is a test race: the details overlay is at its final viewport position while its child surface is still visually translated by the in-progress entrance animation.

**Correction:** before reading teacher assessment geometry or capturing its screenshot, wait until all animations in the open sheet subtree are no longer running, with a bounded 12s timeout, matching the established wait in the generic role matrix. Do not change runtime CSS or relax the 2px clearance assertion. The settled final form surface must still finish at least 2px above the visible, hit-testable bottom navigation.


## WIRD-076 — validate the visible sheet surface, not its full-height overlay (2026-12-21)

**Exact build-browser fixture failure on 98291bd1cfd573bd60443da65d48b0608f188859:** the admin Bottom Sheet overlay correctly spans y=0..778 so its fixed flex container can bottom-anchor above the 780px navigation. The test incorrectly applied the 80dvh visible-sheet cap to that full-height overlay (778px > 675.2px), even though the actual form surface was 433px tall, internally scrollable, and the nav remained visible and hit-testable. The same test also accepted up to 2px of overlap through an absolute-difference check, rather than requiring a 2px clearance.

**Correction:** measure the actual visible sheet stack from the summary header's top to the form's bottom and apply the 80dvh cap to that surface, not the viewport-filling overlay. Wait until the entrance animation is fully settled, then require form.bottom <= nav.top - 2. Tighten the shared admin-form visual assertion to the same 2px clearance and update the source contract. Preserve the full-height overlay, internal scroll proof, and navigation hit test.


## WIRD-077 — align shared geometry guard with two-pixel navigation clearance (2026-12-21)

The source-contract test correctly caught one remaining one-pixel threshold in the shared bottom-sheet visual helper: its generic sheetBottom guard still rejected only overlap beyond navBox.y-1. Tighten the helper itself to reject any sheet bottom below navBox.y-2, matching the owner-required physical 2px clearance already enforced by the role matrix and admin form checks. No runtime CSS change.


## WIRD-077 — protect profile and lesson sheets from fractional bottom-edge overlap (2026-12-21)

**Exact Playwright geometry on PR build merge commit `89702a6188bfe31ef437b56c6aea0d611288d954`:** profile editor sheet `position:fixed`, computed `bottom:66px`, nav top `y=780`, sheet bottom `y=778.0543823242188` (the CSS transform matrix had a residual `0.0543738px`), leaving `1.9456px`, which narrowly fails the required 2px clearance. This is real fractional-layout tolerance, not a missing navigation or a sheet covering its hit area.

**Correction:** increase the shared profile/lesson sheet bottom inset from navigation-height + 2px to +4px, giving a robust fractional-pixel margin while keeping the bar visible and interactive. Preserve the 2px test threshold; do not weaken assertions. Re-run the profile, lesson, teacher and admin sheet browser checks at 390px.


## WIRD-078 — correct the settled-animation predicate scope (2026-12-21)

**Exact CI log on `78f0d965aa27d15f21048e9419438de5cc3dd261`:** the shared Bottom Sheet visual script reached the teacher/admin sheet checks, then `page.waitForFunction` threw `ReferenceError: el is not defined` at line 122. The predicate's local DOM reference is named `sheet`; the animation-settled check accidentally referenced `el`, which is used only in the neighboring Playwright callback. This is a test-script variable-scope bug, not a runtime layout failure.

**Correction:** call `sheet.getAnimations({subtree:true})` in the wait predicate. Keep the bounded wait, 2px geometry assertion, and runtime CSS clearance fix unchanged.


## WIRD-079 — route the dense teacher assessment editor to a dedicated page (2026-12-21)

**Exact journey failure on `91f982ccf1ee3c1ac4b212a641cffe899cd0c4db`:** the full teacher→assessment journey reached `/teacher?tab=student-evaluations` and timed out waiting for a `تقييم طالب` entry point. Source inspection confirmed the route rendered only a generic `تقييم` button and opened a forced Bottom Sheet containing seven data-entry groups (completed class, student, overall rating, four skill scores, notes and homework). The page-level scenario already specifies the crowded-form exception: `.assessment-editor-page`, a dedicated non-fixed page, with the heading `تقييم طالب بعد الحصة`.

**Correction:** keep ordinary teacher/admin forms in the shared Bottom Sheet, but move this dense post-class assessment to a dedicated scrollable page. Provide the explicit `تقييم طالب` entry action, a back-to-assessments control, and a full-page heading. After a successful save, return to the assessment history so the newly saved entry is immediately visible. Keep all existing session ownership, completed-session, attendance and required-score guards unchanged. This is the intended crowded-form exception, not a relaxation of the Bottom Sheet contract.


## WIRD-080 — keep the crowded assessment page within the existing CSS budget (2026-12-21)

**Exact validation output on `2f56e178fffc94a3a838ff1f712c6410be33954b`:** the application build itself completed, but the enforced initial CSS gzip budget was exceeded by 38 bytes (`40688` vs `40650`). The new page-only CSS rule caused the small increase; do not raise the repository's bundle budget for this one page.

**Correction:** remove the page-only stylesheet addition and move the minimal full-page layout properties to the assessment page's existing JSX section as inline styles. Keep the same 100vh page geometry required by the crowded-form browser journey, and preserve the shared CSS bundle budget.


## WIRD-081 — preserve the source contract for the crowded-form exception and bundle headroom (2026-12-21)

**Exact CI evidence on `61c81c47dd88a32123af38d09bc9409698ec13a4`:** validation still expected the old teacher-assessment portal Bottom Sheet; the new full-page assessment correctly invalidated that stale assertion. The application build also exceeded the 210000-byte initial JavaScript gzip budget by 86 bytes (`210086`).

**Correction:** update the smoke source contract to explicitly require the dedicated `.assessment-editor-page`, its post-class heading and `تقييم طالب` entry action, while retaining the minimum count of closed-by-default disclosures and Bottom Sheet style contracts for the remaining forms. Reduce page-only inline layout to `minHeight: 100vh`, which is the only geometry requirement in the journey and avoids unnecessary initial-JS bytes. Keep the bundle limits unchanged.


## WIRD-082 — align the teacher assessment locale contract and trim initial JS headroom (2026-12-21)

**Exact CI evidence on `1deaf88c2c3e487b412d1ad4432ef35661825c88`:** the locale contract still required the former generic `تقييم / Assess` action, while the new dedicated page intentionally exposes the clearer `تقييم طالب / Assess student` action and `تقييم طالب بعد الحصة / Post-class student assessment` heading. The initial JS bundle exceeded its hard gzip budget by 16 bytes (`210016` vs `210000`).

**Correction:** update the localization contract to require the new bilingual entry action and page heading. Remove the assessment page's nonessential eyebrow and descriptive sentence; retain its accessible H1 and the 100vh page minimum. This preserves the crowded-page behavior while restoring bundle-budget headroom without changing the limit.


## WIRD-083 — use the page's native heading instead of incomplete PageTitle props (2026-12-21)

**Exact TypeScript build failure on `f4627cb5b99df3868c7a9826a852a7dd79f904e2`:** `PageTitle` requires `eyebrow`, `title`, and `desc`; removing the nonessential props to recover initial-JS budget left only `title` and correctly failed TS2739.

**Correction:** render the same bilingual accessible page heading as a native `h1` inside the dedicated page section. Preserve the 100vh page minimum and the full content form; this avoids the unused eyebrow/description bytes and keeps the strict TypeScript and bundle budgets intact.


## WIRD-084 — assert the native assessment-page heading correctly (2026-12-21)

**Exact smoke-check failure on `3917f91d7b9bb650d84cda51b280495114f2d6be`:** the dense assessment page correctly renders its bilingual accessible title as a native `<h1>` to avoid the nonessential PageTitle props and stay under the initial-JS budget. The source-contract assertion still searched for the old `PageTitle title={...}` form, so it failed even though the page heading and entry action were present.

**Correction:** assert the actual native `<h1>` plus the same bilingual title; keep the closed-form count, Bottom Sheet contracts for other forms, login/chat exceptions, and no-forced-sheet check intact.


## WIRD-085 — wait for the profile-sheet entrance animation before measuring geometry (2026-12-21)

**Exact Playwright evidence on `b7b94171936f049f20b1f410e75812a520ad1819`:** profile editor sheet had computed `bottom:68px` and a residual transform matrix translation of `0.714773px` at the moment `boundingBox()` ran. The test measured immediately after the navigation settled, without waiting for the sheet's own entrance animation; the apparent gap was only 1.52px during the transition. The role-specific teacher/admin checks already wait for subtree animations to finish, but the shared profile/lesson helper did not.

**Correction:** make the shared helper wait until every animation in the sheet subtree has settled before measuring either sheet or navigation geometry. Keep the real 2px clearance assertion and the +4px runtime offset unchanged; do not inflate the offset or weaken the check to compensate for a mid-animation measurement.


## WIRD-086 — audit the crowded teacher assessment as a full page, not as a Bottom Sheet (2026-12-21)

**Exact role-matrix failure on `5cbd9d1b9f395c9b34b4e7c28d907b0640964902`:** the shared sheet visual check passed with 4px clearance above navigation. The role matrix then timed out searching for `details.form-disclosure[data-os223-presentation="sheet"]` around the teacher assessment, because the product flow now correctly classifies that seven-control assessment as a crowded page. This is a stale QA expectation, not a missing editor.

**Correction:** render the dedicated assessment page inside the existing `data-os223-presentation="page"` disclosure policy so mobile navigation is replaced only for this crowded page. The role matrix now verifies the page is open, non-fixed, at least viewport-height, horizontally contained, and hides mobile navigation at 390px; it captures a dedicated assessment-page screenshot and returns via the page's back action. Ordinary teacher/admin forms remain subject to the Bottom Sheet checks and their 2px nav clearance.


## WIRD-087 — let the shared form policy classify the assessment page (2026-12-21)

The shared `FormPresentationPolicy` in `main.tsx` already detects the seven-control assessment form and assigns `data-os223-presentation="page"` to its parent disclosure. Avoid duplicating that state in JSX: render the open disclosure with a hidden empty summary and let the existing policy classify it. This also removes the redundant summary label/inline display style, restoring the initial JavaScript gzip budget without changing the page, nav replacement, or form behavior.


## WIRD-088 — recover the last 11 bytes of initial JavaScript headroom

**Exact CI evidence on `8732be92bde8375674cc5aabe37dee403fbbd031`:** the initial JS gzip budget was still exceeded by only 11 bytes (`210011` vs `210000`). The full-page assessment already contains a long multi-field form; the inline 100vh min-height object was redundant payload. Remove that inline style and let the page content establish its natural scroll height; the dedicated-page matrix still asserts that the resulting page fills the viewport and remains non-fixed. Do not raise the bundle limit.


## WIRD-089 — assert the page-presentation policy in its actual stylesheet source (2026-12-21)

**Exact validation failure on `e88dec759a381278c85f9a3d1ff5ba6f7a0c666b`:** smoke-check's `readStyleSource()` intentionally concatenates only CSS files imported by `styles.css`; `bottom-sheet-standard.css` is loaded as a separate stylesheet, so `styles.includes('.form-disclosure[open][data-os223-presentation]')` was checking the wrong source. The actual mobile page-nav replacement rule lives in `src/bottom-sheet-standard.css`.

**Correction:** read that shared stylesheet explicitly in the smoke check and assert its real `body:has(details.form-disclosure[open][data-os223-presentation="page"]) .mobile-bottom-nav` rule. Keep the application rule, hidden summary, and policy-driven crowded-page classification unchanged.


## WIRD-090 — count only the remaining compact Bottom Sheet forms

**Exact smoke-check failure on `11115af5bfe0aa5541302bb0e728ba65ff959fcd`:** the closed-by-default form count still required at least six `<details>`-wrapped forms after the dense teacher assessment was intentionally removed from the Bottom Sheet category. Five ordinary compact disclosures remain; the assessment is now audited separately as a page. The policy and all other assertions remain valid.

**Correction:** set the minimum ordinary Bottom Sheet disclosure count to five, while retaining the separate dedicated assessment-page, login/chat, and navigation-policy assertions.


## WIRD-091 — match the assessment page class assertion to its panel wrapper

**Exact smoke-check failure on `25551c9788df4f4e4965951c3bb3ed934051de83`:** the page is rendered as `<section className="panel assessment-editor-page">` so it retains the shared panel surface. The source contract searched for the narrower exact attribute `className="assessment-editor-page"`, which cannot match a multi-class wrapper.

**Correction:** assert the stable `assessment-editor-page` class token itself; retain all other Bottom Sheet count, page, localization, login/chat, and stylesheet-policy assertions.


## WIRD-092 — update the G9 open-disclosure exception for the crowded assessment page

**Exact validation failure on `33b8904cc3d8b8b5e48002e61c14e33c2272b2d9`:** G9 still allowed one mounted-open details disclosure only when it was the former teacher assessment portal with `data-os223-presentation="sheet"`. The new implementation intentionally keeps one open disclosure for the crowded assessment page; the shared policy classifies its seven controls as `page`, not `sheet`.

**Correction:** keep the invariant that no more than one details disclosure may mount open, and make its sole allowed exception the `assessmentSheetOpen` full-page wrapper with a hidden summary and `.assessment-editor-page`. All ordinary named forms remain closed by default.


## WIRD-093 — match the G9 page-class check to the shared panel wrapper

**Exact G9 failure on `7ba7767f2075aad67a3878a208cbe40c337cb0be`:** the updated mounted-open exception matched the new `<details>` wrapper, but its second check again required the exact `className="assessment-editor-page"` attribute. The actual wrapper is `className="panel assessment-editor-page"`; the page token is present and correct.

**Correction:** assert the stable `assessment-editor-page` token without requiring it to be the only class, and update the assertion description to identify the crowded page exception.


## WIRD-094 — restore full-page assessment height and keep page disclosures scrollable

**Exact 390px matrix evidence on `2bdff5e7327fe613531aba42a747240423fa40f3`:** the assessment disclosure was correctly classified as `page`, open, non-fixed (`position:relative`), and its mobile navigation was hidden. However, the section height was only `678.7px` in an `844px` viewport, failing the full-page contract. The form itself was `1030px` tall and its parent overflowed because the page lacked a viewport minimum. In addition, `FormPresentationPolicy` treated every open disclosure as a modal and set `body{overflow:hidden}`, which prevents a dedicated page from using normal document scrolling.

**Correction:** restore only `minHeight:100vh` on the page section, and make the shared form policy lock body scrolling only for disclosures classified as `sheet` (profile/lesson/drawer modal behavior remains unchanged). A crowded page stays non-fixed, fills the viewport, scrolls as a page, and replaces mobile navigation; compact sheets continue to scroll internally and preserve the bar.


## WIRD-095 — trim the assessment page back-action label to preserve the JS budget

**Exact build evidence on `45a7282df5aa0df3f3299732f5b2d9f6646a6b5b`:** the initial JavaScript gzip budget was exceeded by 18 bytes after restoring the required 100vh page minimum. The assessment page's back action used an unnecessarily long bilingual label.

**Correction:** shorten the visible accessible label to `رجوع / Back`, retaining the same back-to-assessment-history behavior and the full-page 100vh geometry. Update the role matrix selector to the new accessible name. Do not change bundle budgets.


## WIRD-096 — restore JS budget while allowing document scroll on crowded pages

**Exact CI evidence on `c1dd2b9c345fda86317dfea2179233bae2eb5b81`:** the initial JavaScript gzip bundle was 210034 bytes, 34 bytes above the 210000-byte budget, after adding a page-aware branch to the runtime modal body-lock predicate. The crowded page needs normal document scrolling; the existing body lock still treats every open disclosure as modal.

**Correction:** restore the compact runtime modal predicate to its established form and apply a narrowly scoped CSS `overflow:auto!important` override only while an open disclosure is classified as `page` at mobile widths. The shared sheet body lock, Bottom Sheet focus behavior, and separate page-nav hiding remain unchanged; the runtime bundle stays within budget.


## WIRD-097 — make the crowded teacher assessment a true standalone page

**Engineering decision:** the assessment's long form should not be wrapped in an open `<details>` disclosure at all. Although the shared presentation policy could classify it as `page`, that still left the editor inside modal/focus-management machinery and added unnecessary initial-JS bytes. The owner rule is explicit: genuinely crowded forms become a new page, not an open Bottom Sheet/disclosure.

**Correction:** render `.assessment-editor-page` directly as the teacher route's full-page surface, retain its 100vh minimum and the `رجوع / Back` action, and hide the persistent mobile nav only while this dedicated page is mounted. With no open disclosure, normal document scrolling and focus behavior work naturally. The role matrix audits the standalone page's non-fixed geometry, viewport height, horizontal bounds and nav replacement. G9 now requires zero mounted-open disclosures; all compact named forms remain closed by default and remain Bottom Sheets when opened.

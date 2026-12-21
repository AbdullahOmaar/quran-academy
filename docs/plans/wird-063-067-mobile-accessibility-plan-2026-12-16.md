# WIRD-063..067 — Mobile shell, theme, localization and accessibility

Date: 2026-12-16
Repository: `AbdullahOmaar/quran-academy`
Branch: `feat/wird-063-067-mobile-accessibility-2026-12-16`
Base: `1180c4e3e3df193b5d4d86389e33537367c40436`

## Goal
Harden the existing Wird/Nusuk-inspired application shell and shared overlay patterns. Reuse the current drawer, shared form disclosure policy, design tokens, and bottom navigation; do not rebuild the UI or introduce a parallel component system.

## Inspected baseline
- `App.tsx` already contains the avatar-triggered navigation drawer, notification popover, theme switch, language switch, and persistent mobile navigation.
- `main.tsx` already classifies short disclosure forms as sheets and crowded forms as full pages; it currently closes all open disclosures on Escape and does not own a complete focus lifecycle.
- `bottom-sheet-standard.css` already positions shared/profile/lesson sheets above the mobile navigation and preserves the navigation.
- `design-system.css` already has dark theme rules and focus styles, but the theme surface/token coverage and minimum readable type sizes need a measured audit.
- Existing localization uses Arabic/English dictionaries and some `bdi`/direction-aware fields; mixed user text needs a consistent `dir=auto` policy.
- `axe-core` is not currently declared in the web package dependencies.

## Scope and implementation
### WIRD-063 — Overlay stack and focus
- Keep the existing drawer opaque and internally scrollable.
- Introduce one top-layer policy for drawer, notification popover, and disclosure sheets.
- Escape and backdrop clicks close only the highest active layer.
- Modal layers trap Tab/Shift+Tab and restore focus to the exact opener after close.
- Preserve nested menu scroll and keyboard navigation.

### WIRD-064 — Persistent bottom navigation
- Reserve bottom content space equal to the fixed navigation plus safe-area inset.
- Keep sheets/backdrops above the navigation edge; do not hide the navigation for sheets.
- Keep navigation and primary touch controls at least 44px high/wide.
- Retain dedicated full-page presentation for crowded forms.

### WIRD-065 — Dark mode
- Consolidate surface, text, border, muted, accent, and focus colors into shared CSS tokens for light and dark themes.
- Apply tokens across app shell, forms, sheets, navigation, menus, cards, and empty/error/loading states.
- Apply persisted theme before first paint where possible and keep the current `ward-theme-v1` preference key compatible.

### WIRD-066 — English and mixed-direction content
- Use `dir=auto` for user-entered/mixed-direction text and `bdi` for interpolated values that must not reorder surrounding copy.
- Preserve English duration formatting including the exact `45 min` form.
- Add regression checks for visible Arabic leftovers in English shell labels and for direction of mixed content.

### WIRD-067 — Measurable accessibility
- Ensure one main landmark, named navigation landmarks, dialog labels, form labels, and visible keyboard focus.
- Enforce a 12px minimum for readable visible interface text (excluding icon-only decoration and legally/technically required hidden text).
- Add axe-core CI checks for critical/serious violations on representative role routes and overlay states.
- Fix all critical and serious violations introduced or exposed by this batch; document any pre-existing blocked finding rather than suppressing it.

## Files expected
- `apps/web/src/App.tsx`
- `apps/web/src/main.tsx`
- `apps/web/src/styles.css`
- `apps/web/src/design-system.css`
- `apps/web/src/bottom-sheet-standard.css`
- `apps/web/scripts/*` contract and Playwright checks
- web package dependency/lock files only if needed for axe-core
- `docs/evidence/wird-063-067-2026-12-16.md`

## Validation
1. Run the focused contract tests and localization/accessibility checks.
2. Run web production build and full `npm run check`.
3. Run Playwright at 390px for student, teacher, and admin: Arabic/English, light/dark, drawer focus/scroll/Escape/backdrop, nested sheet close behavior, safe-area/navigation geometry, and mixed-direction content.
4. Run axe-core on representative routes and open overlays; zero critical/serious violations.
5. Push once after local validation; then require all CI checks on the exact PR head.
6. Merge only when all required checks are green; verify automatic Cloudflare Pages deployment and the exact deployed bundle with 390px live checks.

## Acceptance and constraints
- One branch and one writer until PR merge/closure.
- No changes to PR #200.
- Existing Nusuk/Wird components remain the UI/UX reference; no redesign from zero.
- Forms use the existing Bottom Sheet pattern; sheets rise from below the persistent bottom navigation and scroll internally. Crowded forms remain full pages.
- Plan prices/packages remain sourced dynamically from the admin-managed catalogue; do not hardcode or change values.
- Unreleased capabilities show a designed “قريبًا / Coming soon” state, never a raw runtime error.
- Payment provider, currency defaults, refunds, production secrets, and other owner-only decisions remain untouched.

## CI findings and corrective plan (2026-12-16)
The first full 390px axe run exposed concrete accessibility defects: color-contrast violations on student/teacher/admin surfaces, bottom-navigation labels computed at 10.88px because the navigation is portalled outside the scoped app-shell typography rule, and one drawer focus-return failure.

Corrective steps:
1. Include axe node selectors and failure summaries in CI output so each contrast defect can be traced to its actual element.
2. Set an explicit 12px minimum and readable foreground token on the portalled mobile navigation labels.
3. Restore focus to the avatar trigger after the drawer's React state has committed closed, rather than relying only on the mutation observer timing.
4. Re-run the exact-head full CI and 390px axe matrix; do not merge or relax WCAG/12px assertions unless every critical/serious violation is resolved.


## Second corrective pass — exact axe findings (2026-12-16)

The diagnostic CI run on head `2ac7289b28b5918a374159833237a5d83fe40a4a` confirms the production build and `npm run check` pass, but the 390px axe gate fails on actual foreground contrast:
- Student: 7 color-contrast nodes, primarily `.compact-focus-line > span`, `.compact-feedback`, `.achievement-count`, earned/empty-state captions, and overview card labels.
- Teacher: 5 color-contrast nodes, including the same muted captions, `.eyebrow` (gold on pale surface), and overview labels.
- Admin: 7 color-contrast nodes, including `.admin-ops-card > small`, compact-focus labels, and overview captions.
- Student/admin drawer focus-return assertions fire immediately after the drawer's open class is removed. The existing `OverlayFocusPolicy` restores the exact captured opener on the next animation frame; the test must await that observable focus state rather than sample before the scheduled frame.

### Corrective actions
1. Add scoped light-theme foreground overrides for the exact failing text classes, choosing dark green/ochre values with at least 4.5:1 contrast on the audited light surfaces. Preserve the existing dark-theme muted token behavior.
2. Change the axe browser assertion to wait (bounded) until the exact `.top-avatar-button` is the active element after drawer close; keep the focus-return requirement intact.
3. Re-run focused tests, production build, full `npm run check`, and the entire 390px axe/visual CI matrix. Any remaining selector must be fixed from the new axe output; do not suppress or downgrade the gate.
4. No branch/PR expansion. Keep PR #203 and the current branch as the sole active workstream. Do not touch PR #200.


## Third corrective pass — residual selector ownership (2026-12-16)

After the second pass, the complete axe matrix reduced the remaining contrast failures to exactly three nodes:
- Student achievement detail: `.achievement-card > div > small` (foreground `#828f88` on white, 3.36:1).
- Teacher profile handle: `.profile-username` rendered as `bdi` (foreground `#748078` on `#fffefa`, 4.07:1).
The previous grouped selector did not reliably own these two component-specific declarations. Focus restoration now passes for student, teacher and admin.

### Single corrective action
Move the contrast correction to the exact owning component selectors: `.achievement-card > div > small` and `.profile-username`. Use `#52645a` in light mode (measured contrast >6:1 on the audited surfaces) and explicitly preserve the existing dark-mode muted token. Re-run the full exact-head CI; do not merge while axe reports any serious/critical contrast node.


## Third corrective pass — latest 390px axe evidence (2026-12-16)

Exact-head run `49862463715` / job `153650672132` confirms build and preview startup complete; the axe gate now reports only two remaining light-theme foreground issues:
- Student achievement card caption `article[aria-label="عشر حصص مكتملة · لم يكتسب بعد"] > div > small`: `#828f88` on white, 3.36:1.
- Teacher topbar handle `bdi.topbar-username`: `#748078` on `#fffefa`, 4.07:1.

The prior generic selectors did not match the actual component-owned selectors with enough specificity. Next change is deliberately narrow: set `.achievement-card small` and `.topbar-username` to an accessible dark muted foreground in light mode, retain the existing dark theme tokens, then rerun the full exact-head build/check/390px axe matrix. The focus-return wait now passes for both student and teacher drawer states; no focus assertion was reported. No test threshold is relaxed.


## Fourth corrective pass — composited opacity root cause (2026-12-16)

Latest run `49863382356` passed production build and full `npm run check`, and the drawer focus-return assertions no longer appear. Axe still flags only the locked student achievement caption. Inspection confirms the caption is inside `.achievement-card.locked`, whose legacy `opacity:.72` composites every child foreground against white; setting the child color alone cannot achieve 4.5:1. Correct the root cause by removing opacity from the locked card and keep the visual state distinct through its existing lock/status styling and muted foreground, not translucent text. Re-run full CI; do not weaken axe.


## Fifth corrective pass — hidden navigation remains tabbable (2026-12-16)

After removing the locked-card opacity, the next 390px axe run advances past the student achievement contrast error and reports one new issue: `.mobile-bottom-nav` is marked `aria-hidden=true` while its React Router links remain tabbable when scroll-direction logic hides the nav. Correct the actual interaction contract: hidden nav links receive `tabIndex=-1`, visible links return to `tabIndex=0`, and the nav must not transition to hidden while focus remains inside it. Keep the visual hide-on-scroll behavior for ordinary pointer/scroll use. Re-run full build/check and the complete axe + bottom-sheet/live matrix.


## Sixth corrective pass — complete journey exposes app-bar control overlap (2026-12-16)

Latest exact-head run `49864120735` passed the 390px axe audit, profile/shell geometry, Bottom Sheet-above-navigation checks, role shell/direction checks, and Arabic/English live homepage capture (HTTP 200, no browser errors). The full student-teacher-admin journey then failed on the teacher overview at 390px:
`controlsOverlap:true`, while viewport/document/body widths are all 390px, all three app-bar controls are visible, owner order is correct, and heading is below the topbar. The captured screenshot shows the profile, notification and language controls crowded against the long greeting. The live demo journey is separately blocked by the six missing `LIVE_DEMO_*` owner secrets; no credentials or localStorage bypass was attempted.

### Corrective plan
1. Inspect the actual 390px app-bar flex sizing and all three controls in `App.tsx`/shared styles; keep the required profile → notifications → language order and all three visible. Give each control a non-shrinking fixed touch box and a measurable gap; let only the greeting text column shrink/wrap/ellipsis without crossing into the action group.
2. Improve the scenario geometry diagnostic to report which control pairs overlap, preserving the overlap gate.
3. Run the scenario journey, then full build/check/axe/390px sheet and responsive suite. Confirm no remaining overlap at student/teacher/admin and no horizontal overflow.
4. Re-run exact-head workflow checks after the final push. Do not merge until every required CI gate is green. Keep PR #203 as the only branch; PR #200 untouched.


## Exact-head 390px axe follow-up — 2026-12-20
- The candidate preview accessibility artifact `responsive-profile-visual-proof` showed the student/base route had three serious color-contrast nodes: `.compact-focus-line > span:nth-child(2)` at 4.46:1 (#73787b on white), plus the third `.compact-stats` caption at 4.39:1 (#65756c on #f5f3f0; reported through two selectors). Student drawer, teacher base/drawer and admin base/drawer had no axe violations; no visible text fell below 12px.
- The rendered nodes are inside the internal app shell and use component-owned light-theme captions. The existing contrast selector group was losing to more specific internal theme rules. Increase that group's specificity with the stable `#root .app-shell` scope; retain the already-selected AA-safe #52645a foreground and leave dark mode and the public landing untouched.
- Acceptance: rerun `accessibility-axe-390.mjs` on the exact PR preview; all student/teacher/admin base and drawer states must pass WCAG 2.1 A/AA and the 12px floor. Preserve the existing contrast test and add explicit contract coverage for both student nodes.

## Seventh corrective pass — admin release badge contrast (2026-12-21, exact head 7e876349)

The full 390px axe gate on exact head `7e87634907408e83d38d9372b2b8ce743f39b128` failed only at the admin/base release badge:
- Selector: `aside[aria-label="حالة الإصدار"]`
- Foreground/background: `#748078` on `#fffefa`
- Measured contrast: `4.07:1`; required WCAG AA normal-text contrast: `4.5:1`.

The badge used `--ui-muted`, which intentionally remains a subdued card-caption token but does not have enough contrast for this fixed 12px release-status text. This is a component-specific source issue, not a reason to relax the axe threshold.

### Narrow source correction
- Change only the release badge foreground to the existing theme-aware `--card-text` token (light: `#263b34`; dark: `#edf1e9`). This preserves dark-mode legibility and keeps the Nusuk visual system.
- Extend the existing WIRD-067 source contract to pin the badge to that contrast-safe token.
- No global typography/color changes, no axe exclusions, no threshold changes, no screenshot changes, no retry changes.

### Acceptance
Rerun the complete build workflow including all six role/drawer axe states at 390px and the independent live-production role matrix. Do not merge until every required gate is green on the same SHA. The two-account Mushaf sync remains unproven until a real independent-session proof runs; the missing `LIVE_DEMO_MUSHAF_SESSION_ID` remains explicit debt.

### Contract-test correction on follow-up head cbe603bc
The source color correction was applied, but the new source-contract assertion initially used a regular-expression escape that did not match the literal TSX string. The existing test correctly failed rather than silently passing. Replace only that assertion with an exact source-string inclusion check; keep the color implementation and every runtime acceptance gate unchanged. Rerun the complete validation/build/live workflow on the resulting exact head.

## Tenth corrective pass — remove transformed route containing block for chat and gate sign-in on boot completion (2026-12-21, exact parent head 4cc57896)

The live 390px geometry on the previous head was being compensated with a fixed `+13px` offset. Source inspection identified the actual containing-block cause: the fixed chat composer is nested under `.route-transition`, whose Nusuk entry animation applies `transform`. A transformed ancestor becomes the containing block for `position:fixed`, so the composer no longer anchors to the viewport/navigation edge. The existing chat override disabled `.dashboard-content` animation but left `.route-transition` transformed.

The earlier live class proof also showed a password grant could be initiated while `.academy-loader.visible` was still covering the login route during `restoreAcademySession`. The Auth helper now waits for that explicit boot state before submitting, while retaining one password grant and the unchanged 30-second response timeout.

### Narrow source corrections
- Remove the compensating `+13px` offset; restore the semantic `bottom:var(--wird-bottom-nav-height,68px)` positioning.
- Extend the existing form/Mushaf transformed-ancestor safeguard to `.chat-workspace`, disabling both dashboard and `.route-transition` animation/transform only on chat pages.
- Record computed `.route-transition` transform, composer bottom, navigation height and viewport height in the live role matrix; require the route transform to be `none` and keep the exact navigation-clearance acceptance window.
- Make the shared Auth helper wait for `.academy-loader` to become hidden before submitting; do not add retries, increase Auth timeout, or change role/data assertions.
- Update smoke and source-contract tests to pin the root-cause correction.

### Acceptance and outstanding service dependency
Rerun validate/build/Live QA/GitGuardian on the exact new SHA. Supabase Auth 500/504 caused by `context deadline exceeded` and internal Postgres `dial tcp [::1]:5432: operation was canceled` remain external service errors; they must still fail the gate if repeated. The live Mushaf two-account proof remains unverified unless `LIVE_DEMO_MUSHAF_SESSION_ID` is supplied and the independent session test actually passes.

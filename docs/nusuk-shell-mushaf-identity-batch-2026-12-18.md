# Wird Academy — Nusuk shell and Mushaf identity batch

Date: 2026-12-18
Base: main @ 155e5106789a08b27387b2141021a7f4a59066e3
Branch: redesign/nusuk-shell-mushaf-identity-2026-12-18

## Goal
Deliver one cohesive UI refresh across the public home, sign-in, student, teacher, and admin shells using the existing Wird application structure and the canonical Nusuk interaction/layout reference. Preserve all existing workflows, role permissions, routes, data contracts, and product behavior. This is a refinement of the existing application, not a rewrite.

## Reference inspected
- Canonical repo contract: docs/ui-ux-reference-nusuk.md (Nusuk first; preserve Wird identity).
- Current official Nusuk Google Play listing: https://play.google.com/store/apps/details?id=com.moh.nusukapp — observed 2026-12-18; listing says updated 2026-12-14. Screenshots 1–8 and official Nusuk web platform reviewed.
- Patterns to adapt: compact top action cluster, profile-led navigation, disciplined service hierarchy, clear grouped destinations, restrained gold emphasis, consistent outline icons, purposeful dark surfaces, concise content density, and explicit interaction states.
- Do not copy Nusuk logos, brand assets, or pilgrimage-specific visuals.

## Design direction
- Wird identity: deep Quran green as the dominant anchor; warm gold reserved for important state/ritual details; quiet neutral surfaces; high-contrast text.
- Distinctive Wird motif: a living Mushaf mark — a simple open Mushaf with a subtle page/leaf motion, SVG/CSS only. Loading state is a small gold orbit + Mushaf + three quiet dots; no video, large animation, or blocking splash.
- Keep Alexandria as the existing Arabic UI family unless visual evidence shows a concrete need to change it; retain the existing Amiri Quranic text role.
- Reuse existing Lucide outline icon family and current route/component architecture.

## Scope
1. App shell and navigation for all roles: app bar, avatar-led drawer, notifications, translation/language affordance, dark mode, persistent mobile navigation.
2. Public home and login: visual hierarchy, service discovery, conversion path, responsive sections.
3. Student, teacher, admin overviews and shared cards: reduce repeated/low-value UI, strengthen next-action hierarchy, keep role-specific actions visible.
4. Shared forms and overlays: preserve the existing Bottom Sheet policy. Compact forms open from below, remain above the mobile bottom nav by >=2px, scroll internally, and never cover the nav. Crowded forms remain dedicated pages.
5. Mushaf identity and loading: SVG/CSS assets and reduced-motion fallback, with no Quran engine/data changes.
6. Visual QA: Arabic/English, light/dark, 390px and 1440px; capture representative screens for all roles and key overlays.

## Explicit exclusions / owner gates
- Do not change database schema, RLS, auth behavior, pricing, packages, payment rules, or billing values.
- Prices/packages remain dynamic and admin-managed. Existing demo-mode pricing blocker remains BLOCKED-OWNER until the owner supplies a non-demo admin session and persisted pricing data.
- Real lesson journey remains BLOCKED-OWNER until a real non-demo lesson is assigned to the authenticated student/teacher accounts.
- Two-account Mushaf position sync and server restore remain BLOCKED-OWNER until owner-managed LIVE_DEMO_* sessions are supplied.
- PR #200 is explicitly excluded: do not inspect, comment, modify, close, or merge it.
- Do not disable Cloudflare Pages automatic deployments or make Cloudflare project configuration changes.

## Planned files
- apps/web/src/design-system.css — semantic tokens and shared component primitives.
- apps/web/src/styles/00-base-and-public.css — public home, login, and brand surfaces.
- apps/web/src/styles/02-role-overviews-and-shell.css — app shell, drawer, topbar, role overview hierarchy.
- apps/web/src/styles/03-forms-and-language.css and apps/web/src/bottom-sheet-standard.css — shared form/overlay visual alignment without weakening geometry contracts.
- apps/web/src/App.tsx — only if required for semantic shell grouping or SVG/CSS mascot integration; preserve routes and behavior.
- apps/web/src/WirdMushafMark.tsx (new) and focused stylesheet — SVG/CSS identity and lightweight loading state.
- apps/web/scripts/* — add/adjust visual and contract tests for identity, accessibility, reduced motion, and responsive behavior.
- docs/ui-ux-reference-nusuk.md — only update if a verified owner-approved rule needs clarification; otherwise leave canonical document unchanged.

## Checks
- npm run check
- npm run build
- existing bottom-sheet, role navigation, accessibility, i18n, responsive geometry, pricing/mushaf owner-gate, and home conversion contract tests.
- Browser visual matrix: 390px and 1440px, Arabic/English, light/dark, student/teacher/admin, open drawer, notification popover, and representative form sheets.
- No skipped required check counts as passed.

## Acceptance
- All core routes retain their current behavior and role boundaries.
- No horizontal overflow at 390px; no hidden primary action at 1440px.
- Topbar follows canonical RTL order: real profile photo → outline bell with small gold unread marker → translation glyph; hamburger remains separate.
- Drawer is closed by default and works with avatar, close, scrim, navigation, and Escape.
- All compact form sheets preserve >=2px mobile nav clearance, internal scrolling, and visible nav; crowded editors remain pages.
- Dynamic admin pricing code and values are untouched.
- New Mushaf mark/loading is SVG/CSS, fast, accessible, and respects prefers-reduced-motion.
- Owner blockers remain explicit; no demo fixture is reported as real production data.
- Merge only after all required checks pass on the exact PR head; deploy SHA and live evidence are checked separately.

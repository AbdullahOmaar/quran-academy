# Wird Academy — Nusuk shell refinement batch

Date: 2026-12-19
Base: main @ 7c1a317388ab35877479c2d11481205505708924
Branch: redesign/nusuk-shell-mushaf-identity-2026-12-19

## Goal
Refine the authenticated student, teacher, and admin workspace with Nusuk interaction patterns while retaining Wird's deep-green and warm-gold identity. This is a focused refinement of the existing application, not a rewrite.

## Hard boundaries
- Public homepage is frozen at its pre-#267 composition. Do not edit its JSX or public-home styles, and do not place the animated Mushaf in the homepage.
- PR #200 is out of scope and must not be inspected, modified, commented on, closed, or merged.
- Do not change routes, auth, RLS, database schema, Quran data, lesson behavior, pricing, package values, or admin pricing source.
- Keep dynamic packages sourced from the admin-managed catalogue; do not hardcode prices.
- Preserve the current 2px Bottom Sheet clearance above persistent mobile navigation and internal scrolling. Crowded editors remain dedicated pages.
- Owner-managed two-account Mushaf sync remains BLOCKED-OWNER and does not block this UI batch.

## Design system
- Use Nusuk as the interaction/layout reference, not as a source of brand assets.
- Keep Wird deep Quran green, restrained gold, existing Arabic type, and the approved outline icon family.
- Improve topbar, avatar-led drawer, navigation states, role cards, spacing, and intentional dark surfaces only within authenticated app-shell selectors.
- Preserve real profile navigation from student/teacher/admin member cards; separate nested actions must remain independently operable.

## Mushaf identity
- Keep the existing self-contained SVG.
- Animate page leaves, binding, ornament, base, and bookmark as separate parts.
- Use deep green cover and warm-gold accents; no whole-character spinner or remote media.
- Honor prefers-reduced-motion.

## Planned touched files
- apps/web/src/design-system.css — authenticated-shell semantic refinements only.
- apps/web/src/WirdMushafMark.css — independent part motion and green/gold identity.
- Existing app/profile/card and Bottom Sheet implementations are preserved unless a failing contract demonstrates a necessary scoped fix.
- This plan document records the batch; no public-home JSX or CSS file is in scope.

## Validation
- npm run check
- npm run build
- Existing Wird identity, direct-profile, pricing, responsive, role, accessibility, and Bottom Sheet contracts.
- Live browser screenshots and interaction checks at 390px and 1440px for student, teacher, and admin, with Arabic/English and light/dark states where available.
- Build, CI, deployment, and live verification are distinct evidence gates. Skipped checks do not count as passed.

## Acceptance
- Homepage remains unchanged.
- Authenticated app shell reads as one coherent Nusuk-inspired system in Wird colors.
- Profile cards open the actual profile directly and nested action controls continue to work.
- Sheets remain above the persistent nav, scroll internally, and do not hide the nav.
- Pricing remains dynamic and unchanged.
- New Mushaf motion is per-part and reduced-motion safe.
- Only merge when required checks pass on the exact PR head; verify deployed SHA and production separately.

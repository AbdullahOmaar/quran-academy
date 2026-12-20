# Wird Academy — Nusuk internal screens follow-through + Muse chat + Bottom Sheet verification

Date: 2026-12-20
Base: main @ 1e113c905b40fa8aa14a0b91041b90c40de18e3c
Branch: `redesign/nusuk-internal-followthrough-2026-12-20`
Owner hold: PR #305 remains open and must not merge or deploy pending the Owner's demo quick-access decision. This batch is independent, based only on main.
PR #200: forbidden / untouched.

## Inspection before implementation

- The canonical role destinations are already centralized in `apps/web/src/lib/role-navigation.ts`; preserve one route/action owner and do not add duplicate destinations.
- `apps/web/src/App.tsx` contains the current student and teacher Chat component (around line 689), admin read-only chat preview, and all internal role routes. The student/teacher thread already uses the existing account-scoped Supabase load/send/realtime/read-state services. Preserve those flows, sender identity, 5,000-character limit, and authorization.
- The student/teacher Chat header now uses a known profile image when available and a neutral outline avatar otherwise, with role context and a localized sync state (no demo label, fabricated presence, attachments, or microphone actions). The conversation styling now uses a restrained Muse-inspired hierarchy and message grouping.
- The fixed composer and message-only scroll behavior remain in `apps/web/src/styles/01-calendar-and-operations.css`; the new styling improves panel/message/composer hierarchy while retaining fixed positioning above mobile bottom navigation, desktop alignment, and safe-area padding.
- The first 390px predeploy audit exposed a second homework-title render path in authenticated lesson details (`App.tsx`), outside the Learning Modules view covered by #304. The exact leading `DEMO •` marker is now stripped at display time across student, teacher, and admin homework surfaces without changing stored records or ordinary title text; a focused regression contract covers each surface.
- `apps/web/src/bottom-sheet-standard.css`, `apps/web/src/main.tsx`, and `apps/web/scripts/bottom-sheet-contract.test.mjs` already own the shared Bottom Sheet behavior. Keep the sheet full-width on mobile, animated from below, internally scrollable, and at least 2px above the persistent bottom bar. Preserve page presentation for crowded forms and closed-by-default behavior. Do not add a second modal implementation.
- `apps/web/src/styles/02-role-overviews-and-shell.css`, `03-forms-and-language.css`, `04-social-learning-and-bottom-sheets.css`, and the semantic tokens in `design-system.css` already provide the internal shell and light/dark system. Reuse these tokens and current components. Audit remaining student, teacher, and admin routes; make only scoped internal hierarchy, spacing, and state improvements where the current route demonstrably diverges from the Nusuk reference.
- Package catalogue and pricing are admin-managed through existing `PlansAdmin.tsx` / sync services. No package mutation is in scope. Preserve the live values 8/40, 12/55, and 16/70 from the catalogue.
- The approved public homepage is frozen. Do not edit public home JSX, public sections, public header, public styles, login, or home content.
- Current #305 is held by the Owner. Its live-production QA run 50573556075 succeeded; build run 50573556025 was still running at inspection. No merge/deploy action will be taken on #305.

## Single implementation plan

### Goal
Complete a focused visual follow-through for the remaining authenticated student, teacher, and admin screens using Nusuk's current service-led hierarchy and the existing Wird component/token system; refine the student/teacher chat presentation using Muse's conversation pattern; verify and, only where necessary, correct the shared Bottom Sheet contract.

### Design and interaction constraints
1. Preserve Wird's semantic light/dark tokens, Alexandria interface font, Amiri Quran font, existing outline icon family, 4px spacing rhythm, and current motion/reduced-motion rules.
2. Keep the current app shell, profile-photo drawer entry, role navigation, and canonical routes. Each action has one entry point.
3. Chat: real contact identity, readable chronological messages, sender/read-state distinction, only the message list scrolls, composer fixed above persistent bottom nav and safe-area inset; no fake online state, no new unsupported controls.
4. Bottom Sheet: full mobile width; rise from below the viewport with a short motion; scroll inside; stop at least 2px above the bottom bar; bottom bar remains visible and interactive. Crowded forms remain dedicated pages. Sheets stay closed by default.
5. Dormant features render the existing localized designed «قريبًا» state rather than raw errors or unsupported actions.
6. Keep dynamic packages sourced from the admin catalogue; no hardcoded price/class-count display and no changes to owner-controlled financial data.
7. Approved home and login are out of scope; #200 is out of scope.

### Files expected in scope
- `apps/web/src/App.tsx`: chat presentation and narrowly scoped internal-route markup only; preserve all data and route behavior.
- `apps/web/src/styles/01-calendar-and-operations.css`: chat geometry/presentation only, preserving fixed composer and scroll contracts.
- `apps/web/src/styles/02-role-overviews-and-shell.css`: shared compact role cards, focus panels, action targets, responsive hierarchy, and reduced-motion behavior.
- `apps/web/src/styles/04-social-learning-and-bottom-sheets.css` and/or `apps/web/src/bottom-sheet-standard.css`: only if live/contract audit finds a specific Bottom Sheet defect; do not duplicate shared rules.
- `apps/web/scripts/`: focused regression/visual contracts for chat identity/composer and role-screen coverage; update existing checks only to match intended source changes.
- `docs/plans/`: this plan and final evidence report.
- `.github/workflows/live-production-role-mushaf.yml`: add this branch to the existing PR-preview QA allow-list only if the workflow currently requires an explicit branch entry. Do not disable or alter automatic production deployment.

Explicitly out of scope: public homepage and landing components/styles, login and demo quick-access behavior, Supabase schema/migrations/RLS, authentication/session identity, package data/prices, Quran data, Cloudflare deployment controls, PR #200, and publishing actions by Boss.

### Validation / acceptance
- First, complete inspection and preserve this plan before any application-code edit.
- Run targeted contracts: role navigation, UI sweep, responsive geometry, mobile hierarchy, chat communication, Bottom Sheet, admin pricing/Mushaf, localization/empty-state, and accessibility.
- Run full `npm run check` and `npm run build`; the existing CSS gzip budget remains 40,600 bytes and must not be reduced. Any measured CSS must remain within the unchanged budget.
- Run Playwright at 390px and 1440px for student, teacher, and admin, Arabic/English and light/dark where supported. Verify all internal role routes, chat scroll/composer geometry, Bottom Sheet internal scroll and bottom-nav hit target, no horizontal overflow, and no raw errors. Capture web and mobile screenshots as workflow artifacts.
- Verify by diff that public homepage/login files and pricing data are unchanged.
- Push only after all available local/remote checks are green. Re-run all required CI on the exact final head; skipped is not passed.
- Merge this batch immediately once build + validate + live-production-qa are green on the exact head. Do not merge or deploy #305.
- Let automatic Cloudflare deployment proceed. Separately verify deployed source SHA/bundle, HTTP 200, approved home title and packages, then inspect at 390px and 1440px and retain screenshots.

## Current evidence classification
- Read: main source and contracts listed above were inspected.
- Tested: no new-batch code has been changed or tested yet.
- Live: no new-batch deployment exists yet.
- Blocked/held: PR #305 merge/deploy awaits the Owner's explicit demo quick-access decision.

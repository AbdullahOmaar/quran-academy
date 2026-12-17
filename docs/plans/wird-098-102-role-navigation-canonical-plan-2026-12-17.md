# WIRD-098..102 — canonical role navigation and shell deduplication

Date: 2026-12-17  
Repository: `AbdullahOmaar/quran-academy`  
Base main SHA: `d4512ce202afe050d593a527e9e5ac969d35634e`  
Execution branch: `feat/wird-098-102-role-navigation-canonical-390`  
Predecessor: WIRD-093..097 merged as `d4512ce202afe050d593a527e9e5ac969d35634e`.  
PR #200: strictly excluded and untouched.

## Status and task-source boundary

This is an internal repository execution batch using WIRD-098..102 as implementation IDs. The current audit and connected project sources do not expose canonical Ous task records for WIRD-098 onward or a confirmed G8/PGOS mapping. These IDs do not assert an external task ID, owner, or status. Do not create or update Ous/PGOS records from this plan.

The documented G8 direction is architecture/deduplication. The concrete, verified duplication selected here is the role navigation source in `App.tsx`: each role has one `nav` array for the drawer and a separate `primaryNav` array for the persistent bottom bar, with overlapping destinations, independently authored labels, and duplicated icon/path metadata. `drawerNav` is then derived by filtering the first list against the second. This creates a drift risk: a route can appear in one navigation surface but not the other, or its path/icon can diverge.

## Why this batch is safe and cohesive

- It is a source-of-truth/deduplication change, not a new feature or visual redesign.
- Existing paths, labels, icons, order, primary-vs-drawer placement, selected-state behavior, and role restrictions must remain byte-for-byte equivalent in rendered output.
- The current Nusuk-aligned Wird app shell, drawer, bottom navigation, tokens, and interaction behavior are preserved. No new icon, spacing, card, color, or navigation pattern is introduced.
- No database, Supabase, Auth, RLS, Storage, Worker, payment, certificate, monitoring, price, or secret change is needed.
- It can proceed while owner-only blockers remain BLOCKED-OWNER.

## WIRD-098 — inspect and model the existing role navigation

- Record the current student, teacher, and admin drawer destinations and primary bottom-navigation destinations from the exact main source.
- Create one typed role-navigation descriptor with a single path and icon key per destination, a drawer label, and an optional primary-navigation label.
- Preserve the existing distinction between a destination's drawer label and its shorter bottom-navigation label (for example, “نظرة عامة” vs “الرئيسية”).
- Preserve all three supported roles only. Do not add guardian/parent roles or infer new permissions.

## WIRD-099 — derive both navigation surfaces from the descriptor

- Replace the two hand-maintained role arrays with one descriptor per role.
- Resolve the existing icon family and existing Arabic/English translation keys at the app-shell boundary.
- Derive the persistent bottom navigation from entries marked primary.
- Derive the drawer from the remaining entries in the same ordered descriptor.
- Preserve exact route URLs, query strings, label text, icon identity, ordering, and current profile/avatar drawer affordance.
- Keep the hamburger/profile/notification/language app-bar contract unchanged.

## WIRD-100 — navigation integrity contracts

Add deterministic tests proving:
- Every role has unique destination paths and unique stable navigation keys.
- Every primary destination is present exactly once in the same role's complete navigation descriptor.
- No role receives another role's route.
- All current destinations and primary/drawer ordering match the inspected baseline.
- Drawer labels and primary labels remain distinct where they are distinct today.
- The descriptor contains only student, teacher, and admin; no guardian route is introduced.
- Existing route guards remain the authorization boundary; navigation visibility is not treated as security.

## WIRD-101 — interaction and accessibility regression

Extend the existing Playwright shell/navigation journey to verify, for each role:
- Avatar opens the existing drawer; close button, scrim, Escape, and route navigation close it.
- Drawer profile link opens the active role's profile.
- The active destination receives the existing selected/current-page state.
- Bottom navigation contains exactly the existing four primary links and routes to the same destinations.
- Drawer and bottom navigation remain independently usable; no duplicate destination is rendered in the same surface.
- No runtime errors and no horizontal overflow at 390px.

## WIRD-102 — responsive evidence and release closeout

- Reuse the existing role shell and screenshot workflow; do not create a parallel visual system.
- Capture student, teacher, and admin navigation at 390px in Arabic/English and light/dark.
- Preserve the existing Bottom Sheet contract: compact forms rise from below the persistent bottom navigation, scroll internally, and do not hide or block the navigation; crowded editors remain dedicated pages.
- Run `npm run check`, `npm run build`, all required exact-head CI checks, and review the navigation screenshots/artifact.
- Squash merge only after every required check is green on the final exact head.
- Verify the automatic Cloudflare Pages deployment against the merge SHA and the live 390px public/role-navigation evidence separately.
- Authenticated live role checks remain BLOCKED-OWNER until the six owner-managed `LIVE_DEMO_*` secrets are supplied; never substitute a demo/localStorage fixture for authenticated production proof.

## Pre-implementation inspection completed

- `docs/os-remaining-groups-audit.md`: menu pages already exist; route presence alone is not visual/role acceptance.
- `docs/ui-ux-reference-nusuk.md`: current approved app-bar, drawer, icon, responsive, and interaction constraints.
- `apps/web/src/App.tsx`: separate role `nav` and `primaryNav` arrays plus `drawerNav` subtraction.
- `apps/web/src/lib/academy-model.ts`: supported role identities and role home paths.
- `apps/web/scripts/persistent-shell-navigation.mjs`: existing three-role 390px shell navigation journey.
- `apps/web/scripts/g2-role-acceptance.test.mjs`: current role route and role-scope contract.
- `apps/web/scripts/os-ux-mobile-hierarchy.test.mjs`: existing mobile hierarchy and Bottom Sheet contract.
- `docs/g7-i18n-empty-state-acceptance.md`: G8 architecture/deduplication must remain separate from the just-closed G7 acceptance work.

## Fixed constraints and owner blockers

- One implementation branch and one PR for this batch.
- PR #200 and its branch are not inspected, edited, merged, closed, or otherwise touched.
- No public web/search, Browser Use, or TinyFish.
- No hosted Supabase writes, migrations, Auth/account changes, secrets, Storage operations, Worker deployment, or production-data mutation.
- The six `LIVE_DEMO_*` secrets and `OS207_WORKER_SECRET` remain BLOCKED-OWNER.
- WIRD-048/051 decisions, WIRD-061 payment policy/provider, WIRD-062 certificate authority/legal text, WIRD-071 monitoring provider/retention/cost, and plan-price activation remain BLOCKED-OWNER.
- Prices and packages remain admin-managed and dynamic; no values are hardcoded or activated.
- Dormant capabilities retain their designed “قريبًا / Coming soon” state, never raw errors.
- Automatic Cloudflare Pages deployment remains enabled. No manual deployment or deployment-setting change.
- Do not mark any external Ous/PGOS task complete based on this internal implementation batch.

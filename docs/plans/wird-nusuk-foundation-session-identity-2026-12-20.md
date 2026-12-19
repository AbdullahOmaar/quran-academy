# Wird — internal Nusuk foundation and session identity hardening

**Base:** `af60b6df679843f95db10d59ff356d00321c32d3` (main)
**Working branch:** `feat/wird-nusuk-foundation-session-identity-2026-12-20`
**Scope:** one consolidated implementation branch. Structural/access-control work plus a first-screen scaffold; screenshot-informed visual implementation and owner approval remain blocked until the original image assets are actually accessible.

## Owner constraints carried into this batch

- Keep the approved public landing/home unchanged.
- Reuse the current app, role shell, route architecture, design system, icons, motion library, forms and Bottom Sheet implementation. No parallel page, duplicate component or new UI framework.
- Owner reports four original Nusuk screenshot files were uploaded, but they are not present in the currently accessible conversation or Library file index. Do not claim to have inspected them or infer visual details. Prepare the existing lesson-detail screen as the sample candidate; implement screenshot-specific visual changes only after the original images can be opened and compared.
- Keep every short form in a closed-by-default Bottom Sheet; the sheet rises from the bottom, spans the viewport, scrolls internally, and ends at least 2px above the persistent bottom navigation. Crowded forms remain dedicated pages.
- Dynamic admin-managed plans/prices remain the only source of truth. Do not change amounts, billing, services or payment data.
- Unready capabilities use the designed «قريبًا» state, never raw errors.
- Do not touch PR #200, reopen/close PR #301, alter deployment automation, or apply Supabase migrations / hosted data changes.
- No more than one active working branch.

## Audit — current implementation, before edits

### App shell, routes and screens
- `apps/web/src/App.tsx` is the current route composition and shared role shell entrypoint. It already contains `AppShell`, `SessionDetailPage`, `TeacherQuickActions`, `MeetingJoinControl`, and the student/teacher/admin route trees.
- `apps/web/src/lib/role-navigation.ts` is the centralized role navigation source; `role-navigation-contract.test.mjs` protects its route/role mapping.
- `apps/web/src/components/ProfileAcademicPanel.tsx` is lazy-loaded for the existing academic profile; do not create a second profile page.
- Existing role-specific screens include overview/home, profile, calendar/classes/sessions, learning modules, journal/recitation, evaluations, chat, students/people/groups, notifications, payments, certificates, reports, plans, placement and admin operations. Exact access is role-navigation/route-driven; admin remains read-only on lesson details.
- `apps/web/src/PublicSiteSections.tsx` and public route components are explicitly out of scope; do not change public landing/home.

### Existing design and interaction primitives
- `apps/web/src/design-system.css`: existing Alexandria UI typography, Amiri Quranic text, green/gold identity, semantic field/card styling, dark-mode tokens, reduced-motion handling and focus treatment.
- `apps/web/src/styles/02-role-overviews-and-shell.css`: current responsive overview, drawer and persistent bottom navigation behavior. It contains historical override layers; avoid appending a competing redesign cascade.
- `apps/web/src/bottom-sheet-standard.css`: shared sheet positioning, full-width viewport overlay, internal scrolling, body lock, backdrop and persistent-nav clearance.
- Existing forms use `details.form-disclosure`, `profile-edit-bottom-sheet`, and `lesson-bottom-sheet`; crowded editors are already pages.
- Dependencies already include `lucide-react` and `framer-motion`; do not install a parallel component framework or add dependencies.
- `apps/web/scripts/bottom-sheet-contract.test.mjs`, `scenario-flow.mjs`, and `role-bottom-sheet-matrix.mjs` cover sheet behavior and geometry.

### Session identity / lifecycle audit
- `SessionDetailPage` already checks that the signed-in person is assigned to the session; the admin view is read-only.
- `TeacherQuickActions` originally received only a `teacherId` string. The teacher calendar's class rows also had separate raw Start/End buttons that changed local state directly, bypassing the shared component guard.
- `updateSession` blocks server-backed sessions and checks only the time/status helpers before mutating local React state. The component boundary does not independently bind the action to a typed actor role and verified teacher identity.
- The offline operation allowlist currently has no server-authoritative session start/complete operation; the sessions table does not grant teachers direct UPDATE. Authenticated Start/End must remain «قريبًا». No direct REST update, new RPC, RLS/grant widening, migration, or hosted change is authorized in this batch.
- Unauthenticated local fixture simulation may remain available only to the explicitly recognized local demo teacher identity, and only for a session assigned to that teacher.
- Existing time predicates are `canStartSession` and `canFinishSession`; these remain necessary but are not authorization checks.

## Written implementation plan

1. **Screen/component inventory:** record the current route/screen ownership, shared shell, navigation source, reusable components, design styles and existing contract tests. Keep this as a source map, not a speculative visual redesign.
2. **Token foundation:** reuse the existing semantic color/type tokens and record spacing/radius/elevation/motion/layer scales in the contract. Do not duplicate token layers. The first sample is deliberately CSS-light and limited to existing lesson-detail selectors to protect bundle budgets.
3. **Navigation foundation:** document and test that role navigation remains sourced from `role-navigation.ts`, with the current persistent shell and single-entry route ownership. No route duplication and no public-home edits.
4. **Bottom Sheet foundation:** codify existing behavior in a single contract document and strengthen tests for closed-by-default state, full-width layout, bottom anchoring, >=2px nav clearance, internal scroll, body lock, and full-page fallback for crowded forms. Preserve current implementation.
5. **P2 session identity hardening:** pass the authenticated actor object into every `TeacherQuickActions` instance, rather than a naked ID. Centralize the local action gate: actor must be role=teacher, match the session's assigned teacher through the existing identity resolver, be an explicitly recognized local demo identity, and satisfy the existing status/time predicate. Authenticated/server-backed sessions continue to show «قريبًا». Remove the separate ClassRow Start/End mutations so class cards only navigate to the canonical lesson detail. Admin, student, unassigned teacher, mismatched identity, invalid status/time, and non-demo local identities must not expose or execute Start/End.
6. **Tests:** extend the existing lesson/session contract suite with positive and negative actor/assignment cases and verify every current Start/End entrypoint uses the same gate. Keep the existing live class and role journey tests unchanged unless a source-proven failure requires a narrow correction.
7. **Sample-screen scaffold:** reserve the existing lesson-detail screen as the sample candidate without screenshot-derived styling. Once image bytes are accessible, inspect light/dark and home/services references, document the extracted tokens, apply the design to this one internal screen only, capture 390px and 1440px web/mobile evidence, and wait for explicit owner approval before extending to other screens. Until then keep the existing baseline tokens and visual design intact. The intended future sample will reuse existing components and must not alter the public landing/home.\n\n8. ** rounded cards, restrained gold separator and existing semantic palette to the existing role-aware SessionDetailPage only. Preserve the shared shell/navigation and all role behavior; gather 390/1440 Arabic/English light/dark screenshots for approval.

## Files expected to change
- `docs/plans/wird-nusuk-foundation-session-identity-2026-12-20.md` (this plan and audit record)
- `docs/ui-ux-inventory-wird-2026-12-20.md` (screen/component/route inventory and sample scaffold contract)
- `apps/web/src/App.tsx` (typed actor boundary and unified lifecycle gate only)
- `apps/web/scripts/lesson-detail-contract.test.mjs` (session actor/identity and no-bypass contract coverage)
- `apps/web/scripts/smoke-check.mjs` (update the source contract to the full actor prop)
- `apps/web/scripts/language-direction.test.mjs` (keep the canonical End class English label covered after removing the duplicate row action)
- `.github/workflows/live-production-role-mushaf.yml` (QA-only branch allowlist so live-production-qa is exercised; deployment workflows and auto-deploy triggers are untouched)
- `apps/web/scripts/bottom-sheet-contract.test.mjs` (only if existing assertions need additive coverage; no behavior relaxation)

## Acceptance and evidence
- Exact base and exact PR head are recorded; one branch only.
- Existing public landing/home source is unchanged.
- TypeScript build and the complete `npm run check` pass; no bundle budget is raised.
- Existing Bottom Sheet and role navigation contracts pass; no skipped check is counted as passed.
- Session tests prove the actor/assignment gate, authenticated/non-demo denial, and absence of raw ClassRow lifecycle mutations; the existing browser journey exercises the assigned local demo teacher inside the allowed window.
- No Supabase migration, database write, RLS/grant change, deployment workflow change, price change or public landing change.
- The SessionDetailPage is the only Nusuk visual sample and remains pending owner approval; no other internal screen or public surface is redesigned.
- CI and live-production QA are evaluated on the exact pushed head. No merge/deploy claim is made until separate evidence exists.

## Deferred visual acceptance
Owner-provided original Nusuk screenshots arrived in this conversation. The first sample now uses their green/gold, quiet-surface and rounded-card direction on the existing SessionDetailPage only. Approval and wider rollout remain blocked until the owner reviews 390/1440 screenshots. The public landing/home stays unchanged.

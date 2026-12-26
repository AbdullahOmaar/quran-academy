# WIRD-058 — Post-#390 chat composer clearance repair

Date: 2026-12-26
Base: main @ c7e395214a0453026dd090c1039665970d518cef
Branch: fix/wird-058-chat-composer-clearance-2026-12-26

## Goal
Correct the reproducible authenticated mobile chat overlap measured by the post-#390 production role matrix. Keep the fixed composer above the persistent bottom navigation, keep only message history vertically scrollable, and preserve desktop behavior.

## Evidence before implementation
The post-deploy live role artifact for exact main c7e39521 contains student and teacher 390px chat geometry with the panel extending to y=743.17 while the fixed composer begins at y=715; measured panel-to-composer clearance is -28.17px. The composer itself ends at y=780, exactly where the 64px bottom navigation begins. This is a real overlap, not a missing screenshot. The existing matrix rejects excessive positive clearance but does not reject negative overlap, so its acceptance predicate must be corrected.

## Scope
- Tighten the authenticated role matrix so mobile chat panel clearance must be between -1px and 48px; desktop retains the existing fixed-composer/nav-clearance checks.
- Add/adjust source-contract tests for the lower and upper clearance bounds.
- Correct only the chat workspace/message viewport sizing needed to satisfy the measured geometry for student and teacher at 390px.
- Add a short evidence note with measured before/after values and test coverage.
- Keep the official Nusuk-derived app shell and existing design tokens. No redesign from zero.

## Explicit constraints
- No public landing/home changes.
- No Supabase schema, migration, RLS, auth, secrets, account/session, or production-data changes.
- No production writes or deletes.
- No plan/price changes; all plan values remain admin-managed and dynamic.
- Do not change the Bottom Sheet contract: sheets rise from below and end above the visible, pressable bottom bar; internal form scroll remains.
- Keep PR #200 untouched.

## Validation and release gates
1. Run the focused chat geometry/source-contract tests and full `npm run check`.
2. Run both required TypeScript builds and the read-only live-production QA on the exact PR head.
3. Require validate, build (push), build (pull_request), live-production-qa, and GitGuardian SUCCESS on one identical final SHA; skipped is not success.
4. Merge only after exact-head green; verify Cloudflare auto-deploy, exact main SHA/bundle parity, home/login 200, and authenticated read-only student/teacher/admin role matrix plus Bottom Sheets at 390/1440.
5. Delete this branch only after verified merge and closed PR.

## Acceptance
- Student and teacher chat at 390px: panelComposerClearance >= -1px and <= 48px; composer bottom clearance 0..2px above the persistent nav; message list overflow-y auto; no horizontal overflow.
- All roles retain 1440px chat geometry and no runtime errors.
- All 18 existing Bottom Sheet cases continue to pass with mobile navigation visible and form content internally scrollable.
- No production writes/deletes.


## Live QA failure diagnosis and test correction
- Exact failing run: 51904911410, job 160479235971, head 2e96108bad79ea588884e7dca0820d4a42c78c6c.
- The live role matrix failed in `captureOpenDrawer` at the explicit close-control assertion after clicking `#academy-drawer .close-side`; the drawer's `.sidebar.open` state did not satisfy the 5-second wait. Earlier role 390/1440, learning routes, bottom-nav end-scroll, Nusuk official asset capture/comparison, and Bottom Sheet checks completed successfully.
- Correction: keep the close-button click and the closed-state requirement; wait up to 8 seconds (matching the existing persistent-shell navigation contract) and require both `aria-hidden=true` and avatar `aria-expanded=false`. On failure, persist the actual drawer/trigger state in the thrown diagnostic. This does not bypass or soften the close assertion and does not modify production UI or data.

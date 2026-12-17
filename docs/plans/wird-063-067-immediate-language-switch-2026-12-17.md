# WIRD-063..067 — immediate language-switch and localization closeout plan

Date: 2026-12-17
Base SHA: 879c24d7ed8660c03187fe87a813ccf11365012c
Branch: `fix/wird-063-067-live-language-switch-2026-12-17`
PR #200: explicitly out of scope and untouched.

## Audit findings before implementation

1. The exact-main Build run `49943737290` completed successfully on `879c24d7`. It covered the full student/teacher/admin fixture journey, audio no-autoplay, homework role visibility, private social profiles, 124 localization captures, desktop English role matrix, and malformed teacher-calendar metadata.
2. The downloaded `responsive-profile-visual-proof` artifact `17067381663` contains 124 role-route × language × theme captures at 390px, zero runtime errors, zero unclassified Arabic strings, and no recorded overflow/open-form failures.
3. Manual screenshot review of the English drawer captures found a real gap not caught by the matrix: when changing from Arabic to English while still on the last `/student/learning`, `/teacher/learning`, or `/admin/learning` route, the drawer updates to English but the page behind it remains Arabic. The script captures the drawer before navigating to each English route, so the existing route matrix masks this immediate-switch defect.
4. Source inspection confirms `LearningModulesPage.tsx` and `LearningLoopPanel.tsx` choose copy from `document.documentElement.lang` but do not subscribe to the `ward-language-updated` event. Their UI therefore has no guaranteed React render when the language changes.
5. The old Issue #52 unassigned-teacher scheduling finding is already fixed in `schema.sql` and ordered migration `20261214020000_os209_meeting_provider.sql`; the server rejects teachers without a current assignment. Positive, unassigned, and withdrawn-enrollment negative tests exist in `os207_operation_authorization.sql`, and the current main database workflow completed successfully. Do not duplicate this fix.
6. Remaining live OS-207 runtime proofs still require owner-managed `OS207_WORKER_SECRET` and independent authenticated sessions; no hosted secret or production setting changes are authorized.

## Scope and plan

### A. WIRD-063..067 — fix the proven immediate locale update gap
- Add a small shared locale subscription hook to `i18n.ts` using the existing `ward-language-updated` event and `readLanguage()` source of truth.
- Subscribe `LearningModulesPage` to that hook so all learning-path copy rerenders immediately on language toggle. Subscribe `LearningLoopPanel` and `LiveMushafPanel` directly where they read the root language outside App's private hook, preventing the same class of stale-render bug in nested learning surfaces.
- Extend the Playwright localization matrix: after changing locale on the still-mounted learning route, assert the page heading changes before capturing the open drawer. This must fail on the current behavior and pass after the fix. Do not rely only on root `lang/dir` or a subsequent navigation.
- Keep the existing 31 routes × Arabic/English × light/dark matrix, 390px overflow, drawer bounds, app-bar order, and closed-form assertions.
- No new visual design. Preserve the ready Nusuk/Wird components and existing light/dark tokens.

### B. WIRD-028..077 residual audit
- Re-run full TypeScript build/check, localization matrix, 390px accessibility and Bottom Sheet/navigation contracts, PWA/offline tests, clean schema + ordered migration PostgreSQL contracts, adversarial RLS, scheduling/room contracts, OS-207 queue and authorization tests.
- Treat the teacher-assignment source fix and its disposable-PostgreSQL tests as already implemented; record their current-main CI evidence.
- Inspect generated English audit output and screenshots; classify Arabic names/Quranic text/user-entered learning data separately from static UI. Static UI strings must be translated; never translate Quranic text, proper names or user content.
- Re-run the public production 390px home/login/quick-access and exact bundle parity checks after merge.

### C. Owner-only blockers — record, do not attempt
- Six `LIVE_DEMO_*` email/password secrets for authenticated live student/teacher/admin verification.
- `OS207_WORKER_SECRET` for deployed worker HTTP/lease/retry proof.
- Licensed Hafs corpus source/version/riwayah and stable word IDs.
- WIRD-048 daily memorization default decision.
- WIRD-050 Mushaf source/license/approval.
- WIRD-051 audio provider, cost, consent and retention.
- Admin-controlled pricing/package activation.
- Any real authenticated two-device or private Storage isolation proof requiring owner-managed accounts/secret.
- No production Supabase writes, migrations, secret changes, function settings, or auth/storage mutations.

## Fixed product rules

- Nusuk remains the ready UI/UX reference; do not start a new design system.
- Forms remain closed by default; use a Bottom Sheet rising above the persistent bottom navigation with internal scrolling. Never hide the bottom bar. Crowded/multi-step forms become a dedicated page.
- Prices/packages remain dynamic and admin-managed; do not invent values or activate drafts.
- Unreleased capabilities show designed “Coming soon” states, never raw errors.
- Supabase access is read-only/Allow once only for narrow cards on project `xcgyepborwglivrmyyto`; no broad access or mutation.
- Automatic Cloudflare Pages deployment stays enabled. No manual deployment or disabling auto-deploy.
- PR #200 is not inspected, edited, merged, closed, or otherwise touched.

## Release gates

1. Plan committed before implementation.
2. One branch and one PR only.
3. Exact-head Build, Validate, Database schema/RLS and GitGuardian all completed successfully.
4. If a check fails, inspect its log, fix root cause on this same branch, and rerun; do not open a second branch/PR.
5. Squash merge only when every non-owner gate is green.
6. Verify the automatic Cloudflare production deployment matches the merge SHA.
7. Verify live bundle path and SHA-256 parity, public home and `/login` at 390px, all three quick-access entries, no horizontal overflow, and Bottom Sheet/nav behavior.
8. Keep Issues #36 and #52 open until their distinct owner-gated live/Ous acceptance requirements are fulfilled. No premature closure.

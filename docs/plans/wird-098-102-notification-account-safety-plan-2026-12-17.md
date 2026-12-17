# WIRD-098..102 — account-scoped notification integrity and recovery

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Base main SHA: `d4512ce202afe050d593a527e9e5ac969d35634e`
Execution branch: `feat/wird-098-102-notification-account-safety-390`
Predecessor: PR #220 / WIRD-093..097 merged to the base above.
PR #200: strictly excluded and untouched.

## Inspection completed before implementation

Reviewed:
- `docs/os-remaining-groups-audit.md` and `docs/os-19-notifications-status.md`
- `docs/os-209-225-live-audit.md` (OS-219 account-addressed notification contract and authenticated-live evidence boundary)
- `apps/web/src/lib/notification-badge.ts`
- `apps/web/src/lib/sync.tsx` notification load/send/read functions
- `apps/web/src/App.tsx` notification sync effect, app-bar badge, popover and reminder enqueue path
- `apps/web/src/design-system.css` existing notification popover and dark-mode rules
- `apps/web/scripts/wird-088-092-contract.test.mjs`, `truth-first-screen-contract.test.mjs`, and the current `npm run check` script
- Exact-head WIRD-093..097 CI, live bundle parity, public 390px and role quick-access artifacts.

### Observed gap

The server-backed notification model already has academy-scoped notifications and per-auth-user read receipts. The app currently filters the visible list and unread badge separately, while `loadAcademyNotifications` maps all rows returned by the query before the client list filter. The popover reports inbox-sync/read failures but has no action to retry the failed operation. A failed session-reminder enqueue currently reuses the inbox-sync error state, which can make an inbox retry appear to retry a different operation.

This batch hardens the existing notification contract only. It does not invent push/email/WhatsApp delivery, scheduling policy, templates, new database schema, or owner decisions.

## WIRD-098 — one recipient predicate for server rows, inbox and badge

- Add a pure account-recipient predicate for broadcast, authenticated user ID, and exact case-insensitive email delivery.
- Filter notification rows immediately after the authenticated query; fetch read receipts only for notifications visible to that account.
- Reuse the same predicate for the visible inbox and unread count so the list and badge cannot disagree.
- Treat rows with neither recipient field as academy-wide broadcast; never treat a mismatched user/email as visible.

## WIRD-099 — account-owned read receipt behavior

- Keep the existing unique `(notification_id, user_id)` server receipt contract.
- Do not optimistically mark a server-backed notification as read before the upsert succeeds.
- Preserve the exact failed notification ID and provide a retry for that read action; do not retry the whole inbox and imply the write succeeded.
- Keep demo/local mode behavior unchanged.

## WIRD-100 — recoverable inbox synchronization

- Add explicit loading/busy state for notification refresh.
- Keep unread badge at zero until the authenticated inbox is ready.
- On a recoverable load failure, show a localized error and a visible retry control inside the existing popover.
- Retry only the inbox read operation; do not expose raw PostgREST/backend errors.

## WIRD-101 — separate reminder failures from inbox failures

- Give session-reminder enqueue failures their own state and user-facing message.
- Do not let a reminder failure surface an inbox-retry button that cannot retry the reminder.
- Keep the existing server idempotency contract; no client-created duplicate reminder or alternate delivery channel.

## WIRD-102 — 390px role and theme regression coverage

- Extend existing tests/matrix, not a parallel UI system.
- Verify recipient filtering, read retry, inbox retry, busy state, and separation of reminder errors.
- Cover student, teacher and admin shell at 390px in Arabic/English and light/dark; no horizontal overflow, no forms opened by default, and persistent bottom navigation remains visible/hit-testable.
- Reuse the existing popover styling, outline icons, spacing and dark-mode tokens. No new full-screen modal or new navigation item.

## Validation and release gates

1. Commit this plan before implementation.
2. Add deterministic unit/contract tests for recipient matching, broadcast, mismatch, case-insensitive email, read retry, and sync retry.
3. Run focused notification tests, `npm run check`, and `npm run build` from `apps/web`.
4. Run full exact-head PR CI: Build, Validate, GitGuardian, role journeys, accessibility, 390px localization/theme matrix, Bottom Sheet/navigation and artifacts. No skipped check counts as green.
5. Review exact-head 390px artifacts for all three roles and both locales/themes.
6. Squash-merge only the final exact green head.
7. Verify automatic Cloudflare Pages deployment and exact bundle parity; then verify live 390px UI and notification popover behavior. Never deploy manually or disable automation.

## Guardrails and owner blockers

- Nusuk remains the UI/UX reference; reuse existing Wird components and visual tokens, no redesign from zero.
- Compact forms remain closed-by-default Bottom Sheets rising from below the persistent bottom navigation, with internal scroll; crowded workflows remain dedicated pages.
- Prices/packages stay dynamically managed by the admin; no activation or hardcoded prices.
- Dormant features remain designed `قريبًا / Coming soon`; never expose raw backend errors.
- No hosted Supabase migration/SQL write, Auth account mutation, secret change, payment, certificate, monitoring-provider or Quran corpus change.
- `LIVE_DEMO_*` six secrets, `OS207_WORKER_SECRET`, WIRD-048/051 decisions, WIRD-061 payment, WIRD-062 certificate, WIRD-071 monitoring and plan-price activation remain `BLOCKED-OWNER`; none is required for this client-side notification hardening.
- Authenticated live cross-account/RLS proof remains `BLOCKED-OWNER`; fixture tests must never be described as authenticated production proof.
- No public web/search, Browser Use, TinyFish or public Nusuk browsing in this batch.
- Do not inspect, edit, close, merge, or otherwise touch PR #200.
- One execution branch and one PR for this batch; no second branch/writer before merge and closure.
- No Ous task status changes: canonical task records are not present in the repo audit, so this plan records a repo-derived implementation slice only.

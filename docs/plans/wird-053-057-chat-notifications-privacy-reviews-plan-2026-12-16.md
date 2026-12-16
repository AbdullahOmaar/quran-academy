# WIRD-053..057 — implementation plan

Base: `1fc2d7313740f47d30722e8d3a86eea15ce0cad0` (main after WIRD-048..052).
Branch: `feat/wird-053-057-chat-notifications-privacy-reviews`
Scope: one branch / one PR. Do not touch the parallel client-presentation PR #200.

## Goal
Deliver a safe, auditable foundation for real-time academy chat, email-notification readiness, non-duplicating reminders, private social content, and approved teacher ratings. Reuse the existing Wird/Nusuk UI shell and existing Supabase client, tables, policies, and components; no new project or duplicate app.

## Preflight findings
- Chat already persists through `conversations` and `messages` in `apps/web/src/lib/sync.tsx`; the app also has local/demo threads. Current read/write RLS is relationship-scoped in OS-206, but the client helper shown on main fetches/inserts and does not expose a conversation-scoped Realtime subscription yet.
- Notifications already persist in `academy_notifications` with per-user read receipts. The admin composer writes rows; there is no confirmed email delivery provider/worker configuration in the current source reviewed.
- Class reminders are currently browser/local preference state and an interval-driven client check; they do not yet demonstrate a durable idempotency record for a given session/account/reminder window.
- Social posts/videos and admin moderation already exist. Existing OS-210 preflight says this is an academy-member surface, not a public social network; published content is member-readable, unpublished content is owner/admin-scoped. Preserve that audience unless an explicit owner policy says otherwise.
- Teacher reviews already have an admin moderation path and scoped visibility. Preserve the rule that teachers see approved/visible ratings only; test student ownership, academy boundary, and admin audit behavior.

## Work packages
1. **WIRD-053 — isolated real-time chat**
   - Reuse exact student/teacher conversation identity and server-side RLS; add a Realtime subscription scoped to the resolved conversation, deduplicate incoming messages by server ID, clean up on route/account changes, and retain a truthful non-realtime fallback.
   - Reject unassigned teacher/student pairs and cross-academy access; never trust client role or sender identity.
2. **WIRD-054 — email notifications foundation**
   - Keep in-app notifications/read receipts as the source of truth. Add a provider-neutral, idempotent delivery/outbox contract and safe status/error UI only if it can be exercised without sending real mail.
   - No provider, sender domain, credentials, recipient policy, or paid service is to be invented. Actual outbound email remains gated until the owner chooses provider/domain and authorizes cost.
3. **WIRD-055 — no-duplicate reminders**
   - Make reminder scheduling idempotent per academy, recipient, session, and reminder window; enforce unique keys server-side where possible and client-side dedupe as defense in depth.
   - Preserve opt-in behavior and timezone semantics; no push/email delivery claims without configured providers.
4. **WIRD-056 — social privacy**
   - Add adversarial SQL/RLS and UI contract coverage for owner-only drafts, admin moderation, published academy-member visibility, and cross-academy denial for posts/videos.
   - Do not broaden to public visibility or narrow existing approved-member visibility without owner approval.
5. **WIRD-057 — approved teacher ratings**
   - Verify only completed-session students can submit a review; prevent duplicate/forged/cross-academy submissions; keep teacher display limited to approved reviews and admin moderation audited.
   - Keep any owner-defined rating policy (eligibility/window/visibility wording) explicit rather than guessing.

## Files expected to change
- `apps/web/src/lib/sync.tsx`: conversation-scoped realtime helper, notification/reminder persistence contracts.
- `apps/web/src/App.tsx`: connect live chat updates and truthful reminder/notification states, preserve existing Nusuk-style layout.
- `supabase/migrations/`: one ordered migration only if database constraints/outbox/idempotency are needed; use private schema helpers and least-privilege grants.
- `supabase/schema.sql`: keep schema snapshot in parity with migration.
- `supabase/tests/`: hostile role/tenant cases for chat, reminders, social privacy, and teacher reviews.
- `apps/web/scripts/` and `apps/web/package.json`: executable contract tests wired into `npm run check`.
- `docs/evidence/`: exact test/deploy/live evidence and explicit owner gates.

## Validation and acceptance
- Run `npm run build`, full `npm run check`, PostgreSQL clean-schema + ordered-migration + RLS/privilege validation.
- Add hostile student/teacher/admin/cross-academy cases; verify realtime cleanup and message dedupe; verify reminder unique-key retries; verify private draft vs published visibility; verify approved vs pending teacher reviews.
- Run responsive UI checks at 390px (Arabic/English, light/dark), bottom sheets above persistent bottom navigation, and role routes; verify live deployment bundle parity after merge.
- Merge only when all required checks on the exact PR head are green; then verify automatic Cloudflare Pages deployment and exact live bundle/390px evidence.

## Owner decisions / hard gates
- **WIRD-054 email:** owner must choose provider, verified sender domain, recipient/consent policy, credentials, and approve recurring cost. Until then: in-app only; outbound email is clearly marked “قريبًا”.
- **WIRD-055 reminders:** browser/in-app opt-in can be made idempotent; any external email/push channel remains gated by the same provider/cost decision.
- **WIRD-056 privacy:** keep current academy-member audience for approved content and owner/admin access to drafts; any different audience model requires explicit owner approval.
- **WIRD-057 ratings:** no invented review window, eligibility rule, or scoring formula beyond the existing completed-session/student/teacher relationship and admin approval contract.
- Secrets remain in GitHub/Supabase secret stores only; never request or print them in chat.

## Execution rule
This plan is committed before implementation. One branch until merge and closure. If a gate is blocked by owner choice, finish the safe provider-neutral work and label the remaining capability “قريبًا” rather than showing raw errors.

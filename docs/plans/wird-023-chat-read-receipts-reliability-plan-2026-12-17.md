# WIRD-023 — chat read receipts and duplicate-safe delivery

Status: plan-first; implementation starts only on this single branch after this commit.
Repository: `AbdullahOmaar/quran-academy`
Base: `ab86fc73e9111c52e09f43b2bc666e1182085d38`
Canonical source: `docs/product-review-2026-12-15.md`, WIRD-023.
UI reference: `docs/ui-ux-reference-nusuk.md`.

## Audit findings

- Authenticated chat already resolves one academy-scoped student/teacher conversation and retries lookup after a concurrent first-open collision.
- Realtime currently listens only for message INSERT; polling fallback runs every 10 seconds when Realtime is unavailable.
- The `messages` table already has nullable `read_at`; the client does not select or update it.
- Current RLS has a scoped message SELECT and participant-only INSERT policy, but no participant UPDATE policy. A direct client update would be unsafe/ineffective.
- The chat component converts server messages to legacy strings, keys bubbles by array index, and does not lock the send action while an authenticated insert is pending. A Realtime refresh racing the send response can append the same server message twice.
- The prior WIRD-053..057 work already provides conversation-scoped realtime, role/tenant checks, and a concurrency-safe conversation creation retry. Reuse it; do not create a second channel or conversation model.

## One consolidated implementation batch

1. Add a narrowly scoped SECURITY DEFINER implementation over the existing `messages.read_at` column inside the non-exposed `private` schema, behind an exposed `quran_academy` SECURITY INVOKER RPC wrapper. It must require `auth.uid()`, verify the exact conversation and academy, allow only the assigned student or the exact assigned teacher, mark only incoming messages, never change sender identity, and return the affected-row count. Revoke PUBLIC/anon and grant EXECUTE only to authenticated on both functions.
2. Keep `supabase/schema.sql` in parity with the ordered migration. Add a database contract that verifies function signature, SECURITY DEFINER/search_path, grants, role predicates, incoming-only update, and absence of a broad messages UPDATE policy.
3. Extend the existing chat read helper to select `read_at`, invoke the RPC on opening/refreshing the exact conversation, and expose read state for the sender's own messages only.
4. Subscribe to both INSERT and UPDATE on the same authenticated conversation channel. An incoming INSERT refreshes and marks it read; the sender receives the read_at UPDATE. Keep polling/focus fallback and channel cleanup.
5. Add stable server-ID deduplication between Realtime refresh and send response, stable message keys, and a sending lock with localized pending/error feedback. Preserve the current open composer and role-specific conversation routing.
6. Add regression coverage for read-state rendering, no false read status on demo/local messages, duplicate race handling, double-submit prevention, concurrent first-open retry, and 390px student/teacher/admin chat journeys.

## Files expected

- `apps/web/src/lib/sync.tsx`
- `apps/web/src/App.tsx`
- `apps/web/src/lib/academy-model.ts`
- `apps/web/scripts/wird-053-057-communication-contract.test.mjs` or a focused new chat contract test
- `supabase/migrations/<ordered WIRD-023 migration>.sql`
- `supabase/schema.sql`
- `supabase/tests/<WIRD-023 chat receipt contract>.sql`
- `.github/workflows/database-schema.yml` only to register the new SQL contract
- `apps/web/package.json` only if a separate test file is added
- this plan and a final evidence record

## Verification and acceptance

- Exact-head full `npm run check` and `npm run build`.
- Full GitHub PR workflows: validate, build, GitGuardian, database-schema migration chain and the seeded three-role journey.
- SQL checks prove that a student cannot mark another student's conversation read, an unassigned teacher cannot mark it, an admin cannot mutate participant read state, the sender cannot mark their own message read, and only incoming rows in the exact academy/conversation are updated.
- Browser proof covers student/teacher/admin chat routes at 390px, AR/EN × light/dark, no horizontal overflow, no duplicate bubbles, no double-submit, and read-state visibility only for the sender's own messages.
- After squash merge: automatic Pages deployment only; verify the deployment trigger and deployed bundle match the exact merge SHA; run the live 390px workflow against https://wirdacademy.pages.dev.
- Fixture evidence remains fixture evidence. Authenticated production role proof is separate and remains BLOCKED-OWNER if the existing owner-managed live credentials are absent.

## BLOCKED-OWNER / exclusions

- Canonical external Ous/PGOS mapping for a new sequence label is unavailable. This work is strictly the existing WIRD-023 product-review item; no WIRD-118+ labels or external task statuses are invented.
- Authenticated live JWT/RLS proof requires the existing owner-managed disposable identities/secrets; if absent, record BLOCKED-OWNER and finish all fixture/CI work.
- No hosted Supabase mutation, Allow-once action, secret/account changes, new project, service-role client, broad UPDATE policy, schema expansion, pricing, Quran corpus, or unrelated feature work.
- PR #200 remains untouched. Automatic Cloudflare Pages deployment remains enabled; no manual deployment.

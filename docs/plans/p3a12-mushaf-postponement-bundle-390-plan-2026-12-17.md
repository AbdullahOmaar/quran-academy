# P-3A-12 — persistence, postponement, bundle and 390px batch
Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Base: `main` @ `81398671b38cad0cbad38735fa23b38ab4b83d35`
Branch: `fix/p3a12-mushaf-postponement-bundle-390`
PR policy: one implementation branch and one PR only; PR #200 is reserved and must remain untouched.

## Goal
Close the reproducible client-code gaps in Mushaf checkpoint restore and student→admin postponement retry/decision handling; defer public-only UI code from the initial authenticated application bundle; capture focused 390px evidence for the changed screens. Preserve existing Nusuk-aligned Wird components, Bottom Sheets, dynamic admin-managed prices and automatic Cloudflare Pages deployment.

## Source findings before implementation
- `LiveMushafPanel.tsx` currently restores local and remote checkpoint state inline. The existing live verifier records `persistedAfterReload: false` only in the missing-owner-credentials branch; it does not represent a failed authenticated reload test. A deterministic fixture is needed to exercise remote-checkpoint precedence after local cache removal.
- `sync-postponements.ts` inserts every submission without looking for an existing pending request. Admin approval updates the session and request in separate client operations; the session update has no compare-and-swap guard. The admin queue already refreshes every 10 seconds and on focus/visibility.
- The postponement table has no idempotency key or unique pending-request guard. The latest explicit owner instruction in this conversation authorizes a repo migration and transactional RPCs for idempotent creation and atomic admin decisions, superseding the earlier no-migration boundary in Issue #221. Hosted application of that migration remains a separate owner-controlled manual action; CI will compile and behavior-contract-test the migration.
- `App.tsx` already lazy-loads seven heavy routes. `PublicSiteSections.tsx` is still eagerly imported by the app shell; defer its public-only components so signed-in roles do not load public FAQ/inquiry/plans code.
- Public prices already read canonical active admin-managed plan records; the crowded plan editor is already a dedicated page. No price, package, activation, or payment changes are in scope.

## Files planned
1. `apps/web/src/lib/mushaf-position-persistence.mjs` and adjacent declaration file: validated local cache read/write plus remote-first restore helper.
2. `apps/web/src/LiveMushafPanel.tsx`: use the shared persistence helper; retain server checkpoint as authoritative and local fallback only when remote is absent/unavailable.
3. `apps/web/scripts/mushaf-position-persistence.test.mjs` and `apps/web/package.json`: fixture tests for remote restore after local cache removal, local fallback, malformed values and session isolation; include in `npm run check`.
4. `supabase/migrations/20261217190000_p3a12_atomic_postponements.sql` and `supabase/schema.sql`: add a unique request idempotency key, transaction-scoped serialization for one pending request per student/session, and SECURITY DEFINER RPCs that validate student/admin roles and atomically write the request or update both session and decision.
5. `apps/web/src/lib/sync-postponements.ts`: persist a retry key across reload until the server acknowledges creation; call the creation and decision RPCs rather than separate REST writes; retain active-role/own-session prechecks.
6. `apps/web/src/App.tsx`: retain the existing request busy/duplicate UX and lazy-load the public-only sections; admin queue reload continues reading persisted rows.
7. `apps/web/scripts/postponement-guards.test.mjs`, `apps/web/scripts/bundle-splitting-contract.test.mjs`, `supabase/tests/p3a12_atomic_postponements_contract.sql`, `database-schema.yml`, and `apps/web/package.json`: assert role denial, key uniqueness, atomic transaction structure, queue refresh and lazy bundle behavior.
8. `apps/web/src/bottom-sheet-standard.css` and `apps/web/scripts/bottom-sheet-contract.test.mjs`: enforce border-box sizing for the visible 48px sheet header so the form begins at the correct offset and ends above the persistent navigation without clipping.

9. `apps/web/scripts/p3a12-changed-390.mjs`, `apps/web/scripts/live-postponement-390.mjs`, `.github/workflows/typescript-build.yml`, and `.github/workflows/live-filled-demo-390.yml`: focused student/admin screenshots at 390px, same-key RPC replay, admin queue persistence after reload, and post-deploy owner-blocker handling. Never fabricate accounts or mark the authenticated path passed when blocked.

## Tests
- `npm run check` (all existing contracts plus the new fixture tests and Bottom Sheet geometry contract).
- `npm run build` (TypeScript, Vite chunks and existing gzip budget).
- Exact-head GitHub Actions CI; inspect all jobs and skipped steps.
- Existing `scenario-flow.mjs` plus focused 390px Playwright evidence for changed screens.
- Post-merge automatic Pages deployment; verify exact merge SHA, live bundle parity, and open the live 390px site. Authenticated student/teacher/admin proof remains `BLOCKED-OWNER` if `LIVE_DEMO_*` values are absent.

## Acceptance criteria
- Remote Mushaf checkpoint wins over local cache after reload; local fallback works only when remote read is unavailable/empty; malformed page/word/session data is ignored; no Quran text or word IDs are invented.
- Student requests are tied to the authenticated active student and their own planned session; identical retries resolve to the same pending request; a different request while one is pending is rejected; admin-only decision is enforced; stale concurrent session updates cannot silently overwrite a newer schedule; queue reflects persisted rows after refresh/reload.
- No hosted Supabase mutation, secret/account/session mutation, commercial decision or pricing change. The migration is committed and tested against clean PostgreSQL; applying it to the hosted database remains opt-in via the existing owner-controlled migration workflow.
- Public-only sections are excluded from the eager app chunk; existing lazy routes remain lazy; the initial bundle gzip budget passes and the build reports actual chunk sizes.
- Changed 390px screens have screenshots, no horizontal overflow/runtime errors, and Bottom Sheets remain above and do not cover the persistent bottom navigation; header and form padding are included in the measured sheet height. Existing dynamic pricing and dedicated plan editor remain unchanged.
- CI green on the exact final branch SHA; merge one PR; automatic deployment succeeds; live 390px public verification and bundle parity are recorded separately from owner-authenticated proof.

## Explicit blockers / exclusions
- `LIVE_DEMO_*` account/session credentials: `BLOCKED-OWNER`; do not create or mutate demo/customer accounts or sessions.
- Hosted migration application: `BLOCKED-OWNER` until the owner-authorized manual migration workflow is run with `SUPABASE_ACCESS_TOKEN_WIRD`; do not claim the live database has the RPC until verified.
- Licensed corpus/source provenance or new Quran text/tokenization: out of scope; use only the existing verified Quran.ws assets.
- Pricing, package activation/publication, currency and payment decisions: owner-only; unchanged.
- PR #200: do not fetch its patch, edit, rebase, close or merge it.

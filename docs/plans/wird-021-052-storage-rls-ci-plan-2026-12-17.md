# OS-207 workspace refresh — execution plan

- Repository: `AbdullahOmaar/quran-academy`
- Base: `c1c23617e38d904a883da4bedf0fada5e9fb488d`
- Single working branch: `test/wird-021-052-storage-rls-ci`
- Scope: refresh the authenticated workspace snapshot on focus, visible-tab return, network recovery, the existing in-app refresh event, and a bounded 60-second foreground poll.
- This is a client read-only refresh. It uses the existing `loadAcademyWorkspaceSnapshot()` path and the authenticated Supabase client. It does not create a second queue, write local snapshots to the server, expose `OS207_WORKER_SECRET`, add a database migration, or change hosted Supabase.
- Account/demo guards remain in the React owner component. Existing effect cleanup ignores responses from a previous user/session when the auth identity changes.
- Event bursts are throttled to avoid duplicate requests. Polling is foreground-only; hidden tabs do not poll. Event listeners and interval are removed on unmount/account-scope change.
- No screen, Bottom Sheet, navigation, plan, or price UI changes. Nُسك reference and existing responsive layout remain untouched.
- Tests: deterministic Node contract tests for foreground/hidden behavior, focus/online/visibility/custom event triggers, throttling, bounded polling, and cleanup; then the complete `npm run check` and build CI.
- Release: one PR only; merge only when required checks are green, then verify automatic Pages deployment and run the public 390px live verification.

## BLOCKED-OWNER (not part of this code batch)

- `OS207_WORKER_SECRET` and real Worker HTTP invocation.
- Authenticated cross-device production proof requiring independent `LIVE_DEMO_*` accounts.
- Production application of the atomic postponement migration; no production migration is authorized by this work.
- Owner pricing/package activation decisions and PR #200 sharing.

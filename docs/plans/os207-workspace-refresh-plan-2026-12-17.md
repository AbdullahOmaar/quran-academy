# OS-207 workspace refresh — preflight and execution plan

- Base: `c1c23617e38d904a883da4bedf0fada5e9fb488d`
- One working branch: `test/wird-021-052-storage-rls-ci`
- Chosen gap: authenticated workspace snapshot only refreshes on initial load or an app-specific refresh event. It did not automatically revalidate when the tab regains focus, the browser returns online, the document becomes visible, or during a long foreground session.
- Implementation: reuse the existing `loadAcademyWorkspaceSnapshot()` request path. Add focus, online, visibility, and existing custom-event triggers plus a 60-second foreground-only poll. Throttle event bursts to 2.5 seconds.
- Lifecycle: subscribe only for authenticated non-demo sessions; detach every listener and clear the timer on cleanup. Existing load-effect cancellation prevents a response from a previous account/session from mutating the newly selected account's state.
- No second queue, no local snapshot upload, no worker secret in browser code, no database migration, and no hosted Supabase mutation.
- Tests: deterministic Node contract tests cover triggers, hidden-tab suppression, bounded polling, throttle, and cleanup. Full app `npm run check`, TypeScript/build, and existing responsive 390/1440 CI remain required.
- UI: no layout changes; Nُسك stays the reference. Bottom Sheets, persistent navigation, and admin-managed dynamic pricing are untouched.

## BLOCKED-OWNER
- `OS207_WORKER_SECRET` and real Worker HTTP invocation/lease proof.
- Authenticated cross-device production proof requiring owner-managed `LIVE_DEMO_*` accounts.
- Production application of the atomic postponement migration (explicitly not authorized in this batch).
- Pricing/package activation decisions and PR #200 sharing.

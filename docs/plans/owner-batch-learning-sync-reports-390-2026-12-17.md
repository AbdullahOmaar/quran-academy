# Owner batch — learning, Mushaf sync, unified metrics and reports

Date: 2026-12-17
Base: `054109297fd9608c7b43ac751546d10021f84066`
Execution: one implementation branch and one PR; PR #200 remains untouched.

## Goal and inspected state

- Reuse the existing Nusuk-based shell, reader, Bottom Sheet and report services.
- Keep the existing private, session-scoped teacher-to-student Realtime transport and the authenticated checkpoint as the source of truth.
- Fix the all-or-nothing learning-module loader: one optional audio catalogue failure must not blank contests, homework or reports.
- Use one locale-aware digit formatter for dashboard/profile/admin metrics and the shared Intl number formatter for report aggregates.
- Keep the authenticated report snapshot authoritative; financial invoice/payment read failures must not suppress academic counts.
- Preserve the Quran source, licence and hash gates. No Quran text, generated word IDs, external reader or database migration is introduced.

## Files in this implementation

- `apps/web/src/LiveMushafPanel.tsx`: persisted checkpoint polling fallback for the student while the reader is open; teacher may save the same-session checkpoint if Realtime is down.
- `apps/web/src/LearningModulesPage.tsx`: independent settled loads and retryable designed partial-failure state.
- `apps/web/src/lib/sync.tsx`: report snapshot remains required; finance reads become independently unavailable.
- `apps/web/src/lib/formatters.ts` and `apps/web/src/App.tsx`: shared locale-aware digit formatting.
- Focused node contract tests for each changed behavior.

## Validation and acceptance

1. Run focused formatter, learning-load, report-provenance and Mushaf realtime contract tests.
2. Run full `npm run check`, TypeScript build and all configured 390px role/sheet scripts on the exact PR head.
3. Inspect every skipped/failed CI job; skipped is not passed.
4. Merge only the exact fully green head SHA.
5. Verify automatic Cloudflare Pages deployment for the merge SHA and exact live bundle parity.
6. Open the deployed site at 390px and inspect home, login, student, teacher, admin, Mushaf and Bottom Sheets; record screenshots and runtime errors.

## Evidence limits / owner gates

- Live authenticated teacher/student synchronization requires the owner-provided `LIVE_DEMO_*` identities and a designated disposable session. Do not invent credentials or mutate customer sessions.
- `OS207_WORKER_SECRET`, owner pricing/payment decisions, participation in PR #200, and WIRD-025..027 remain `BLOCKED-OWNER`.
- Cloudflare Browser Rendering's prior HTTP 429 is a tool blocker until the service permits a new run; use repository CI's live verification workflow as the alternate evidence path, but do not label it as direct visual inspection unless screenshots are actually inspected.
- Quran corpus provenance and applicable redistribution terms remain fail-closed; do not fabricate text or licensing evidence.
- No hosted Supabase schema, RLS, secrets, account or customer-data mutation is included.
- Automatic Pages deployment remains enabled.

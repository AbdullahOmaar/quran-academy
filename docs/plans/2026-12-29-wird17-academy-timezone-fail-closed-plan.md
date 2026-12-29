# Plan — WIRD-17 fail-closed academy timezone for session timing

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `8398115926060bc54762e9ae14d334d2f5ff0eaf`
Branch: `fix/wird-17-academy-timezone-fail-closed-2026-12-29`
Scope: one narrow WIRD-17 scheduling-safety correction plus regression contract; no live authenticated session proof.

## Preflight findings

- PR #477 is merged at `8398115926060bc54762e9ae14d334d2f5ff0eaf`; branch deleted. GitHub reports only owner-deferred #200 open.
- Cloudflare deploy run `52462474593` completed SUCCESS for that exact SHA.
- Live public readiness run `52462511413`, job `162294549331`, completed SUCCESS and directly observed `version.json` expected/deployed SHA equality, bundle HTTP 200, Home and Login at 390/1440, hero, admin-managed prices, quick-access visibility without clicks/authentication, no raw public backend error, and zero production writes/deletes/mutations.
- Strict console enforcement was disabled for this readiness run (`strictConsoleErrors=false`); observed `consoleErrors=[]` and `runtimeErrors=[]` are recorded, but are not described as a strict-console gate.
- The eligible partial order after excluding WIRD-14 and owner blockers #06/#07/#11 is WIRD-17, then WIRD-18, then WIRD-28. WIRD-17 remains the oldest eligible partial.
- WIRD-17's actual assigned-session proof remains owner-blocked: no real owner-assigned upcoming teacher session or approved authenticated credentials. No LIVE_DEMO credentials, authentication, session creation/reuse, or synthetic session will be used.
- Current `academyDateTimeEpoch(date,time,timezone?)` falls back to the runner/viewer's local timezone when `timezone` is absent. This is an unsafe implicit interpretation for academy schedule timestamps and can make a session appear at a different time across devices. Persisted absolute `startsAt` remains authoritative when valid.
- Existing `safeSessionDay` already rejects impossible Gregorian date-only values by ISO round-trip; existing recovery test already asserts leap-year/impossible-date cases. Do not duplicate that completed fix. The remaining safe implementation step is to make missing academy timezone fail closed for date+time-derived epochs, with an explicit regression contract.

## Goal

Prevent schedule logic from interpreting academy-local date/time using the viewer's device timezone when academy timezone metadata is missing. Keep valid persisted UTC instants usable. This improves WIRD-17 session selection/waiting safety without pretending to prove an assigned live session.

## Planned changes

1. `apps/web/src/lib/session-utils.ts`
   - Return `Number.NaN` when `academyDateTimeEpoch` receives no academy timezone.
   - Keep the existing timezone-aware conversion and invalid-input fail-closed behavior unchanged.
   - Keep valid persisted `startsAt` / `endsAt` absolute instants authoritative in `sessionStartEpoch` / `sessionEndEpoch`.
2. `apps/web/scripts/wird-17-calendar-next-session-recovery.test.mjs`
   - Add regression assertions that the date/time helper refuses a missing timezone rather than using `new Date(date+'T'+time)`.
   - Assert the persisted absolute-start path remains supported and the existing role-scoped recovery still uses real upcoming sessions only.
3. `docs/evidence/post-477-wird17-timezone-safety-2026-12-29.md`
   - Add after exact-head CI results; distinguish source/test evidence from natural authenticated production proof and preserve PARTIAL status.

## UI/UX and product constraints

- Reuse the existing Wird/Nusuk-aligned role waiting components and current shell; no redesign or new component library.
- No new forms. Any existing forms continue to open as Bottom Sheets from below the persistent bottom bar; crowded flows remain separate pages.
- Admin-managed dynamic package pricing remains untouched.
- No public landing page changes; no mascot/public-home changes.
- No raw backend errors or fabricated class/session/link. Existing designed waiting states remain intact.

## Explicit exclusions

- No #200 changes.
- No WIRD-14 or WIRD-18 scope.
- No production authentication, LIVE_DEMO credentials, session/class creation/reuse, meeting-link creation, postponement request/decision, production writes/deletes, cleanup, Supabase mutations, schema/RLS/migrations/secrets, account changes, or price edits.
- No map promotion; preserve 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- Nusuk remains `not_signed_off`.

## Validation and acceptance

- Run focused WIRD-17 calendar recovery and waiting-state contract tests, full `npm run check`, and build via both required CI paths.
- All required exact-head checks must be terminal SUCCESS on the same final PR head: both builds, validate, live-production-qa, GitGuardian, and applicable preview eligibility. SKIPPED is never PASS.
- Candidate/live QA must remain UI/UX-only and unauthenticated. No owner-only WIRD-17 natural session capture is expected or claimed.
- Verify the changed helper fails closed without timezone and still accepts timezone-aware conversion; preserve absolute persisted instants.
- Add one exact-head evidence package comment after all checks are terminal, then re-read it and PR metadata.
- Stop for Boss independent judgment. No Ready, no assistant PASS, and no self-merge.

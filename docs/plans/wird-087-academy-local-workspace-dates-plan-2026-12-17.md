# WIRD-087 — academy-local workspace dates and activity timestamps

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Base: `main` at `8f3d60886ab243193bc7643ad51e041dfb6798c9`
Branch: `fix/wird-087-academy-local-workspace-dates`
Status: pre-implementation audit and acceptance plan. This plan is committed before source changes.

## Confirmed findings

The canonical timezone helpers from WIRD-085/086 already exist, but the wider workspace still contains display and date-key paths that use the viewer's implicit timezone or fall back silently:

1. `AppShell` formats its top-bar date and notification timestamps without `timeZone`; all three role shells receive the academy timezone only indirectly through page content.
2. `AcademicProfile` formats social-post instants using the browser timezone.
3. The admin records view formats attendance `markedAt` in the browser timezone.
4. The teacher home computes "today's classes" from `dateKey(new Date())`, which is the browser's date rather than the academy date.
5. `AdminOperationsCenter` falls back to the browser timezone (and then UTC) when academy timezone is missing/invalid.
6. `sessionDateLabel` receives date-only schedule values but parses them as a browser-local date. This is a date-only domain and must remain stable regardless of viewer timezone.
7. Other date-only actions and validations in student/teacher/admin pages must use an explicit academy-local date where the academy timezone is available; no generic conversion of date-only values into UTC instants.

These findings are source-backed by `App.tsx`, `AdminOperationsCenter.tsx`, `session-utils.ts`, and `lib/timezone.ts`. No schema or hosted database change is needed.

## Scope

1. Extend `apps/web/src/lib/timezone.ts` with safe localized instant-date formatting (date only) alongside the existing date-time formatter; missing/invalid timezone or invalid instant must produce a localized safe label, never a raw error or browser-local fallback.
2. Pass `academyTimezone` explicitly into each persistent `AppShell` and `AcademicProfile` instance; render the shell's current date, notification timestamps, and profile social-post dates in academy time.
3. Render admin attendance timestamps in academy time.
4. Make teacher "today" filtering, the student Wird journal date, teacher recitation dates, and admin session scheduling use the academy-local date. Remove the shared helper's browser-local fallback; if timezone is missing/invalid, keep calendar views on saved date-only values, show an explicit status, and disable date-writing actions rather than guessing. Preserve ISO date-only storage and calendar-day arithmetic; do not shift date-only values through the browser timezone.
5. Make `AdminOperationsCenter` withhold "today" matches until an academy timezone is available/valid, instead of silently substituting the viewer's zone.
6. Keep schedule date-only labels stable by formatting the ISO calendar date as a UTC calendar date (not as an instant in the viewer's zone).
7. Add pure tests for near-midnight date boundaries across Cairo/Los Angeles, Arabic/English labels, missing/invalid timezone, and invalid timestamps; add source contracts to prevent unzoned formatting from returning in these workspace surfaces.
8. Add a 390px browser regression at a browser timezone different from the academy timezone, covering student/teacher/admin demo routes where the existing local fixtures permit it; add a 1440px English check. Do not use production credentials or mutate production data.
9. Reuse the existing Nusk-derived UI and shared components. Do not redesign screens or change pricing/package administration. Keep all existing forms in the current Bottom Sheet presentation above the persistent bottom navigation with internal scrolling; crowded forms remain dedicated pages.

## Expected files

- `apps/web/src/lib/timezone.ts`
- `apps/web/src/App.tsx`
- `apps/web/src/AdminOperationsCenter.tsx`
- `apps/web/src/lib/session-utils.ts` (safe academy-local today key with no device-time fallback)
- `apps/web/scripts/smoke-check.mjs` and `apps/web/scripts/os-ux-mobile-hierarchy.test.mjs` (update existing source contracts to the corrected date behavior)
- `apps/web/scripts/wird-087-academy-local-workspace-contract.test.mjs`
- `apps/web/scripts/academy-local-workspace-390.mjs`
- `apps/web/package.json`
- `.github/workflows/typescript-build.yml` only to wire the new focused regression into existing CI
- `docs/evidence/wird-087-academy-local-workspace-evidence-2026-12-17.md`

## Explicit exclusions / owner blocks

- No changes to the six `LIVE_DEMO_*` secrets or `OS207_WORKER_SECRET`.
- No attempt to close G1, #36, or #52 without real Worker evidence, two-device sync, and retry proof.
- No Quran Hafs source/license selection or text activation.
- No pricing/package activation or price edits; prices remain admin-managed and dynamic.
- No changes to WIRD-048/050/051 decisions, WIRD-061 payment, WIRD-062 certificate, or WIRD-071 monitoring.
- PR #200 is strictly out of scope.
- No Supabase schema, RLS, hosted data, credentials, or customer data changes.
- Preserve automatic Cloudflare Pages deployment; do not pause or disable it.

## Validation and acceptance

1. Add deterministic pure helper and source-contract tests; run them before integration.
2. Run `npm run check` and `npm run build`.
3. Run exact-head PR CI including existing full journeys, accessibility, responsive geometry, Bottom Sheet checks, and the new 390px/1440px timezone checks. Skipped checks are not passed.
4. Merge by squash only after every applicable exact-head required check is green.
5. Verify the automatic Cloudflare Pages deployment matches the merge SHA, confirm live bundle parity, and use the CI live-browser evidence for 390px responsive surfaces.

## Proof boundaries

- Local demo fixtures prove UI and deterministic timezone behavior only; they do not prove authenticated production accounts or real tenant data.
- Authenticated live student/teacher/admin routes remain BLOCKED-OWNER until all six `LIVE_DEMO_*` secrets are supplied.
- Worker proof remains BLOCKED-OWNER until `OS207_WORKER_SECRET`, two-device sync, and retry evidence are available.

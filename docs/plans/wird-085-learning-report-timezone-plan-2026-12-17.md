# WIRD-085 — academy-local learning reports and plan dates

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Base: `main` at `4551653f516c921002c028e962717757bb5b6916`
Branch: `fix/wird-085-learning-report-timezone`
Status: pre-implementation audit and acceptance plan. This file is committed before code changes.

## Confirmed defects

1. **Periodic report generation selects columns that do not exist.**
   - `quran_academy.sessions` defines `status`, not `approval_status`.
   - `quran_academy.learning_records` defines `approval_status`, not `status`.
   - `generateLearningReport()` currently selects `sessions(id,approval_status)` and `learning_records(id,status)`. PostgREST rejects these projections, so report generation cannot complete against the canonical schema.
2. **Report period boundaries are UTC, not academy-local.**
   - The report queries pass a date-only start string and an end string suffixed with `T23:59:59.999Z`.
   - That interprets the selected calendar dates as UTC days. For academies outside UTC, events near local midnight can be omitted from or assigned to the wrong report period. The overdue calculation uses the same incorrect UTC cutoff.
3. **The report date defaults and labels depend on the browser timezone.**
   - `LearningModulesPage.tsx` initializes period dates from UTC timestamps, while `dateOnly()` parses date-only values in the viewer's local timezone. The visible range can shift a day for users outside the academy timezone.
4. **New learning plans use a UTC-derived start date.**
   - `LearningLoopPanel.tsx` initializes the date-only `starts_on` field using `new Date().toISOString()`. The plan week can start on the previous or next calendar date near midnight relative to the academy.

These findings are directly supported by the canonical `supabase/schema.sql`, `LearningModulesPage.tsx`, `LearningLoopPanel.tsx`, and `sync-learning.ts`. No owner secret or hosted database access is needed.

## Scope

1. Add shared, pure academy-timezone date helpers in `apps/web/src/lib/timezone.ts`:
   - format today's calendar date in an explicit IANA timezone;
   - add days to a date-only ISO value without browser timezone conversion;
   - convert an inclusive academy-local date range to a UTC start-inclusive/end-exclusive interval, including DST day-length changes and midnight transitions.
2. Fix `generateLearningReport()`:
   - read the academy timezone from the same academy record;
   - select `sessions.status` and `learning_records.approval_status`;
   - use the timezone-derived UTC interval for sessions, records, assignments, submissions, and overdue cutoff;
   - use `gte(start)` and `lt(endExclusive)` so 23/25-hour DST days are handled correctly;
   - fail with a localized, user-safe message if the academy timezone is unavailable or invalid.
3. Fix report date defaults and displayed date-only labels in `LearningModulesPage.tsx`; initialize dates only after the academy timezone is available, preserve user-edited dates, and pass the timezone to the learning-plan panel.
4. Fix the learning-plan start-date default in `LearningLoopPanel.tsx` using the academy timezone; keep the existing seven-day date arithmetic, transactional WIRD-084 RPC, and Bottom Sheet presentation.
5. Add regression contracts covering canonical column names, timezone-aware range bounds, exclusive end filtering, DST boundary handling, and date defaults/labels.
6. Add a focused 390px browser check using the existing demo fixture in a browser timezone different from the academy timezone; verify the report range and new-plan start date remain academy-local.

## Expected files

- `apps/web/src/lib/timezone.ts`
- `apps/web/src/lib/sync-learning.ts`
- `apps/web/src/LearningModulesPage.tsx`
- `apps/web/src/LearningLoopPanel.tsx`
- `apps/web/scripts/wird-085-learning-report-timezone-contract.test.mjs`
- `apps/web/scripts/learning-report-timezone-390.mjs`
- `apps/web/package.json`
- `docs/evidence/wird-085-learning-report-timezone-evidence-2026-12-17.md`
- `.github/workflows/typescript-build.yml` only if required to wire the focused browser evidence into the existing full build job.

## Explicit exclusions

- No migration or database schema changes are expected; canonical columns already exist.
- No Supabase hosted API, customer data, accounts, secrets, pricing, packages, provider, or deployment settings will be changed.
- No changes to G1, #36, or #52; they remain BLOCKED-OWNER for `OS207_WORKER_SECRET` and the six `LIVE_DEMO_*` credentials.
- PR #200 is strictly out of scope.
- Preserve the existing UI components and Nusk visual language; no redesign.
- Keep all compact forms in the existing full-width Bottom Sheet above the persistent bottom navigation, with internal scrolling; move any genuinely crowded form to a dedicated page only if the existing design requires it.
- Keep the WIRD-084 atomic RPC and retry identity unchanged.
- Preserve automatic Cloudflare Pages deployment.

## Validation and acceptance

1. Run the new date-helper and report-contract tests.
2. Run `npm run check` and `npm run build` locally before pushing.
3. Run the full exact-head PR CI, including the complete role journey, accessibility, responsive/Bottom Sheet checks, schema validation, and the new 390px timezone scenario.
4. Require all applicable checks to complete successfully on the final PR head; in-progress or skipped checks are not green.
5. Merge by squash only after exact-head CI is fully green.
6. Verify the automatic Cloudflare Pages deployment matches the merge SHA, then verify production bundle parity and the live 390px homepage/login/role shell.

## Acceptance proof boundaries

- Demo-fixture browser tests prove UI behavior only; they do not prove authenticated production accounts or real tenant data.
- Authenticated production role checks remain blocked until the owner supplies all six `LIVE_DEMO_*` secrets.
- Worker operational proof remains blocked until the owner supplies `OS207_WORKER_SECRET`.

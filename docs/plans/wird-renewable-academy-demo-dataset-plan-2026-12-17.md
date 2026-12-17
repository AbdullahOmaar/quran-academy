# WIRD — renewable role-based presentation dataset

Date: 2026-12-17
Base: `50b7f55739824091eec4df64eefc5aeee8338bcb`
Branch: `feat/wird-renewable-academy-demo-dataset`

## Goal
Provide a coherent, renewable, entirely local presentation dataset for the academy's three role surfaces without creating Auth identities, changing memberships, writing to hosted Supabase, or inventing package prices. The local fixture must contain exactly one admin, two teachers, and six students with natural Arabic names and stable clean @handles. All relative dates are recalculated from the current runtime date.

## Audit findings
- `apps/web/src/lib/academy-model.ts` currently has one quick-access admin, one quick-access teacher, five students and a third teacher; schedules and assessments are sparse and do not meet the requested today/tomorrow/last-week timeline.
- The application already distinguishes local fixture identities from Supabase Auth identities. The demo workspace is browser-local and shared across the quick-access roles; it is not authenticated cloud persistence.
- Profile social posts already use local storage for non-Auth profiles, but intro video and playlist fixtures are empty.
- Notifications and postponement requests default empty. Chat fixture content is only seeded for one student.
- Learning Loop panels and package administration currently load canonical cloud records; local fixture data must not be presented as cloud-saved or authenticated evidence.
- Existing package records and prices remain admin-managed. The presentation dataset will use package names/descriptions only and a clear “قيد التحديث” price state; no amount or activation decision is added.
- Existing Nusuk/Bottom Sheet contracts remain unchanged; no migration or hosted DB mutation is in scope.

## Implementation files
1. `apps/web/src/lib/academy-model.ts`: define the 9 local fixture identities, stable @handles, six students/two teachers, relative schedule (today: completed, near-start, evening; tomorrow: two; previous week: four completed), 60-minute defaults, full assessments/notes, recitation error records, partial memorization plan fixtures, pending postponement, notifications and role-pair chat threads.
2. `apps/web/src/App.tsx`: hydrate only the local fixture workspace, version the fixture storage namespace so stale local caches renew safely, remove customer-visible “DEMO/تجريبي” terminology from quick access, and add local profile posts/intro video/playlist fixtures without claiming cloud persistence.
3. `apps/web/src/LearningLoopPanel.tsx` and `apps/web/src/LearningModulesPage.tsx`: provide role-scoped local presentation records for memorization plans, progress and recitation error log; keep real authenticated users on canonical Supabase paths.
4. `apps/web/src/PlansAdmin.tsx`: expose local package names/descriptions only for the local presentation identity, with price shown as “قيد التحديث”; real account plans continue using canonical admin-managed data.
5. `apps/web/scripts/demo-dataset-contract.test.mjs` and `apps/web/package.json`: lock identity counts, relative dates, session counts/statuses/durations, complete assessments, no literal prices, local-only boundaries and absence of visible demo terminology.

## Validation
- Run `npm run check` and `npm run build` on the exact final branch head.
- Run existing three-role scenario and visual workflows at 390px and 1440px; add dataset assertions and inspect the resulting screenshots/artifacts.
- Confirm the local fixture path never calls Supabase writes and never labels fixture evidence as authenticated or cloud-synced.
- Verify the automatic Pages deploy workflow remains enabled; do not manually deploy or disable auto-deploy.
- After merge, verify the exact merged SHA deploy, live bundle parity and live 390px UI.

## Acceptance / boundaries
- Exactly 1 admin + 2 teachers + 6 students; all fake names, clean handles and generated local avatar/cover assets only.
- Today has one completed session, one upcoming session whose join link is unavailable until 15 minutes before start, and one evening session; tomorrow has two; the prior week has four completed sessions with assessments and teacher notes.
- Individual and group session default duration is 60 minutes.
- One pending postponement is visible to admin; notifications and chat are populated; profile posts, intro video and playlist are visible in local fixtures; package names/descriptions have no invented prices.
- No customer-facing “DEMO/تجريبي” text. No actual Auth user creation, role mutation, hosted Supabase write, migration, secrets, worker, or pricing changes.
- Keep #200 untouched and protected. Do not alter the Nusuk visual system or Bottom Sheet contract in this step.
- Fixture evidence is local presentation data only; no claim of live Auth, cross-device persistence, or Mushaf sync.
- One branch and one PR only until merged and closed.
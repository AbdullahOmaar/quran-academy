# Plan — post-#492 live readback + WIRD-18 impossible timestamp guard

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Base/main: `151db3aa268748e03f5efae507d56a012371bb9d`
Branch: `fix/wird-18-strict-created-at-calendar-guard-2026-12-29`
PR: one Draft PR; stop at Boss's exact-head verdict.

## Goal

1. Record the post-#492 production readback on exact deployed SHA `151db3aa268748e03f5efae507d56a012371bb9d` from the successful repository Playwright workflow, including version/bundle, Home/Login at 390/1440, dynamic admin-managed package prices, error state, and zero production writes/deletes.
2. Advance exactly one evidence-map slice: **WIRD-18 — teacher postponement ordering metadata**. Add strict validation so impossible Gregorian calendar timestamps with explicit timezone offsets are treated as invalid metadata and sort after valid timestamps, preserving stable order among invalid entries.
3. Add focused regression coverage and record the bounded result without claiming a real postponement request/lifecycle or promoting WIRD-18.

## Inspection findings (before implementation)

- #492 is merged; current `main` is `151db3aa268748e03f5efae507d56a012371bb9d`. Its merge message is documentation/evidence only.
- #200 is the only open PR and remains explicitly deferred/untouched. No other open feature PR exists.
- The live read-only readiness workflow `52561115827` completed SUCCESS on exact SHA `151db3aa268748e03f5efae507d56a012371bb9d`. Its job log records:
  - deployed SHA `151db3aa268748e03f5efae507d56a012371bb9d`; bundle `/assets/index-BaMok3s7.js`, HTTP 200;
  - Home and `/login` at 390px and 1440px, HTTP success, RTL, document/body widths equal viewport;
  - dynamic admin-managed plans: 8 / 40 USD, 12 / 55 USD, 16 / 70 USD;
  - approved hero `رحلتك مع القرآن تبدأ بوِرد`;
  - `rawBackendError=false`, empty console/runtime error arrays, no authentication, `productionWrites=0`, `productionDeletes=0`, and no Supabase mutations;
  - `strictConsoleErrors=false`; do not claim a strict-console gate.
- The TypeScript build run `52561038403` was still IN_PROGRESS at inspection; its final outcome must be polled and recorded separately.
- WIRD-18 remains PARTIAL: there is no owner-approved real non-zero postponement request proving a persisted request/decision lifecycle. No request will be created, reused, approved, rejected, or deleted.
- Existing `timestampOf` rejects timezone-less values but passes explicit-offset strings to `Date.parse` without validating the calendar date. Runtime probe confirmed Node normalizes impossible dates such as `2026-02-30T10:00:00.000Z` to a March date and `2026-04-31T10:00:00+02:00` to May 1. Such malformed metadata can therefore incorrectly enter chronological ordering.
- The existing formatter, component wiring, role permissions, deduplication, request ordering, and read-only behavior are not in scope for redesign.

## Planned files

1. This plan — first branch commit, before implementation.
2. `apps/web/src/lib/teacher-postponement-triage.mjs` — validate Gregorian date and clock fields before parsing an explicit-offset timestamp; preserve accepted ISO-Z/offset behavior and return `null` for impossible values.
3. `apps/web/scripts/teacher-postponement-triage.test.mjs` — add impossible-date, leap-day, invalid clock, valid offset, stable invalid-order, and cross-timezone regression assertions.
4. `docs/evidence/post-492-live-and-wird18-invalid-timestamp-guard-2026-12-29.md` — exact live-readback provenance plus focused WIRD-18 test result and limits.
5. `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md` — append a dated note only; preserve the 20 PROVEN / 7 PARTIAL / 2 BLOCKED totals and WIRD-18 PARTIAL classification.

No component, workflow, Bottom Sheet, public landing, pricing, authentication, Supabase, schema/RLS/migration, or deployment changes are planned.

## Validation and acceptance

- Focused: `node --test scripts/teacher-postponement-triage.test.mjs scripts/teacher-postponement-triage-contract.test.mjs` from `apps/web`.
- Full: `npm run check` and `npm run build` from `apps/web`, plus required repository CI on the final immutable PR head.
- Regression: valid explicit-Z/offset timestamps remain chronologically sorted; timezone-less and impossible calendar/time values sort after valid entries in stable input order across extreme process timezones.
- Exact-head PR checks must terminate SUCCESS on one unchanged head; SKIPPED is not PASS. Publish one evidence bundle/comment only after checks and artifacts terminate, then stop for Boss.
- Keep PR Draft. Do not mark Ready, self-approve, declare PASS, merge, or publish.
- WIRD-18 remains PARTIAL; evidence map remains 20/7/2; Nusuk remains `not_signed_off`.

## Safety and exclusions

- No production auth, LIVE_DEMO credentials, session IDs, request creation, postponement submission/decision, Supabase mutation, writes, deletes, migrations, schema/RLS, secrets, or cleanup.
- #200 remains deferred and untouched.
- Nusuk remains the ready UI/UX reference, not a from-scratch design. Compact forms remain Bottom Sheets emerging beneath the persistent pressable bottom bar with internal scrolling; crowded workflows remain dedicated pages.
- Admin-managed packages remain dynamic; no hardcoded prices or package edits.
- Public landing page remains unchanged; no public mascot.
- Any newly discovered issue outside this one WIRD-18 guard is recorded for follow-up, not expanded into this batch.

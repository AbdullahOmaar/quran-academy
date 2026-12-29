# Plan — post-#488 live verification and WIRD-18 date-stability evidence

Date: 2026-12-29
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `fb2820ffc1c66dd3c32b91f770d95989a95916ca`
Branch: `qa/post488-live-wird18-date-stability-2026-12-29`
PR: one Draft PR; stop at independent Boss verdict.

## Goal

1. Verify the post-#488 Cloudflare production release against exact main SHA `fb2820ffc1c66dd3c32b91f770d95989a95916ca`: `version.json`, deployment identity, Home hero, admin-managed 8/12/16-session plans priced 40/55/70 USD, and `/login` at 390px and 1440px. Require no raw backend errors and zero production writes/deletes/mutations.
2. Make one verifiable, bounded advance on WIRD-18 without falsely promoting the 29-item map: prove the existing safe date formatter is invariant across hostile device timezones, while retaining malformed/impossible-date fallback coverage.
3. Update the current post-#487 evidence/feature ledger with the new exact-head evidence and WIRD-18 disposition.

## Pre-work inspection

- GitHub `main` is exactly `fb2820ffc1c66dd3c32b91f770d95989a95916ca`, the reported post-#488 merge SHA.
- Open-PR audit returned only deferred #200; #200 remains untouched. No other active PR was found.
- Cloudflare deploy run `52524889662` completed terminal SUCCESS on the exact main SHA.
- Main TypeScript build run `52524889708` was still IN_PROGRESS at inspection. Its `npm run build` and `npm run check` steps had completed SUCCESS; the remaining browser/evidence steps were not terminal. Continue polling; do not describe the run as terminal success until it is.
- Direct production-origin DNS resolution failed from this execution container; web retrieval of `/version.json` and `/login` was unavailable. No independent direct-live observation is claimed. The exact-origin GitHub Actions live-production-qa artifact on this PR must provide the post-#488 live proof.
- The current `teacher-postponement-triage.mjs` already contains `formatPostponementDate`: exact Gregorian date validation, UTC formatting, and localized fallback. Existing tests cover valid leap dates and malformed/impossible values, but do not prove output is stable across different process/device timezone settings.
- WIRD-18 remains PARTIAL because the accepted lifecycle criterion still requires an owner-designated existing non-zero postponement request and persisted lifecycle evidence. This batch does not create, decide, edit, or delete a request. The selected advance is strictly the date-presentation safety subcriterion; it cannot close or promote WIRD-18.
- The latest post-#487 ledger records 20 PROVEN / 7 PARTIAL / 2 BLOCKED. WIRD-18 is one of the seven PARTIAL items.

## Planned files

1. This plan — first branch commit, before implementation.
2. `apps/web/scripts/teacher-postponement-triage.test.mjs` — add a subprocess regression test running the same valid/invalid date values under at least `Pacific/Kiritimati` and `America/Los_Angeles`; assert identical localized output and stable fallback. No product code change is needed because the formatter already pins UTC.
3. `docs/evidence/post-488-live-and-wird18-date-stability-2026-12-29.md` — record the exact deployment, live QA run/artifacts, viewport/hero/package/login checks, zero-mutation boundary, WIRD-18 test result and the exact remaining owner evidence.
4. Update `docs/evidence/post-487-live-readonly-partial-audit-2026-12-29.md` with a dated continuation, exact current SHA and WIRD-18 subcriterion progress. Keep the map at 20/7/2 and WIRD-18 PARTIAL.

## Explicit exclusions

No public landing-page changes or new content; no application UI/CSS changes; no Bottom Sheet changes; no pricing or package edits; no admin financial actions; no auth, LIVE_DEMO credentials, session/request creation, postponement decision, production writes/deletes, Supabase mutations, schema/RLS/migration/secrets, or cleanup. No changes to #200. Nusuk remains the ready UI/UX reference and `not_signed_off`; no sign-off is claimed.

## Validation and acceptance

- Plan is the first commit on the branch.
- Run the focused WIRD-18 test file and full `npm run check` / build via CI.
- Open one Draft PR targeting main. Its exact-base live-production QA must prove the deployed `version.json` SHA equals `fb2820ffc1c66dd3c32b91f770d95989a95916ca`, deployed bundle HTTP 200, Home/Login at 390px and 1440px, exact approved hero, exact 8/40, 12/55, 16/70 USD admin-managed plans, no raw errors, `authentication=none`, `productionWrites=0`, `productionDeletes=0`, and no Supabase mutations.
- Require all applicable exact-head checks terminal SUCCESS; SKIPPED, pending, missing, queued or startup-failed checks are not passes. Diagnose any red check from logs before considering a fix.
- Publish one exact-head package only after the head is frozen and checks/artifacts have been inspected. Stop at Boss verdict. No Ready, no assistant PASS, no self-merge, and no push after package publication.

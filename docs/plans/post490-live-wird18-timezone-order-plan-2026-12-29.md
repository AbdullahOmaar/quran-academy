# Plan — post-#490 live verification and WIRD-18 timezone-safe triage ordering

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Base/main/live SHA: `de9ad29cfbc9b574d64eb947cf1fc6a980037b19`
Branch: `fix/post490-wird18-timezone-order-2026-12-29`
PR: one Draft PR; stop at exact-head Boss verdict.

## Goal

1. Preserve the completed post-#490 public live verification on the exact deployed main SHA.
2. Make one bounded, executable advance within WIRD-18: deterministic teacher postponement triage when persisted `createdAt` timestamps are malformed or lack an explicit timezone. Device-local parsing must not reorder the same queue differently across machines.
3. Update the 29-item evidence ledger and add a run-specific evidence record. Keep WIRD-18 PARTIAL and the overall map 20 PROVEN / 7 PARTIAL / 2 BLOCKED.

## Inspection findings (before implementation)

- GitHub main is exactly `de9ad29cfbc9b574d64eb947cf1fc6a980037b19`; commit parent is #489's `b8ec9641ec3e09c74925d7ca85256632cfe434d9`.
- The only open PR is deferred #200. It is not part of this branch and must remain untouched.
- Post-#490 live public read-only run [52546157353](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52546157353) is terminal SUCCESS on exact main SHA. Its live-filled-demo job completed all steps, including deployed version/bundle parity, Home and /login at 390/1440, public hero, dynamic admin-managed packages, price freshness, and no-auth/no-mutation guards.
- Existing source `apps/web/src/lib/teacher-postponement-triage.mjs` uses `Date.parse(value)` for `createdAt` ordering. JavaScript interprets timezone-less date-times in the process local timezone, so an identical queue can sort differently across user devices. Existing tests cover malformed timestamps and stable ties, but not timezone-less timestamp handling across timezones.
- WIRD-18 is the teacher postponement/statistics partial item. Its full acceptance still requires an owner-designated real non-zero postponement request/session and persisted lifecycle evidence. No such record or production-write authorization is available or requested here. This batch proves only deterministic local triage ordering and cannot close/promote WIRD-18.

## Planned files

1. This plan — first branch commit, before implementation.
2. `apps/web/src/lib/teacher-postponement-triage.mjs` — accept only ISO date-time strings with an explicit `Z` or numeric UTC offset for ordering; keep malformed/timezone-less values at the end of their status group with stable original order.
3. `apps/web/scripts/teacher-postponement-triage.test.mjs` — add a subprocess regression test that runs the same mixed queue under `Pacific/Kiritimati` and `America/Los_Angeles`; assert identical order and that timezone-less values sort after explicit-offset timestamps. No fixture is written to production.
4. `docs/evidence/post-490-live-and-wird18-timezone-order-2026-12-29.md` — exact main/live verification provenance, test result, and limitations.
5. `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md` — append dated evidence without rewriting prior rows or changing map totals.

## Safety and exclusions

- Read-only production checks only. No authentication, LIVE_DEMO credentials, session reuse/creation, postponement creation/decision/update/delete, Supabase mutation, schema/RLS/migration/secrets changes, or cleanup.
- No payment, money, invoice, subscription, or finance action. No feature-flag activation or new endpoint.
- No change to public landing, public mascot, UI design, Bottom Sheets, admin-managed pricing, accounts, or deployment configuration.
- Preserve Nusuk as ready-made UI/UX reference and `parityStatus=not_signed_off`. Dormant features continue to show designed localized “قريبًا” states.
- Do not touch PR #200.

## Validation and acceptance

- First commit on the branch contains only this plan.
- Run the focused WIRD-18 triage test and full `npm run check`; run required build/check workflows on the final PR head.
- Open exactly one Draft PR. Required exact-head checks must be terminal SUCCESS on the same frozen SHA; SKIPPED/pending/missing/cancelled/startup-failed are not passes. Diagnose failures from logs before considering any fix.
- Exact-head package must include changed-file diff, focused test output, all check statuses and run links, build artifacts/provenance, and the post-#490 live evidence/artifacts.
- After package publication, do not push. Stop at Boss verdict. No Ready transition, no assistant PASS, and no self-merge.

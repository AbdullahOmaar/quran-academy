# Plan — post-#496 release verification and owner-independent code review

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact base/main SHA: `0a349f3bc462998367ea5c3d684197c1bd3a6165`
Branch: `docs/post496-code-review-and-release-audit-2026-12-29`

## Goal

1. Verify the exact post-#496 main/deploy state without writes.
2. Review executable source and existing regression coverage outside the already-closed PARTIAL eligibility audit.
3. Select and fix only a reproducible, owner-independent defect or a demonstrably missing regression test whose execution can be verified. If neither is established, record the search and rejected alternatives instead of inventing product work.
4. Keep one Draft PR and request Boss's verdict only after exact-head CI is terminal.

## Initial state inspection

- Confirm `main` points to the full SHA above.
- Confirm the only open PR is deferred #200; do not touch it.
- Inspect the #496 merge commit, exact-SHA Actions runs, and current live release marker.
- Inspect focused source/test pairs for session timezone handling, notification recipient isolation, postponement dedupe, and placement assessment; do not revisit the 7-item PARTIAL eligibility matrix.

## Candidate review and selection

Initial high-risk candidates:
1. **Session time conversion / upcoming-window logic:** `apps/web/src/lib/session-utils.ts`, `apps/web/src/lib/timezone.ts`, and their WIRD-088/085/086/087/017 contracts.
2. **Notification account isolation:** `apps/web/src/lib/notification-badge.ts`, notification mapping in `sync.tsx`, and WIRD-098/102 tests.
3. **Postponement dedupe:** canonical `postponement-dedupe.mjs`, shipped `session-utils.ts` API, and postponement guard tests.
4. **Placement assessment:** scoring/serialization helpers and the existing inquiry contract.

A source-level observation is not automatically a runtime defect. In particular, a test stub that differs from production behavior is a possible coverage debt, not proof that the shipped code is wrong. Do not change a test harness unless the new assertion can be run against the actual production helper and the complete local project check can be executed.

## Planned files

- This plan, committed before any other change.
- One evidence report under `docs/evidence/` containing exact-main deployment/build status, source/test findings, candidate disposition, and the three evidence classes.

No application source, test, workflow, landing page, UI, pricing, schema, RLS, migration, secret, or production-data change is authorized by this plan. If a real defect is discovered but cannot be safely reproduced and verified in the available workspace, document it as follow-up rather than pushing an unverified fix.

## Verification and acceptance

- Exact main SHA and PR head SHA must be recorded in full.
- Report deploy-request success separately from a confirmed live `version.json`/bundle readback.
- CI results must be terminal on one immutable SHA; SKIPPED is never PASS.
- Separate `قريت`, `اختبرت`, and `شفت حي`; do not promote source inspection to runtime evidence.
- Zero production writes/deletes and zero Supabase mutations.
- Keep #200 untouched, evidence map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED, and Nusuk `not_signed_off`.
- Draft only; no Ready, assistant PASS, self-merge, or push after Boss's exact-head verdict.

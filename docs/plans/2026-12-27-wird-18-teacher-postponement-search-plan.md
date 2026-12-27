# Plan — teacher postponement triage search and priority

Date: 2026-12-27
Base: `6ed753553e3ce1541770b21df22688738376376f`
Branch: `feat/wird-18-teacher-postponement-search-2026-12-27`

## Inspection findings

- Current main is `6ed753553e3ce1541770b21df22688738376376f`; the live site was last recorded on the same SHA.
- The only open PR is deferred #200; it will not be touched.
- The existing teacher postponement view at `/teacher?tab=postponements` has status filters only. It renders every request in the supplied order and offers no way to find a student, session, or reason in a long request list.
- `PostponementRequest` already provides student, session title, reason, review note, status and createdAt. This improvement needs no new API, schema, RPC, secrets, session fixtures, or production writes.
- Reuse the existing Wird/Nusuk-aligned panel, request-card, and button styles; keep the change confined to the authenticated teacher screen.

## Goal

Make the teacher's postponement inbox actionable at scale: search by student/session/reason/review note, keep pending requests first with oldest pending request first, and provide explicit no-match/clear-search behavior. Preserve existing status filters and the fact that final approval/rejection remains administrative.

## Planned files

1. `apps/web/src/lib/teacher-postponement-triage.mjs` — pure deterministic normalization, filtering and priority ordering.
2. `apps/web/src/lib/teacher-postponement-triage.d.mts` — typed public contract.
3. `apps/web/src/TeacherPostponementTriage.tsx` — controlled localized search field, result count, clear action, pending-first ordered list and distinct search-empty state.
4. `apps/web/scripts/teacher-postponement-triage.test.mjs` — deterministic tests for Arabic normalization, matching fields, status filtering, pending-first/oldest-first ordering and immutable inputs.
5. `apps/web/scripts/teacher-postponement-triage-contract.test.mjs` — visible UI contract assertions for accessible search and clear/no-match behavior.
6. `.github/workflows/live-production-role-mushaf.yml` — route this product branch through the existing read-only teacher/student/admin role matrix and post-deploy role verification. Do not enable production-write mode or any LIVE_DEMO_* session-dependent flow.

## Acceptance

- Run the focused Node tests, all existing app contract tests, validate, both TypeScript builds and GitGuardian.
- `live-production-qa` must execute successfully on the exact final PR head; SKIPPED is not PASS.
- After merge, verify Cloudflare's deployed commit equals the merge SHA, then open the live app at 390px and 1440px and inspect the authenticated teacher postponements screen read-only. No production write/delete, no session creation, no changes to pricing, landing page, mascot public behavior, or #200.
- If any required check fails, diagnose its logs and fix on this same branch. Merge only when all required checks are green on the exact head.

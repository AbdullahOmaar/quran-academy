# Plan — post-#494 WIRD-17 owner-blocker audit

Date: 2026-12-29 (EET)
Base: `main` at `2c7abc2e588351722a9a9ad9d053edb92d26683b`
Branch: `docs/post494-wird17-owner-blocker-audit-2026-12-29`
Scope: one read-only evidence batch; no product behavior change.

## Goal and selected partial item

Audit **WIRD-17 — teacher waiting / next assigned class** as the next partial evidence item. Keep the canonical map at **20 PROVEN / 7 PARTIAL / 2 BLOCKED** unless genuinely new, owner-authorized production evidence satisfies the acceptance criteria.

## Why WIRD-17

- Existing source and contract tests already cover role-specific teacher/student waiting copy, selecting a real upcoming session from the existing role-scoped list, no fabricated session or meeting URL, and fail-closed timezone handling.
- The latest recorded disposition (post-#468, 2026-12-29) says the authenticated schedule-readiness audit was skipped because owner-managed student/teacher credentials and an owner-assigned real upcoming teacher session were not supplied/authorized.
- The older authenticated live blocker record (2026-12-24) observed zero legitimate visible teacher sessions and explicitly forbids creating one to manufacture evidence.
- Therefore the current gap is not a source/test gap that can honestly be closed with another fixture. The missing acceptance evidence is a real, owner-designated upcoming teacher session observed through the authenticated read-only route.

## Planned files

1. This plan: `docs/plans/2026-12-29-post494-wird17-owner-blocker-audit-plan.md`.
2. One evidence disposition: `docs/evidence/post494-wird17-owner-blocker-audit-2026-12-29.md`, recording inspected source/tests, historical live evidence provenance, current owner gate, exact missing evidence, and why the map remains unchanged.

The existing `wird-17-calendar-next-session-recovery.test.mjs` and `wird-17-teacher-waiting-dark-contract.test.mjs` already cover the source contract and are already part of the canonical `npm run check`; this batch will run them rather than duplicate them.

No application UI, landing page, prices, plan administration, Bottom Sheets, Nusuk parity, database, workflow secrets, schema, RLS, migrations, or production data will be changed.

## Verification

- Inspect current main source, tests, owner-gated audit, workflow authorization logic, and prior evidence before editing.
- Run the existing `wird-17-calendar-next-session-recovery.test.mjs` and `wird-17-teacher-waiting-dark-contract.test.mjs` via the repository's canonical `npm run check` / build checks through CI on the exact PR head.
- Run standard live-production QA only in its existing read-only lane; any authenticated WIRD-17 step that is owner-gated or skipped remains **SKIPPED**, not PASS.
- Confirm zero production writes/deletes and zero Supabase mutations.
- Confirm PR base/head, diff, and all required terminal check results against one immutable full SHA before publishing the evidence packet.

## Acceptance and stop conditions

- Evidence report accurately separates `قريت`, `اختبرت`, and prior `شفت حي`; no stale artifact is presented as a new live check.
- WIRD-17 remains PARTIAL absent a current owner-designated real upcoming session and authorized existing student/teacher identities.
- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**; Nusuk remains `not_signed_off`.
- #200 stays untouched. No new branch/PR while this one is open.
- PR remains Draft pending Boss's exact-head verdict. No Ready, assistant PASS, self-merge, or post-PASS push.

## Safety boundaries

No production authentication, `LIVE_DEMO_*` credentials, session creation/reuse/update/delete, meeting-link creation, production writes/deletes, Supabase mutations/schema/RLS/migrations/secrets, or cleanup. No use of preview fixtures to claim live behavior.
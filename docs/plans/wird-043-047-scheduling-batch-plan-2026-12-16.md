# WIRD-043..047 — Scheduling and lesson operations batch 4

Date: 2026-12-16
Repository: `AbdullahOmaar/quran-academy`
Base: `6b1911cb372c971d7c5ccb5cfaacd03b0e60d6de`
Branch: `feat/wird-043-047-scheduling-2026-12-16`

## Pre-change inspection

- Main has no open pull requests; the only deployment source remains `main`.
- Existing app stores sessions in `quran_academy.sessions` as one student per session, with UTC `starts_at/ends_at`, teacher/student foreign keys, status, and existing RLS.
- Academy timezone is already read from `academies.timezone`; the frontend has an IANA local-date-time to UTC converter.
- Existing meeting URL release is server-authoritative and must remain unchanged.
- Existing OS-223 Bottom Sheet CSS already reserves the mobile bottom-navigation hit area, scrolls forms internally, and keeps notifications as a small bell-anchored popover.
- Existing live 390px workflow and contract tests are the acceptance baseline.
- Existing postponement request table is available. No owner policy/deadline may be inferred.

## Scope and implementation

1. WIRD-043 — add per-teacher IANA timezone and weekly availability windows, with scoped RLS and authenticated RPCs to read/save availability.
2. WIRD-044 — add a server-side availability suggestion RPC and transactional conflict checks for teacher and every selected student. Never trust browser-only checks.
3. WIRD-045 — add recurring series metadata and a single-transaction create RPC; add all-or-nothing bulk shift for future planned occurrences only. Preserve completed/active/cancelled records.
4. WIRD-046 — add absence/make-up request capture and admin review without applying a make-up entitlement, fee change, or deadline. **OWNER DECISION REQUIRED:** absence policy, request deadline, and what approval means operationally.
5. WIRD-047 — make the existing session detail surface explicit across before/during/after states while preserving the current server-authoritative meeting-link gate. **OWNER DECISION REQUIRED:** any post-session grace/meeting-link allowance; do not extend access by default.

## Files expected

- New migration under `supabase/migrations/` and mirror it into canonical `supabase/schema.sql`.
- New SQL contract test under `supabase/tests/`.
- Update `.github/workflows/database-schema.yml` expected table counts and run the new contract on clean-schema and ordered-migration paths.
- Update `apps/web/src/lib/sync.tsx` with typed, safe RPC wrappers.
- Add a focused scheduling component and integrate into existing teacher/admin pages; use existing design tokens, role shell, and OS-223 Bottom Sheet contract. Long workflows stay on their dedicated page.
- Update existing lesson-detail contract and add focused scheduling contract tests.
- Update the existing session detail state presentation without exposing meeting URLs or changing the 15-minute server eligibility rule.
- Add a concise evidence/owner-decision record under `docs/evidence/`.

## Validation and acceptance

- SQL clean-schema install and full ordered migration chain pass.
- New SQL contract covers authorization, timezone validation, availability overlap rejection, teacher/student collision rejection, atomic recurring creation, atomic reschedule rollback, and absence request review without automatic entitlements.
- TypeScript build and complete `npm run check` pass.
- Existing Bottom Sheet and notification contract remains green.
- CI is green on the exact PR head (no skipped checks treated as passed).
- Merge only after exact-head checks pass.
- Confirm automatic Cloudflare deployment on the resulting main SHA; never disable deployment.
- Run the existing live 390px homepage/login verification against `https://wirdacademy.pages.dev`, and record the deployed JS bundle and viewport evidence.
- Owner-only secrets `LIVE_DEMO_*`, `OS207_WORKER_SECRET`, WIRD-046 policy/deadline, and WIRD-047 post-session grace remain explicitly blocked pending owner action.

## Design review

Use the existing Wird shell and Nusuk interaction-quality reference. Availability editing is a compact Bottom Sheet; the multi-field recurring-series editor is a dedicated page, not a crowded modal. Bottom navigation stays above overlays and tappable. No new palette or parallel design system.

# Plan — WIRD-18 teacher dashboard metric deduplication

Date: 2026-12-27
Repository: `AbdullahOmaar/quran-academy`
Base SHA: `d29e8eae600ba32c405868211b8aab9726c8d0b9`
Branch: `fix/wird-18-teacher-dashboard-stats-dedup-2026-12-27`

## Preflight and root cause

- `main` is pinned to the #422 merge commit above; the only open PR is owner-deferred #200, which remains untouched.
- The teacher home currently renders student count and pending postponement count in both `.compact-stats` and `.overview-dashboard-grid`.
- Upcoming classes appears only in the compact strip, while completed classes and assessments appear only in the dashboard grid.
- This is a real UI duplication/information-architecture defect in the existing teacher home, independent of owner-provided Nusuk raw screenshots, approved tokens, or a writable non-production media environment.

## Goal

Present all five teacher-home metrics exactly once in the existing responsive dashboard grid:
1. Active students.
2. Upcoming classes.
3. Completed classes.
4. Recorded assessments.
5. Pending postponement requests.

Preserve each existing source expression and filtering rule. Remove the duplicate compact metric strip from the teacher home only. Do not change student or admin home layouts.

## Planned files

1. `apps/web/src/App.tsx`
   - Remove the teacher-home `.compact-stats` strip.
   - Add the existing upcoming-session count as a dashboard card.
   - Keep all five metric source expressions unchanged.
2. `apps/web/scripts/truth-first-screen-contract.test.mjs`
   - Add a teacher-home regression asserting the five metrics each occur once in the teacher dashboard, the compact duplicate strip is absent there, and the existing deduplicated postponement source remains authoritative.
3. This plan file records scope and acceptance; no evidence/readout PR or evidence-only artifacts.

## Validation and acceptance

- Focused `truth-first-screen-contract.test.mjs`.
- Full `npm run check` and `npm run build`.
- All five required PR checks must be SUCCESS on the exact final head: validate, GitGuardian, build #1, build #2, live-production-qa. SKIPPED is not success.
- After merge, verify exact main SHA, branch deletion, Cloudflare production deploy, live `/version.json`, home and login, and read-only role/viewport QA.
- Acceptance: five unique teacher metrics, no changed data sources or calculations, responsive existing 4/2-column dashboard behavior, no production writes/deletes.

## Guardrails

- No PR for monitoring or evidence collection; this PR is an application UI fix plus its regression test.
- No changes to #200, public landing page, APIs, migrations, RLS, secrets, sessions, production data, prices, subscriptions, or cleanup.
- Nusuk remains the ready-made UI/UX reference; no new design system or component kit.
- Existing Bottom Sheet rules, admin-managed dynamic pricing, and designed dormant-feature states remain unchanged.
- Map stays 20 proven / 7 partial / 2 blocked unless independent acceptance evidence qualifies a row. WIRD-18 remains PARTIAL without a real authorized non-zero postponement request.

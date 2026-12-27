# Plan — WIRD-18 teacher dashboard metric deduplication

Date: 2026-12-27
Repository: `AbdullahOmaar/quran-academy`
Base SHA: `d29e8eae600ba32c405868211b8aab9726c8d0b9`
Branch: `fix/wird-18-teacher-dashboard-stats-dedup-2026-12-27`

## Preflight and root cause

- `main` is pinned to the #422 merge commit above; the only open PR is owner-deferred #200, which remains untouched.
- The teacher home rendered student count and pending postponement count in both `.compact-stats` and `.overview-dashboard-grid`.
- Upcoming classes appeared only in the compact strip, while completed classes and assessments appeared only in the dashboard grid.
- Initial CI showed `live-production-qa=SKIPPED`: the branch was missing from the workflow's explicit PR branch allowlist. This is a workflow-routing defect, not a product test failure. The plan now includes a narrow routing correction so this UI-only PR receives the existing read-only QA rather than skipping it.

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
   - Preserve the accessible pending count via `formatPendingCount(count)` as plain Arabic-Indic text, without the former zero illustration.
2. `apps/web/src/styles/03-forms-and-language.css`
   - Reuse the existing dashboard card styles and set the teacher grid to 5 columns at wide widths, 3 at tablet widths, and 2 on phones.
3. `apps/web/scripts/smoke-check.mjs`
   - Update the existing teacher-home ordering invariant to target the unified metrics grid instead of the removed compact strip, retaining the requirement that the next-class panel precedes metrics and no duplicate shortcut destinations exist.
4. `apps/web/scripts/truth-first-screen-contract.test.mjs`
   - Add a teacher-home regression asserting the five metrics each occur once, the compact duplicate strip is absent, existing data sources remain authoritative, and the responsive breakpoints are retained.
5. `apps/web/scripts/wird-17-teacher-waiting-dark-contract.test.mjs`
   - Protect the exact branch routing and UI/UX-only classification so live QA runs without enabling production writes.
6. `.github/workflows/live-production-role-mushaf.yml`
   - Add only this branch to the existing live-production QA PR allowlist and explicit UI/UX-only allowlists. Do not change assertions, job steps, or owner-controlled write gates. This keeps the required QA enabled and the run read-only even if a production-write opt-in secret exists.
7. This plan file records scope; no evidence/readout PR or evidence-only artifacts.

## Validation and acceptance

- Focused `truth-first-screen-contract.test.mjs`.
- Full `npm run check` and `npm run build`.
- All five required PR checks must be SUCCESS on the exact final head: validate, GitGuardian, build #1, build #2, live-production-qa. SKIPPED is not success.
- After merge, verify exact main SHA, branch deletion, Cloudflare production deploy, live `/version.json`, home and login, and read-only role/viewport QA.
- Acceptance: five unique teacher metrics, no changed data sources or calculations, 5/3/2 responsive grid, no production writes/deletes.

## Guardrails

- No PR for monitoring or evidence collection; this PR is an application UI fix plus its regression test.
- No changes to #200, public landing page, APIs, migrations, RLS, secrets, sessions, production data, prices, subscriptions, or cleanup.
- Nusuk remains the ready-made UI/UX reference; no new design system or component kit.
- Existing Bottom Sheet rules, admin-managed dynamic pricing, and designed dormant-feature states remain unchanged.
- Map stays 20 proven / 7 partial / 2 blocked unless independent acceptance evidence qualifies a row. WIRD-18 remains PARTIAL without a real authorized non-zero postponement request.

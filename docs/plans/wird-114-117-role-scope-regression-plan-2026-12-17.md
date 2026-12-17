# Role-scoped contest entries and periodic reports — WIRD-001..004 coverage hardening

Status: plan-first; implementation not started in this commit.
Base: `main` at `72fb963f14523cae78eb4b3e5ad87303142462c2`.
Issue trail: #221 comment dated 2026-12-17 (role-scope contests and periodic reports).
Sequence labels WIRD-114..117 are provisional internal labels only. Canonical product-review scope is WIRD-001..004; no canonical PGOS mapping is claimed.

## 1. Source audit

- `docs/product-review-2026-12-15.md` identifies WIRD-001..004 as P0: contest-entry visibility, periodic-report visibility, assigned-only report creation selector, and automated no-leak regression coverage.
- `apps/web/src/LearningModulesPage.tsx` currently filters contest entries and periodic reports by role: admin sees the academy set, teacher sees assigned student rows, student sees self. The teacher report selector uses active assigned students.
- `apps/web/src/lib/sync-learning.ts` reads contest entries only through `memorization_contest_entries_safe`.
- `supabase/migrations/20261216030000_os224_contest_lifecycle.sql` defines the safe view for admin/assigned teacher/student-self and masks teacher notes from students.
- `supabase/migrations/20261214050000_loop1304_learning_modules.sql` defines relationship-scoped contest-entry and periodic-report read/write policies.
- `apps/web/scripts/learning-module-role-scope.test.mjs` already pins some source patterns, but does not exercise a pure role-scope helper over representative cross-student fixture rows or explicitly pin periodic-report policy predicates and reject broad member-only policy regressions.
- `report-provenance-contract.test.mjs` covers the separate admin aggregate dashboard snapshot; it is not the per-student periodic-report surface.

## 2. Included work

### WIRD-114 — shared pure role-scope selectors
- Extract existing role semantics into a small pure helper.
- Admin: all rows supplied for the current academy query.
- Teacher: rows for assigned student IDs only.
- Student: own rows only.
- Empty/missing assignment list yields no teacher rows.
- Use the helper for contest entries and periodic reports; preserve existing data source, role mapping, and empty states.

### WIRD-115 — contest-entry privacy regression
- Add behavior tests using fixture objects for admin-all, teacher-assigned-only, student-self-only, empty assignment, and cross-student exclusion.
- Pin use of the safe view, not the base table.
- Pin server view row filtering and student masking of teacher notes.
- Pin relationship-scoped read/insert/update policies; reject a broad academy-member-only policy in the test contract.
- Preserve teacher/admin review controls and student read-only behavior.

### WIRD-116 — periodic-report privacy regression
- Add the same role behavior tests for report rows.
- Test the teacher's assigned-only, active-student report selector.
- Pin the existing periodic-report read/write RLS predicates and ensure no broad academy-member-only read policy is accepted.
- Preserve authenticated report generation, existing academy timezone handling, and canonical report upsert identity.

### WIRD-117 — responsive/release evidence
- Run full check, TypeScript build, exact-head GitGuardian, and the existing student/teacher/admin browser journey.
- Review the role matrix at 390px, Arabic/English × light/dark, and a 1440px spot check.
- Confirm no horizontal overflow, unauthorized cross-student rows, raw backend errors, or false claims of authenticated live proof.
- Do not add new forms. Existing compact forms remain closed by default; where shown, they must remain Bottom Sheets above the persistent bottom navigation with internal scrolling.

## 3. Acceptance gates

- Pure helper tests prove all three roles and negative cross-student cases with fixture rows.
- Page uses the shared helper for both contest entries and periodic reports.
- Migration contract verifies safe view, masked teacher note, and relationship-scoped read/write policies.
- Teacher report selector is limited to active assigned students; student cannot create reports; admin retains academy-wide selector.
- Existing contest/review/report workflows and all pre-existing tests remain green.
- Exact PR-head build, validate, GitGuardian and role journey all pass.
- After merge: automatic Pages deployment only; verify merged SHA, deployment SHA, bundle parity, and live 390px workflow.

## 4. Explicit exclusions / owner gates

- No SQL, migration, RLS, grant, RPC, hosted Supabase mutation, account/secret change, or live JWT/RLS test.
- Real authenticated positive/negative JWT matrix is `BLOCKED-OWNER — Abdullah Omar` pending owner-approved disposable identities and project access. Fixture/source tests are not represented as production authorization proof.
- No guardian role, cross-academy feature, new filters, finance/report dashboard redesign, new report metrics, or public social behavior.
- No plan/pricing, Quran text/corpus, audio, payment, or certificate changes.
- Do not update canonical PGOS/Ous task status; the task mapping remains owner-controlled and unavailable.

## 5. Fixed execution rules

- One branch and one PR only. This branch is the sole active batch.
- Plan file is the first commit; inspect exact source again before implementation.
- Nusuk remains the ready-made UI/UX reference; reuse existing Wird shell/components, no redesign from scratch.
- Preserve Arabic/English, light/dark and 390px behavior.
- PR #200 untouched; PR #223/#224 remain closed.
- No web/search tools, no manual deployment, and automatic Cloudflare Pages deployment remains enabled.

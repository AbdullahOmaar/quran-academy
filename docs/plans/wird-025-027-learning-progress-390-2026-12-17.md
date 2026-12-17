# WIRD-025..027 — حفظ ومراجعة، سجل أخطاء التسميع، إنجاز الحلقة

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Base: `ae19e851d1a21a39b6484d9028ea158ce462202a`
Owner approval: explicit approval in the project conversation on 2026-12-17.
Execution: one branch, one PR, one deployment. PR #200 is reserved and untouched.

## 1. Goal and acceptance

Deliver one coherent, role-scoped learning workflow:

- WIRD-025: a student sees their own memorization/revision plan and today's Wird; assigned teachers can create and edit plans for their assigned students; academy admins can see all plans. Plans and days must be linked to the relevant lesson and assessment where the source records exist, without inventing Quran text.
- WIRD-026: a teacher records a recitation error from the lesson detail page with surah, ayah, error type and note/feedback. The student sees only their own learner-facing errors; the assigned teacher and academy admin see the appropriate staff view. Private teacher notes remain separate and never appear to students.
- WIRD-027: teacher/admin see per-halaqa progress across attendance, assessments, Wird/plan completion and recitation errors. A student sees only their own progress, never the other members' rows or names.
- Every new read/write path is enforced by database RLS, not only client-side filtering. Negative SQL tests must prove student A cannot read or modify student B's plans, plan days, errors or progress; an unassigned teacher cannot access another teacher's student; admin scope is academy-wide.
- Preserve the existing Nusuk-inspired shell and components. Compact forms use the shared Bottom Sheet standard above the persistent bottom navigation; no new design system.
- Prices/packages remain dynamic and unchanged. No Quran text, generated word IDs or unverified corpus data is introduced.

## 2. Pre-implementation audit (READ)

- Main is `ae19e851d1a21a39b6484d9028ea158ce462202a`; the only open PR found is owner-reserved PR #200. It is not part of this work.
- WIRD-048..052 already provides the initial learning-plan/day tables, seven-day atomic plan creation, assessment-error records, separate private teacher notes and a shared LearningLoopPanel.
- The current LearningLoopPanel creates plans and records errors on the generic learning page, not from the lesson detail page. Plan days are date-based and do not expose an explicit lesson/assessment link.
- Existing ordered migration `20261213015000_os206_role_scoped_rls.sql` defines `private.can_read_student` and scoped reads for learning records, assessments, assessment errors, sessions and attendance. Preserve and extend these helpers; do not reintroduce academy-wide student reads.
- The current group learning progress experience is not a consolidated halaqa dashboard. Existing workspace/report services and role shell should be reused.
- `supabase/schema.sql` is the clean bootstrap schema; it must stay consistent with the ordered migration chain for every new policy/table/column.
- Existing CI runs clean-schema and ordered-migration PostgreSQL checks, the WIRD-048..052 SQL contract, WIRD-084 atomic-plan contract, and a 390px role/locale/theme browser matrix. Extend these rather than adding a parallel test harness.

## 3. One implementation plan

### Goal / source files
1. Database:
   - Add one ordered migration under `supabase/migrations/` for plan-to-session/assessment associations, session-bound assessment-error records, halaqa progress access, and the least-privilege policies needed by these surfaces.
   - Mirror the resulting canonical schema in `supabase/schema.sql`.
   - Add `supabase/tests/wird_025_027_learning_progress_contract.sql` with two-student, two-teacher and admin fixtures; assert both allowed and denied SELECT/INSERT/UPDATE paths, including student A vs student B.
2. Data services:
   - Extend `apps/web/src/lib/sync.tsx` with narrowly scoped plan/lesson association reads/writes, session-bound error creation and halaqa progress loading. All functions must rely on authenticated identity and database RLS; reject mismatched session, assessment, student, teacher or academy references.
   - Keep private teacher notes in `assessment_error_private_notes`; never return them in student-facing queries.
3. UI:
   - Extend `apps/web/src/LearningLoopPanel.tsx` to show the student's own plan, today's Wird, linked lessons and linked assessment results; teacher/admin management remains role-scoped.
   - Add the error-entry surface to the existing session detail route in `apps/web/src/App.tsx` (or a focused component imported there), pre-bound to the current session and its assessed student. Reuse the existing Bottom Sheet primitive and fields.
   - Add a halaqa progress section to the existing learning workspace, using the current Nusuk/Wird cards and tables. Teacher/admin receive group summaries; student view is self-only.
   - Add Arabic/English copy parity in `apps/web/src/i18n.ts` where translation keys are used.
4. Tests/evidence:
   - Add focused Node contract tests for the session-page integration, role-specific view model, and student isolation.
   - Extend `apps/web/package.json` check script to run the new contracts.
   - Extend the existing Playwright 390px journey to capture student, teacher and admin learning surfaces and the teacher session error Bottom Sheet; assert that both new forms stay above the persistent bottom navigation and scroll internally; upload the actual screenshots as workflow artifacts.
   - Update this plan with implementation details and add a closeout evidence record. No secrets or customer data in fixtures.

### Validation
- PostgreSQL clean bootstrap and full ordered migrations both apply without error.
- Run existing SQL contracts plus the new WIRD-025..027 adversarial RLS contract on both schema paths.
- Run `npm run check` and `npm run build` in `apps/web`; run the complete existing 390px browser matrix plus the new role surfaces.
- Inspect every workflow step and screenshot artifact. Skipped is not passed.
- Push one completed batch and require CI on the exact final PR head.
- Merge only the exact green head. Let Cloudflare Pages deploy automatically; do not disable or manually replace it.
- After deployment, verify exact main/deployment SHA and bundle parity; open the production origin at 390px and capture actual student, teacher and admin screenshots. Separate demo/fixture evidence from authenticated live proof.

## 4. Explicit boundaries

- Do not touch PR #200 or its branch.
- Do not create a second branch or PR.
- Do not alter prices, packages, payment settings, secrets or customer sessions.
- Do not introduce Quran text or word-level references while source provenance is blocked.
- Do not claim a live authenticated role journey from fixtures. If owner-managed live credentials or a disposable session remain absent, record the exact `BLOCKED-OWNER` proof gap while still completing all independent work.
- Keep Cloudflare Pages automatic production deployment enabled.
- Source migration and RLS changes are part of this owner-approved scope; no unrelated hosted Supabase operations or data mutation.


## 5. Review corrections before PR

- Validate the surah/ayah pair against the academy's existing surah metadata; do not accept an ayah number outside that surah.
- Count all active-plan daily Wird entries, including days that are not linked to a lesson yet; count non-cancelled lessons as the attendance denominator.
- The local 390px role journey captures the learning dashboard and checks the plan Bottom Sheet for staff only; the lesson journey checks the teacher-only recitation-error Bottom Sheet and denies that control to student/admin.

- The teacher lesson-error form is lazy-loaded into its own chunk to keep the initial JavaScript bundle within the existing budget; the exact PR-head build enforces that budget.

- Lazy-load the existing session Mushaf panel as well, so the WIRD-026 lesson form does not push the established initial JavaScript budget over its limit.

- The lesson-level WIRD-026 entry form opens from an in-page button into a viewport portal, matching the plan and error-ledger sheets; browser checks use the visible trigger and inspect the open sheet at 390px.

- Explicitly constrain the portal sheet's fixed box to the viewport area above the navigation; the browser acceptance check measures the actual bottom edge against the navigation top, not just CSS declarations.

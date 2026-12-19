# WIRD — ج+و: دفتر أخطاء التسميع والتمرين اليومي

Date: 2026-12-19
Repository: `AbdullahOmaar/quran-academy`
Base: `d963a524f1dc2e0eb89312d0142987eb3dacef22`
Branch: `feat/wird-error-notebook-daily-exercise-2026-12-19`

## Goal
Connect the existing recitation-error ledger to a teacher-reviewed daily practice loop. Do not create a second error ledger or a parallel homework system.

## Preflight findings
- WIRD-025..027 and WIRD-048..052 already provide the canonical assessment error records, categories, repeat count, correction plan, learner feedback, separate staff-only notes, and role-scoped reads.
- `LearningLoopPanel.tsx` currently lists errors as a flat list and records new errors; it does not group recurring errors into a review notebook or convert the latest evaluation into an actionable daily exercise.
- Existing homework is a separate teacher-assigned submission workflow. The daily exercise must not be duplicated as homework; it will be a small, focused record linked to its source assessment/error.
- The current Nusk-inspired shell, bilingual tokens, role navigation, and shared Bottom Sheet are reused.

## Scope
1. **Error notebook:** keep the existing canonical assessment_errors table; derive repeated patterns by surah/ayah/category across records, show recurrence count and latest correction/learner feedback, and keep private teacher notes out of student reads.
2. **Daily exercise:** teacher can prepare a short draft from the latest evaluation and a selected error (for example, repeat a marked ayah and practice its correction); edit the wording and approve it. Students see only approved exercises for themselves and can record completion with a short note. No AI generation or external provider.
3. **Unified session report:** present assessment summary, linked error patterns, and the exercise generated from that evaluation together in the existing learning surface; preserve source links and role scope.
4. **Persistence/security:** add the smallest tenant-scoped exercise and completion records with RLS. Teacher/admin manage drafts and approvals; student can read approved exercises and create a completion record only for their own exercise. Never expose private teacher notes to students.
5. **Demo parity:** update existing demo fixtures using the current local learning store; no duplicate demo store.

## Files
- `apps/web/src/LearningLoopPanel.tsx` — recurring notebook view, teacher draft/edit/approve UI, student completion UI, unified assessment-to-exercise summary.
- `apps/web/src/lib/sync.tsx` — typed, tenant-scoped exercise read/create/update/approve and student completion functions.
- `supabase/migrations/<timestamp>_wird_error_notebook_daily_exercise.sql` and `supabase/schema.sql` — tenant-scoped exercise/completion schema and least-privilege RLS.
- `supabase/tests/wird_error_notebook_daily_exercise_contract.sql` — role and cross-student privacy contract.
- `apps/web/scripts/wird-error-notebook-daily-exercise.test.mjs` and `apps/web/package.json` — regression coverage and full-check integration.
- `.github/workflows/typescript-build.yml` only if existing workflow does not already run the relevant full build/check/browser gates; no gate weakening.
- This plan and a closeout evidence record.

## Validation / acceptance
- Full existing `npm run check` and `npm run build`, including the unchanged bundle budget.
- Clean schema and ordered migration SQL contracts, including student A/B isolation, unassigned teacher denial, and private-note separation.
- Arabic/English, light/dark, 390px and 1440px journeys for student, assigned teacher, and admin; Bottom Sheets remain above persistent bottom nav and scroll internally.
- Teacher can edit/approve an exercise derived from the latest assessment; student cannot see drafts and can log completion only for own approved exercise.
- Exact PR-head CI green, including `live-production-qa`; skipped is not passed.
- Merge only the exact green head; automatic Cloudflare Pages deployment; verify live bundle and 390/1440 view.

## Out of scope / owner gates
- No AI, automatic tajweed scoring, external audio processing, Quran text/word IDs, pricing, packages, production data mutation, credentials, or secret changes.
- Do not change Supabase project configuration or run production migrations manually.
- PR #200 remains untouched.
- One branch/one PR through merge and close; no parallel branch.

# WIRD-048..052 — Learning loop batch 5 plan

Date: 2026-12-16
Repository: `AbdullahOmaar/quran-academy`
Branch: `feat/wird-048-052-learning-loop-2026-12-16`
Base: `ed52078267d9f69985ffca6bbf829beba837d12d`

## Goal
Move the product from a session journal toward a teacher-governed learning loop: planned memorization/revision, observed recitation errors, a truthful live reading position, safe assisted-recitation boundaries, and a durable homework submission/review journey.

## Findings before implementation
- Existing learning modules already provide homework assignment/submission/review lifecycle through `homework_assignments_with_state`, `submit_homework_assignment`, and `review_homework_submission`. They currently persist one text field and one attachment URL; uploads are not a complete private multi-file workflow.
- Existing private per-session Quran-position Broadcast transport exists and validates stable references, acknowledgements, and session scope. The product's prior audit explicitly gates Quran text rendering until an approved, licensed riwayah-specific corpus is available. Reuse the transport; do not fabricate Quran text or use a public website as a substitute.
- Existing recitation assessment and session records provide adjacent concepts, but a new error ledger must not overwrite official teacher assessment or planned passage.
- Existing chat is student/teacher pair-scoped. Batch 6 must extend rather than replace that boundary.
- Nusuk-derived app shell, styles, Bottom Sheet disclosure pattern, notification bell, and bilingual UI are already in the app. No new UI kit or visual system.

## Implementation plan and boundaries

### WIRD-048 — configurable memorization and revision plan
- Add tenant-scoped plan configuration and student plan/progress records.
- Admin can configure the academy's default daily amount; teacher/admin can override the amount per student and learning path.
- Keep the default unset until configured by an admin; never hardcode a final amount.
- Store planned and completed quantities separately with unit/source metadata; weekly view is derived from daily plan entries.
- Late work is rescheduled forward without punitive red styling or fabricated completion.

### WIRD-049 — recitation error ledger
- Store canonical surah/ayah coordinates, category (forgetting, tajweed, articulation, pause, other), teacher note, repeat count, correction action and status.
- Word coordinate is nullable and may be set only when a verified corpus with stable word IDs is approved.
- Student reads their own learner-safe fields; private teacher notes remain teacher/admin-only. Admin aggregate view shows repeated categories without exposing private notes to students.
- Error entries remain distinct from official recitation assessment.

### WIRD-050 — licensed Mushaf and reading-position synchronization
- Reuse existing private per-session Realtime transport; teacher position drives student position, with reconnect/resync and hide/reveal controls.
- Persist only canonical position/checkpoint metadata and source identity, not Quran text.
- Until source, riwayah, provenance and license are approved, show the designed unavailable state; no text rendering and no external-site fallback.
- Owner decision explicitly required: licensed corpus/source, riwayah, license proof and permitted use.

### WIRD-051 — assisted audio recitation
- Do not upload student audio to any external provider, do not request provider credentials, and do not create automatic scores.
- Ship manual teacher evaluation as the complete safe path.
- Add a written provider decision record comparing integration criteria (data residency, retention/deletion, model training, child/minor data, Arabic/riwayah accuracy, pricing model, contractual terms, and human-review controls). No provider is selected and no prices are invented.
- Owner decisions: provider, cost ceiling, consent/retention policy and explicit authorization before any audio leaves the academy boundary.

### WIRD-052 — complete homework attachment lifecycle
- Extend the existing homework workflow rather than create a parallel assignment system.
- Private, tenant/assignment/student-scoped attachment metadata and storage; allow audio, image and document types with explicit byte limits and MIME validation.
- Support preview/playback, replace/delete, persistent upload state, submission/review/revision states, teacher comments and notifications on each transition.
- Preserve current idempotent submission/review RPCs and per-student isolation. No public bucket or permanent public URL.
- Use safe fallback states; never display raw storage/database errors.

## Files and expected changes
- `docs/plans/wird-048-052-learning-loop-plan-2026-12-16.md` — this plan, committed before implementation.
- `docs/research/wird-051-assisted-recitation-provider-decision.md` — provider comparison framework and owner gates; no external service activation.
- `supabase/migrations/<timestamp>_wird_048_052_learning_loop.sql` and `supabase/schema.sql` — tenant-scoped tables, constraints, RLS, private Storage policies and safe RPCs.
- `supabase/tests/wird_048_052_learning_loop_contract.sql` — clean-schema security, role and lifecycle contracts.
- `apps/web/src/lib/sync.tsx`, `apps/web/src/LearningModulesPage.tsx`, `apps/web/src/App.tsx` — typed reads/writes, learner/teacher/admin journeys, existing Nusuk-derived Bottom Sheets, and safe feature states.
- `apps/web/scripts/wird-048-052-learning-loop-contract.test.mjs`, `apps/web/package.json`, and `.github/workflows/database-schema.yml` — regression and migration gates.

## Validation gates
1. `npm run build` and `npm run check` from `apps/web`.
2. Clean schema and ordered migration path; RLS negative tests for cross-student, unassigned-teacher, student-private-note and anonymous access.
3. Attachment type/size/path isolation, replacement/deletion, retry persistence and notification idempotency contracts.
4. Existing and new 390px Arabic/English journeys at 390px: student, assigned teacher and admin; Bottom Sheets remain above persistent bottom navigation and internally scroll; dense workflows become pages.
5. Exact PR-head CI green. A skipped job is not passed.
6. Merge only the exact green head; verify automatic Cloudflare Pages deployment and then independently verify the live `https://wirdacademy.pages.dev` 390px page and bundle.

## Owner decisions (not blocking safe implementation)
- **WIRD-048 default daily amount:** admin must configure it; leave unset until configured.
- **WIRD-050 Mushaf source/riwayah/license:** blocked for Quran text rendering until approved; transport/state foundation can ship.
- **WIRD-051 audio provider/cost/consent:** blocked for external audio processing; manual evaluation remains complete.
- No new pricing, subscriptions, payment settings, demo credentials or hosted customer data changes.

## Non-negotiable constraints
One branch and one PR through merge/close. No parallel writer. No public web, Browser Use, TinyFish, public Quran text source, external audio processing, secrets, or production data mutation. Do not disable automatic deployment. Keep all current demo users and existing admin-managed package prices unchanged.

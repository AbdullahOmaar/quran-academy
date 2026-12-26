# Student/teacher homework follow-through — plan-first batch

**Base/main:** `0a7ac7d28ad99adf3626e8d2ec76271983d8317d`  
**Branch:** `feat/student-homework-followthrough-2026-12-27`  
**PR:** not opened yet; one branch and one PR for this batch.  
**Production writes:** prohibited. Read-only existing data only; no production submission, review, assignment, upload, cleanup, or account mutation.

## 1. Inspection findings (before implementation)

- #406 is merged and the current main/live release is `0a7ac7d28ad99adf3626e8d2ec76271983d8317d`. Post-merge TypeScript build and live-production QA both completed SUCCESS. The live role/Mushaf summary is `passed_with_external_dependencies`; owner-gated Mushaf, real-class lifecycle and other optional proofs remain skipped/blocked, not passed.
- #200 is the only open PR and is deferred/untouched.
- `StudentLessonPrepCard.tsx` reads the authenticated student's homework, but selects only the first item whose status is not completed/cancelled/reviewed. It shows title/instructions/due date only; it does not expose submitted/reviewed/revision state, teacher feedback, or a direct assignment link.
- `LearningModulesPage.tsx` already has a full homework lifecycle view, role-scoped `mine` collection, student submission, teacher review, and query-string deep-link support through `?assignment=<id>`. The existing Bottom Sheet forms are already closed by default and use the shared `data-os223-presentation="sheet"` contract.
- `loadLearningHomework(studentId)` waits for the authenticated session, verifies the current user, reads the existing RLS-scoped lifecycle view, and returns submission/review history. No new API, schema, migration, RPC, or policy is needed.
- The teacher queue is already restricted by `teacherId === user.id`; the student queue is restricted by `studentId === user.id`. Preserve these boundaries and re-filter student records before display.
- Student-visible feedback is the submission review feedback only. Do not read, add, or render private teacher notes.
- Current Nusuk official listing: version 11.19.7, Ministry of Hajj and Umrah; the store assets are directional references only, not raw in-app screen captures. Reuse the existing Wird/Nusuk-approved card rhythm and semantic tokens; do not invent a new component system or claim parity sign-off.

## 2. Product scope

### A. Student lesson-preparation card
1. Select the current student's actionable homework first, with deterministic priority for revision/overdue work and then due date; if no actionable assignment exists, show the latest reviewed assignment as the most recent feedback.
2. Keep `studentId === authenticated studentId` as a display guard in addition to the existing authenticated/RLS-scoped read.
3. Show the real lifecycle state: assigned, overdue, submitted/waiting for teacher review, needs revision, or reviewed. Show the academy-timezone due date and latest student-visible review feedback only when present.
4. Link to the existing `/student/learning?assignment=<id>` route so the student opens the exact assignment. Do not create a duplicate submission flow.
5. Keep designed loading, unavailable/coming-soon, and no-assignment states. Never expose raw backend errors.

### B. Teacher assignment queue
1. Keep the existing teacher-owned `mine` filter as the only source for counts and list ordering.
2. Put submitted assignments awaiting review first, then revision/overdue work, then other active assignments; use deterministic due-date ordering within priority.
3. Add a compact, non-interactive status summary (assigned, overdue, awaiting review, needs revision, reviewed) derived only from `mine`. Do not introduce filters or new actions.
4. Preserve the existing teacher review Bottom Sheet, required feedback, version-bound review and server-acknowledgement/idempotency behavior.

### C. Shared safety and presentation
- No new backend writes or changes to Supabase schema/RLS/operations.
- No private teacher note in student data or display.
- Keep student/teacher account isolation, assigned-teacher scope and current role access.
- Existing short forms remain Bottom Sheets rising above the persistent bottom bar with internal scrolling; crowded flows remain pages.
- Admin-managed package prices remain dynamic and untouched.
- Do not touch public landing, mascot, pricing, social publishing, QR, demo secrets, or PR #200.

## 3. Expected files

- `apps/web/src/lib/homework-inbox.mjs`: pure lifecycle ordering, student-card selection and status-count helpers.
- `apps/web/src/StudentLessonPrepCard.tsx`: show lifecycle state, latest student-visible feedback, and exact assignment deep link.
- `apps/web/src/LearningModulesPage.tsx`: role-scoped queue ordering and compact status summary.
- `apps/web/scripts/homework-inbox.test.mjs`: pure helper tests for status priority, due-date ordering, student isolation, closed/cancelled exclusion and summary counts.
- `apps/web/scripts/student-lesson-readiness-contract.test.mjs` and `apps/web/scripts/homework-lifecycle-contract.test.mjs`: preserve the existing private-note, RLS, Bottom Sheet and lifecycle assertions; add the new display/deep-link contracts.
- `apps/web/scripts/homework-demo-role-visibility.mjs`: extend fixture-only student/teacher checks for status summary and feedback visibility, with no production write path.
- This plan updated with exact implementation, checks, deployment and evidence.

## 4. Acceptance and verification

- Student A cannot see Student B's assignment, submission, review or feedback; selection and counts use only the authenticated student's rows.
- Teacher queue contains only assignments owned by the authenticated teacher; submitted-for-review rows are prioritized; no private teacher note is displayed to students.
- Student card distinguishes submitted, needs-revision, overdue, assigned and reviewed states; latest review feedback is displayed only if returned by the existing scoped view.
- Deep link opens the exact assignment in the existing learning page. No duplicate forms or new persistence path.
- Existing assignment creation/submission/review contract, idempotency, version binding and private attachment behavior remain unchanged.
- 390px and 1440px checks cover Arabic/English and light/dark where supported; no horizontal overflow, no raw errors, Bottom Sheets remain above persistent navigation and scroll internally.
- Run focused Node tests, `npm run check`, `npm run build`, validate, both build workflows, GitGuardian and read-only live-production QA on the exact final PR head. No assertions or workflow conditions may be weakened.
- Live QA must prove zero production writes/deletes and no blocked mutation, runtime error or raw backend leak.
- Merge only when every required check is SUCCESS on the exact latest head. After merge, wait for automatic Cloudflare Pages deployment, verify `version.json` and bundle identity, then check home/login and authenticated student/teacher screens at 390px and 1440px. Preserve all explicit SKIPPED/owner-blocked outcomes.
- Keep the 29-item map at 20 proven / 7 partial / 2 blocked and Nusuk parity `not_signed_off`.

## 5. Explicit non-goals

- No new session lifecycle, assessment scoring policy, Quran corpus, word-level Mushaf behavior or OS-225 business rule; the canonical task ledger is not available.
- No production writes, test submissions, assignment creation, review, attachment upload, or cleanup.
- No changes to admin pricing, public landing, mascot, social publishing, QR, analytics, secrets, deployment settings, or deferred PR #200.

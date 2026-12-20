# Next batch — authenticated two-account Mushaf sync + complete live class proof

Base: main after #308 merge (c1b380c3ab669a191775c181cc39522dfc84700f).
Branch: feat/live-mushaf-two-account-class-proof-2026-12-20

## Goal
Produce reproducible, authenticated production evidence for two independent users synchronizing the same Quran position, and for one complete real class lifecycle: admin schedules, teacher receives and marks attendance, records assessment and homework, and the student receives the saved result/homework from the server.

## Pre-implementation audit (must finish before product code changes)
1. Read the current Mushaf scripts/workflow and trace the existing private broadcast transport, channel authorization, corpus/version contract, and current persisted position/readback model.
2. Read the current class script/workflow and trace session.schedule, attendance.mark, recitation.submit typed-operation allowlist, worker receipts, normalized rows, and authenticated read-after-write paths.
3. Confirm current demo account identities/roles from authenticated directory RPC; never infer a person from row order or use shared browser storage. Confirm required LIVE_DEMO_* secrets are present without printing credentials.
4. Inspect current schema/RLS/policies read-only for the exact tables/RPCs used. No migrations, policy edits, secret changes, or hosted-data mutation without separate owner approval.
5. Confirm existing scripts' gaps from the latest post-deploy artifact and actual workflow logs. Do not assume a green workflow proves authenticated scenarios if the summary contains owner-gated/skipped results.

## Acceptance — Mushaf two-account round trip
- Sign in as the configured teacher and student in isolated browser contexts with distinct Supabase JWT subjects.
- Verify both identities and role/person mappings from the authoritative directory RPC.
- Open the same authorized session and corpus/version in both contexts.
- Move the teacher's Quran position using the existing authorized transport; capture the exact event/sequence and server acknowledgement.
- Verify the student receives the same canonical surah/ayah/word reference (word only when corpus IDs/provenance/license are verified).
- Reload both contexts and verify the last saved position from the authoritative persistence/readback path, not local storage or a transient broadcast.
- Test reconnect/retry, duplicate event idempotency, stale sequence rejection, unauthorized session subscription, and cross-session isolation.
- Capture sanitized operation IDs, authenticated role labels, sequence/version, server acknowledgements and 390/1440 AR/EN light/dark screenshots. Never expose JWTs or personal data.

## Acceptance — full real class lifecycle
- Admin authenticates and schedules a class for the exact teacher/student identities verified above; capture operation ID and trusted worker receipt status=applied plus normalized session row readback.
- Teacher independently authenticates, sees that session through their own JWT, marks the assigned student's attendance, and records four validated scores plus required note and homework.
- For each write, verify worker receipt status=applied and normalized canonical rows linked to the same session/student/teacher; no success toast alone.
- Student independently authenticates and reads only their own attendance/result/note/homework from server-backed endpoints after reload.
- Admin remains operational/read-only for assessment authoring. Negative tests: unassigned teacher, student requesting another student's result, admin attempting assessment write, stale session, duplicate submit/retry, mismatched student/session IDs.
- Verify no duplicate session, attendance, assessment, learning-record or homework rows after retry. Preserve operation identity where the existing typed contract supports it.

## UI and visual acceptance
- Reuse current SessionDetailPage, Nusuk reference assets/tokens and existing Bottom Sheets; no parallel lesson UI or redesign from scratch.
- 390px and 1440px, Arabic/English, light/dark, student/teacher/admin internal routes.
- Sheets open from the bottom above persistent bottom navigation; the nav remains visible and sheets scroll internally. Promote long/dense workflows to a page rather than nesting sheets.
- Capture exact screenshots and machine-readable reports for every role/state/theme/viewport. Keep fixture screenshots explicitly separate from authenticated production evidence.

## Delivery gates
- One branch only through PR merge and closure.
- Exact-head validate, build, GitGuardian, live-production QA and all authenticated post-deploy checks green; diagnose failures from actual logs and fix without weakening assertions.
- No BLOCKED status presented as proof. If required demo credentials/owner-controlled gates are absent, stop the claim and request the owner-approved prerequisite rather than fabricating evidence.
- Merge only after all gates pass; verify automatic Pages deployment SHA/bundle and post-deploy workflow.
- Explicitly out of scope: #305 (owner hold), #200 (deferred), Supabase migrations/policies/secrets, price/payment configuration, Cloudflare deployment configuration.


## Audit findings — 2026-12-20 (read-only)

### Existing Mushaf proof
- `live-mushaf-390.mjs` already creates separate Playwright browser contexts for student and teacher, authenticates both through Supabase Auth, reads their visible sessions, opens the same lesson, and exercises the live Mushaf canvas.
- It checks the live connection indicator, teacher-to-student selected-word propagation, student offline/reconnect recovery, and removes the per-session local position cache before re-entering the lesson.
- Current proof is only 390px. It records a `passed` summary with user IDs/session ID and screenshots, but it does not independently validate the authenticated subject-to-`academy_visible_people.person_id` mapping before selecting the shared lesson.
- Current persistence assertion is indirect: after cache removal and a fresh app login/reopen, the same selected word must reappear. It does not explicitly capture a transport event ID/sequence, a server acknowledgement, or a direct authoritative checkpoint row/readback. The test itself describes the channel as private, but the acceptance proof still needs to trace and assert its server-side contract.
- The session check currently requires a shared planned/active row and non-empty `teacher_id`/`student_id`, but does not compare those IDs against each authenticated account's directory mapping. This is a required safety gap to close before treating the run as proof.

### Existing real-class proof
- `live-real-class-390.mjs` already authenticates admin/teacher/student, checks the authenticated directory RPC for teacher/student identity mapping, schedules through the typed operation path, waits for a trusted worker receipt with `status=applied`, and reads the normalized session row.
- The teacher-side attendance and `recitation.submit` paths wait for applied worker receipts and normalized attendance, learning-record, assessment, and homework readbacks. The script also refreshes role workspaces and checks that the saved session is visible.
- `live-lesson-assessment-e2e.mjs` separately covers the lesson detail/assessment surface and screenshots at mobile and desktop sizes.
- Remaining audit work before implementation: inspect the rest of the class script for exact score validation, duplicate/idempotency and negative-role coverage; inspect the typed-operation allowlist, worker receipt implementation, private channel policy, checkpoint persistence/readback schema, and current artifact evidence. Schema/RLS inspection remains read-only.

### Production post-deploy failure
- Run `50600174449` completed with one failed step: `Verify authenticated G3 desktop English student, teacher and admin role matrix`.
- The exact log shows Supabase Auth returned an observable successful response and the expected user identity check passed, then Playwright timed out waiting for the role route at 15 seconds. The patch on this branch preserves the same role-route assertion, allows up to 30 seconds for production app/profile bootstrap, and records sanitized route/app/login diagnostics if it still fails.
- The workflow artifacts did not include `g3-live-desktop-english`, `live-role-screen-matrix`, `nusuk-theme-matrix`, `role-bottom-sheet-matrix`, `live-mushaf-390`, or `live-real-class-390` in that failed run. Therefore no claim is made that all internal routes, Nusuk comparison, sheet geometry, authenticated class, or two-account sync passed in that run.
- Existing live run did upload `live-home-390` and `live-home-desktop-english`; those do not substitute for internal-route evidence.

### Next implementation order
1. Complete the read-only trace of private Mushaf transport, channel authorization, event sequence/acknowledgement, and persisted checkpoint readback; then extend the current script to assert directory identity mapping and server-backed checkpoint restoration.
2. Finish reviewing class negative/idempotency cases and existing worker/schema contract; extend only missing assertions and use the existing class scripts rather than creating a parallel workflow.
3. Add 1440px Mushaf evidence and explicit AR/EN + light/dark route coverage only through existing Nusuk theme/role matrices; keep authenticated evidence distinct from visual-demo evidence.
4. Rerun package stability, every role/internal screen, and Bottom Sheet geometry against the deployed production origin; preserve the 8/40, 12/55, 16/70 USD expected values and repeated-read checks.
5. Do not merge until the exact PR head has green validate/build/live-production-qa/GitGuardian and the required post-deploy evidence artifacts exist and pass.

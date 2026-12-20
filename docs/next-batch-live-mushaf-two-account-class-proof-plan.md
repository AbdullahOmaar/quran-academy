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

# OS-207 — Supabase persistence and reliable synchronization

Status: **In progress — typed-operation implementation and local CI evidence underway; not deployed to a live academy database**  
Dependency: OS-206 identity and authorization (stacked on `feat/os-206-identity-accounts-permissions`).  
Owner acceptance: real database writes and reads, server-side application of queued operations, retry handling, two-device synchronization, and proof of no lost or duplicated records.

## 1. Current implementation — observed

The current web app is not yet using Supabase as its canonical domain store:

- `useStoredState` persists most domain collections in browser `localStorage`.
- `enqueueLocalSnapshot` stores one latest snapshot per local storage key. New edits to the same key replace the previous queued snapshot.
- `flushLocalOutbox` uploads those snapshots as `operation_type = 'ui_state_snapshot'` into `quran_academy.offline_operations`.
- The current client does not apply those snapshots to normalized domain tables. A successful upload only means the inbox accepted the snapshot; it does **not** mean a student, session, attendance, recitation, payment, or other domain row was written.
- The current UI sync status must therefore not claim that domain records are synchronized merely because an inbox upsert succeeded.

Existing normalized tables in `quran_academy` include academies, memberships, students, teachers, halaqat, enrollments, sessions, attendance, learning records, recitation assessments, postponement requests, conversations/messages, invoices, payments, subscriptions, and certificates-related foundations. The schema also has an `offline_operations` inbox with a unique `(academy_id, client_operation_id)` key.

## 2. Target behavior

Supabase becomes the canonical shared source of truth for domain records. Browser storage is an offline cache/draft and an outbox only.

1. **Typed operations, not opaque snapshots.** Every write is an explicit, versioned operation with a stable client operation ID, entity type, action, stable entity IDs, payload, and client timestamp. Do not replace a sequence of critical writes with one whole-state snapshot.
2. **Identity and tenant binding.** The server derives the actor from the verified Auth JWT and resolves the active academy membership. Never trust client-supplied actor IDs, role names, or academy IDs as authorization evidence.
3. **Role/object authorization.** A student may only create or read their own permitted records; a teacher may only act on assigned students and sessions; guardians are limited to linked students and granted capabilities; admin/owner access is academy-scoped. This relies on the OS-206 role-scoped RLS/security gate and must not bypass it casually.
4. **Durable processing.** A backend worker claims queued operations safely under concurrency, validates the operation and actor/object relationship, applies the domain write transactionally, and records the result. Claiming must prevent two workers from applying the same operation concurrently.
5. **Idempotency.** The client operation ID is unique within an academy and is also stored on supported domain rows where needed. Re-delivery, network retries, and worker restarts must not create duplicate sessions, attendance, learning records, or payments.
6. **Retries and failures.** Transient failures return to a retryable state with bounded backoff and attempt metadata. Validation/authorization failures become terminal and visible with a safe error message. No silent dropping.
7. **Truthful status.** Client status distinguishes local-only, queued, processing, applied, retrying, conflict, and failed. A write is only shown as applied after the worker confirms the normalized database transaction committed.
8. **Cross-device reads.** Authenticated clients fetch their permitted normalized records from Supabase and refresh/subcribe to relevant changes. Device A's successful write must appear on device B after the server confirms it.
9. **Profile assets.** The PR #3 browser-local photo is a temporary phase. The durable account profile must store the image file in Supabase Storage under a user-scoped path, keep only the storage path/reference in `profiles.avatar_path`, and enforce upload/read/delete policies so one account cannot replace or read another account's private photo. Do not store base64 image data in normalized database rows, and do not invent a bucket name before inspecting the dedicated academy project.

## 3. Implementation sequence

- [ ] Define a typed operation contract and explicit allowlist of supported domain commands.
- [ ] Decide and implement the durable queue/claim strategy. Evaluate the existing inbox against Supabase's queue facilities; choose one canonical mechanism rather than running parallel queues.
- [ ] Add attempt count, retry scheduling, lease/claim metadata, terminal error fields, and processing/applied timestamps where required.
- [ ] Implement the backend worker and transactional domain handlers. Reject unknown operation types and malformed payloads.
- [ ] Add role/object authorization tests for student, teacher, guardian, and admin. Do not use service-role access as a substitute for authorization.
- [ ] Replace browser-local profile photo persistence with user-scoped Supabase Storage upload/read/delete policies and a stable `profiles.avatar_path` reference.
- [ ] Replace local snapshot uploads with typed operations for the first vertical slice: session scheduling, attendance, and Quran learning record/recitation assessment.
- [ ] Read those records from normalized Supabase tables; keep local cache as an offline presentation layer only.
- [ ] Add network-offline, transient-error, retry, duplicate-delivery, concurrent-worker, and two-device E2E tests.
- [ ] Expand the same pattern to postponements, messages/notifications, invoices/payments, certificates, and other modules.
- [ ] Add a migration generated with the Supabase CLI and verify it against the dedicated academy project before marking the task complete.

## 3A. Implemented on the OS-207 branch (local-only; do not mark complete)

- Added a versioned operation contract with stable UUIDs and strict payload validation for `session.schedule`, `attendance.mark`, and `recitation.submit`.
- Added a separate typed local outbox. Legacy whole-state snapshots remain device-local and are no longer uploaded as domain writes.
- Typed operations are retained until the client reads `status=applied`; queued/processing/retrying/conflict/failed are not represented as applied.
- Added server-side transactional operation handlers. Actor and academy membership are reloaded from the inbox row and live membership tables; role/object checks are repeated on the server.
- The stacked OS-206 identity guard now compares row fields through JSONB, so attendance upserts can safely replay without referencing columns that do not exist on the target row.
- Added queue attempt metadata, retry scheduling, leases, and atomic `FOR UPDATE SKIP LOCKED` claims. Only service-role callers may claim, apply, or finish operations.
- Added a server-only Edge Function worker entrypoint. It is code only and has not been deployed or configured with a worker secret.
- Added Node tests for operation validation, stable IDs, role preflight, bounded retry backoff, and disjoint concurrent-claim reference behavior.
- Added disposable local PostgreSQL tests for schema/RLS coverage, service-role-only RPC permissions, retry/lease recovery, concurrent claims, and role/object authorization for owner/admin, assigned/unassigned teachers, students, and guardians.
- First vertical slice wired in the app: individual/group session scheduling, attendance updates, and Quran recitation plus assessment payloads. Group schedules create one normalized session per student with a stable local-to-server session ID map.

**Not yet proven:** no live Supabase migration/application, no real authenticated production write/read, no two-device read-after-write, no deployed worker, and no verified cross-device profile storage. These remain explicit acceptance gates.

**Latest local CI snapshot (2026-12-13):**
- PostgreSQL schema/RLS + service-role + queue concurrency/lease + role/object authorization + operation replay idempotency: passed on current head `f97230f` — [run 49120551386](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49120551386).
- TypeScript build, Node/smoke checks, and responsive shell capture: passed; full student/teacher/admin Playwright journey still running — [run 49120551399](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49120551399).
- GitGuardian reports a historical generic-password occurrence in commit `28c5fbc` from the disposable local Postgres password. Current workflow removes the password and uses `POSTGRES_HOST_AUTH_METHOD: trust` for the ephemeral CI service only. The historical finding remains in PR history; no hosted credential is involved. Do not merge while the check is neutral.


## 4. Acceptance evidence required

- A real authenticated write is visible in the expected normalized table.
- A second independent browser/device can read the same record under the correct permissions.
- A network interruption leaves a durable pending operation; reconnecting applies it without user data loss.
- Replaying the same operation ID does not create a duplicate.
- Two workers cannot claim/apply the same operation concurrently.
- A transient worker/database failure is retried; a permanent invalid/unauthorized operation is not retried forever and is visible for review.
- Negative tests prove one student cannot read or mutate another student's records, a teacher cannot act outside assigned students, a guardian cannot exceed linked permissions, and an admin cannot cross academy boundaries.
- CI is green on the exact PR head and 390px screenshots cover the affected student/teacher/admin flows.

## 5. Current blockers and non-claims

- The dedicated Quran Academy Supabase project is not present in the currently connected Supabase accounts. Do not run SQL, migrations, deploy functions, or tests against the unrelated `n8n-3a` or `wedora-production` projects.
- OS-206 has an unresolved role/object RLS gap and guardian onboarding/UI is not complete. OS-207 cannot claim secure multi-role synchronization until that dependency is resolved.
- Supabase CLI is not available in the current execution environment. Per the Supabase workflow, a migration filename must be generated by `supabase migration new`; do not invent a timestamped migration filename.
- No real cross-device write/read, worker application, retry, or no-duplicate evidence exists yet. This document is a discovery baseline, not completion evidence.

## 6. UI/UX rule

Any sync, conflict, retry, pending, or failure interface added in this group must use the Nusuk app as the primary interaction reference (clear hierarchy, restrained outline icons, spacing, and dark-mode behavior) while retaining Wird's colors and identity. Do not add noisy status badges or invent a new visual language.


Main reconciliation: merged main d48585f as a second parent in 587ef41, preserving all OS-207 commits without force-push. PR now targets main. Exact-head CI and GitGuardian must be checked on the updated head; the historical placeholder occurrence remains documented and was not rewritten.


Latest live main reconciliation: bb5f113 (PR #12 default-avatar update) is included as a second parent without force-push or dropping the workstream commits. Exact-head CI must be checked again after this reconciliation.

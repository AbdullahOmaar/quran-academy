# OS-217..219 — Homework lifecycle implementation decisions

Status: implemented on the integrated OS-210..225 workstream branch.

These defaults were selected to complete the non-financial homework workflow under the owner's 2026-12-16 direction. They do not change pricing, demo accounts, billing, payments, or financial reporting.

## OS-217 — Assignment lifecycle

- `overdue` is a server-derived display state, not a persisted assignment status. It is calculated from the database clock, `due_at`, assignment status, and whether a submission exists.
- The academy's configured `academies.timezone` is authoritative for entering and displaying due dates. Nonexistent local times during a daylight-saving transition are rejected; ambiguous local times resolve to the earlier instant.
- A due date passing does not block submission. A late submission is accepted and marked `is_late`; it remains reviewable.
- Closed and cancelled assignments cannot receive new submissions.
- A student may resubmit only after `needs_revision`. A reviewed submission is final; no client-side reopen path is introduced.
- Submission RPCs are idempotent. Each accepted submission attempt is recorded with its version and actor.

## OS-218 — Teacher review and history

- Only the currently assigned, active teacher can review a submission. Administrators have read-only access and cannot submit a teacher review.
- Reviews are append-only and reference the submission version reviewed. The event stores a snapshot of that version's text/attachment reference, decision, feedback, actor, and timestamp.
- Feedback is required for both approval and revision requests so the student receives an actionable explanation.
- A `needs_revision` decision permits a new submission version; the earlier review and its snapshot remain unchanged.
- Students see their own review history. The currently assigned teacher and academy administrators can inspect the same operational history. Former teachers lose access when the assignment's teacher changes.

## OS-219 — Notifications

- Phase 1 delivery is in-app only through the existing academy notification bell. No email, push, WhatsApp, or parent/guardian channel is added.
- Assignment creation notifies the student; a submission notifies the currently assigned teacher; a review or revision request notifies the student.
- Notification payloads contain a safe event reference and generic bilingual copy. They never copy private teacher feedback or submission contents.
- Recipient identity is stored by account ID, and read state remains per account.
- RLS re-checks the current student/teacher assignment when a notification is read. A former teacher cannot keep reading a homework notification after reassignment.
- Event idempotency prevents duplicate notifications on retries. Notifications are retained; no automatic deletion/retention job is introduced.

## OS-225 session grouping alignment

The existing app model already represents a group session as one UI record with `students`, `studentIds`, and `syncSessionIds`; the server stores one scoped session row per student. Session detail now aggregates attendance and assessment records across those mapped server session IDs. No parallel participant table or duplicate session state machine is introduced.

## Explicitly unchanged

- Pricing, demo credentials/accounts, billing, payment records, and financial actions remain owner-only.
- Guardian/parent role remains cancelled.
- Filters remain paused.
- Existing Nusuk-derived design system, app bar, and automatic deployment configuration remain unchanged.

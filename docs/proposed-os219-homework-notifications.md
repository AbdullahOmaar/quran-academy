# Proposed OS-219 — WIRD-008 homework notification contract

Status: **proposal / documentation-only; not canonical PGOS mapping**.  
Source task: **WIRD-008 — P1 — إشعار التسليم** in `docs/product-review-2026-12-15.md`.  
Base: `main` at `e763105f868d3dc6325c2a8b70b835100ee45b7a`.

## Purpose

Define trustworthy, role-scoped notifications for the two homework transitions that matter to the learning loop:

1. When a student successfully submits an assigned homework item, notify the teacher currently assigned to review that student's work.
2. When that assigned teacher successfully records a review, notify the submitting student that feedback is available.

This contract does not claim that notification delivery, cross-device persistence, or live JWT/RLS behavior is already implemented.

## Event contract

| Source transition | Recipient | Minimum event meaning |
|---|---|---|
| `assigned -> submitted` | Assigned teacher for that homework/student relationship | A submission is ready for review |
| `submitted -> reviewed` | Student who owns the submission | Teacher feedback is available |
| `submitted -> needs_revision` | Student who owns the submission | Revision is requested; show feedback only if the student is authorized to read it |

- Emit only after the authoritative server-side homework transition succeeds. A client-side click, optimistic state, or failed write must never create a notification.
- Derive actor, submission, student, academy, and assigned teacher from trusted persisted relationships on the server. Ignore recipient IDs supplied by the client.
- Keep the event payload minimal: stable event ID, event type, homework/submission reference, recipient account reference, academy scope, creation time, and a safe display reference. Do not copy private feedback text into an untrusted notification payload.
- The notification deep link must re-check authorization when opened. Knowing or guessing an object ID must not grant access.
- A reassignment race must not notify a former teacher: resolve the current authorized reviewer at the transition boundary and record the assignment version/snapshot used.

## Persistence, idempotency, and delivery

- Persist a durable notification event (or transactional outbox entry) in the same transaction as the successful homework transition. If the existing schema cannot support atomicity, document the gap and do not claim exactly-once delivery.
- Give each source transition a stable idempotency key, such as the homework submission/review event identity plus transition version. Retries must not create duplicate user-visible events.
- Separate event creation from delivery attempts. Delivery failure must not roll back a valid homework submission or review.
- Track delivery state and retry metadata server-side; retry transient failures with bounded backoff and a terminal/dead-letter state visible to operations.
- Read/unread state is recipient-scoped and durable across devices. Marking one recipient's event read must not change another recipient's state.
- Define retention and cleanup with the owner before implementing destructive expiry or archival behavior.

## Authorization and privacy

- Student: can read only their own homework notifications and open only their own submission/review.
- Teacher: can read only notifications for homework they are currently authorized to review (or an explicitly preserved authorized event history, if the owner chooses that policy).
- Academy admin: can inspect only their own academy's operational notification state; admin access must not silently expose private student feedback beyond existing academic permissions.
- Reject cross-academy, unassigned-teacher, forged-recipient, direct-object, and guessed-ID access at the server/RLS boundary.
- Never use user-editable profile metadata as an authorization claim. Derive role and academy membership from trusted server-side membership data.
- No guardian/parent recipient or role is introduced.

## UX acceptance

- Reuse existing Wird notification surfaces and the current Nusuk interaction hierarchy; preserve Wird branding.
- App bar remains profile photo, notification bell, language control; hamburger stays separate.
- Show concise Arabic and English event labels, clear unread/read state, and an explicit empty state. Do not expose private feedback in push/browser previews unless the owner approves that disclosure.
- At 390px, event rows remain readable without horizontal overflow; long homework titles wrap safely.
- Any filters remain out of scope and paused.
- Forms, if needed for notification preferences, use a Bottom Sheet closed by default. Do not add a new long form or extra app-bar controls.
- Respect light/dark mode and the existing outline icon family.

## Acceptance tests required before implementation can be called complete

1. Successful student submission creates exactly one event for the assigned teacher.
2. Failed/rolled-back submission creates no event.
3. Successful teacher review creates exactly one event for the owning student.
4. `needs_revision` creates a student event without exposing feedback to unauthorized recipients.
5. Unassigned teacher, other student, and other academy cannot read or open the event or referenced submission.
6. Forged recipient IDs and guessed object IDs are denied server-side.
7. Retried transition and retried delivery do not create duplicate user-visible events.
8. Read state persists across two independent authenticated devices and remains recipient-scoped.
9. Reassignment during submission/review follows the documented assignment snapshot rule.
10. Arabic/English, light/dark, and 390px layouts are captured on the exact PR head.

Fixture/browser tests are useful for UI and deterministic logic, but they are not proof of authenticated live JWT/RLS behavior. Live proof requires owner-authorized test accounts and secrets after the demo, against the confirmed academy project.

## Owner decisions required before implementation

- Which delivery channels are in scope: in-app only, browser push, email, or another channel?
- Should a teacher reassignment preserve historical notifications for the former teacher, or revoke their access immediately?
- Should the student be notified separately for `reviewed` and `needs_revision`, or should these be one generic “review updated” event?
- What retention period and operational visibility are required?
- Are notification preferences allowed in this phase, and if so which defaults apply?

## Explicitly out of scope / safety boundary

This proposal changes documentation only. It does not add application code, SQL, migrations, RLS policies, Storage objects, Edge Functions, secrets, accounts, sessions, customer data, prices, demo fixtures, CI workflows, workflow triggers, branch allowlists, or deployments. No merge is authorized before the customer demo.

## PGOS mapping caveat

“OS-219” is a **proposed sequencing label only**, inferred from the documented WIRD-008 order after WIRD-007. The canonical owner-controlled PGOS record was not available in the connected project context, so no PGOS issue ID, owner, or status is asserted or updated. Confirm the mapping with the owner before treating this label as canonical.

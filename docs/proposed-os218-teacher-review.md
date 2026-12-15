# Proposed OS-218 sequencing slice — teacher homework review contract

Status: **Draft acceptance contract only. OS-218 is a proposed sequencing label, not a canonical PGOS mapping.**
Base: `main` at `e763105f868d3dc6325c2a8b70b835100ee45b7a`.
Product grounding: `docs/product-review-2026-12-15.md`, WIRD-007 (P1).
Related contract: PR #156 proposes the homework state vocabulary (WIRD-006); it remains Draft and unmerged. This document must not be treated as proof that #156 is canonical or merged.

## Why this is the next safe slice

The product review identifies teacher review workflow as a distinct P1 gap: structured feedback, a review timeline, and denial of review by teachers who are not assigned to the student. The current disposable RLS contract demonstrates an assigned teacher can update a submission to `reviewed` and set `feedback`, `reviewed_by`, and `reviewed_at`; it also tests denial for an unassigned teacher. That is useful baseline evidence, but it does not by itself define a safe, user-facing review lifecycle, durable history semantics, or the exact visibility of review notes.

This PR defines those acceptance rules only. It intentionally does not change app code, SQL, schema, RLS, hosted data, Storage, accounts, secrets, prices, or demo workflows.

## Scope and non-goals

In scope:
- Teacher review actions for a submission: approve/review or request revision.
- Server-derived assignment and teacher authorization.
- Structured feedback and durable chronological review history.
- Clear visibility rules for student, assigned teacher, and academy admin.
- Race-condition, duplicate-request, and auditability acceptance tests.
- Arabic/English responsive acceptance at 390px, using existing components.

Out of scope:
- Uploading or changing attachments (WIRD-005; separate private Storage/security gate).
- Homework notifications (WIRD-008).
- Changing homework status vocabulary or due-date semantics (WIRD-006 / PR #156 owner review).
- New analytics, filters, guardian/parent role, or Flutter.
- Admin moderation of public teacher reviews; this is specifically the assigned teacher's review of a student's homework submission.
- Any production implementation, database, migration, RLS, grants, account/session, credential, price, customer-data, or workflow changes.

## Proposed review record contract — owner review required

A completed review should have an immutable event record with at least:
- Submission ID and assignment ID.
- Academy ID.
- Actor user ID and the teacher membership/assignment context used for authorization.
- Decision: `reviewed` or `needs_revision`.
- Structured feedback text (nullable only when the owner explicitly approves an empty-feedback rule).
- Server-generated creation timestamp.
- Stable event/idempotency key.
- A reference to the submission version reviewed, so a later resubmission cannot rewrite the earlier review's meaning.

The existing submission fields `feedback`, `reviewed_by`, and `reviewed_at` are useful current-state projections observed in the disposable RLS contract. They are not, on their own, a complete review history. Before implementation, inspect the actual target schema and determine whether an append-only audit/event source already exists. Do not add a duplicate table or columns if an equivalent canonical source already exists.

Preferred model: retain the current submission row as the latest-state projection, while recording each review decision as an append-only event. A resubmission should create a new submission version/event; it must not erase previous feedback or decisions. This is a design recommendation, not authorization for a migration.

## Actor and authorization rules

- Only an authenticated teacher currently assigned to the student's active group/assignment in the same academy may review that submission.
- Resolve actor identity from the authenticated server context. Never trust client-supplied `teacher_id`, `student_id`, `academy_id`, reviewer name, or role.
- Re-check assignment scope on the server at the moment of each review write; hiding a button is not authorization.
- A teacher who is active in the academy but not assigned to the student must not read private submission content or write a review.
- A teacher whose assignment was removed must not review using stale client state.
- Students can read their own submission and the feedback/history intended for them; they cannot create, edit, delete, or forge teacher review events.
- Academy admins can inspect submissions/review history only within their academy. Admin visibility must not silently grant teacher impersonation or create a review attributed to another teacher.
- Cross-academy direct-object requests fail closed.
- No parent/guardian role or visibility path is added.

## Proposed transition and concurrency rules

| Current submission state | Teacher action | Result | Required guard |
|---|---|---|---|
| submitted | Approve/review | reviewed | Current assigned-teacher scope; submission version still current |
| submitted | Request revision | needs_revision | Same scope; feedback requirement follows owner-approved policy |
| reviewed | Review again | Reject by default | Explicit owner-approved reopen flow required |
| needs_revision | Review after student resubmits | reviewed or needs_revision | New submission version; preserve prior review events |
| Any state | Duplicate same request | Same result, no duplicate event | Idempotency key and stable result |
| Any state | Stale/concurrent review | Reject with conflict response | Compare-and-set/version guard; do not silently overwrite |

A review must target the exact submission version loaded by the teacher. If the student resubmits while a review is in progress, the server must reject the stale review or apply an explicitly approved deterministic rule. The UI should refresh and explain that the submission changed; it must not overwrite the new version.

The default policy is one final decision per submitted version. Reopening an already reviewed version is not allowed until the owner defines who can reopen it, why, and how the audit trail records that action.

## Feedback and history visibility

Proposed default:
- Student: sees their own submitted work and teacher feedback/review decision for that version.
- Assigned teacher: sees the submission and all review events needed to continue the assigned student's review.
- Academy admin: can audit review events within their academy.
- Other teachers and other students: no access, including direct IDs and guessed URLs.

Owner decisions required before implementation:
1. Is feedback mandatory for both decisions, or only for `needs_revision`?
2. Are feedback notes visible to the student immediately, or can a teacher save a private internal note separately?
3. Can an academy admin add a correction note, or only inspect the history?
4. What retention/deletion policy applies to submission content and review events?
5. Can a reviewed submission be reopened, and by which role with what reason?

Do not invent a private teacher-only note field or expose internal moderation notes to students without explicit owner approval.

## Acceptance tests required before implementation is considered ready

1. Assigned teacher can load and review a student's submitted homework.
2. Active but unassigned teacher cannot read the submission body or review it.
3. Teacher from another academy cannot read or review it, even with a valid-looking direct object ID.
4. Student can read their own feedback and history but cannot forge `reviewed_by`, `reviewed_at`, decision, or actor identity.
5. Admin can audit only submissions and review events within their academy.
6. Client-forged academy, teacher, student, assignment, and submission IDs do not widen access.
7. Server timestamp and authenticated actor are authoritative; client clock and client actor fields are ignored.
8. A review references the exact submission version; stale review attempts fail closed after resubmission.
9. Duplicate requests with the same idempotency key create exactly one review event and return a stable result.
10. Concurrent review attempts cannot silently overwrite one another.
11. Prior feedback and review events remain readable after a later resubmission.
12. Reviewed versions cannot be silently re-reviewed or rewritten; any reopen flow requires an owner-approved explicit event.
13. Arabic RTL and English LTR review states are clear at 390px, without horizontal overflow.
14. Reuse existing Wird components; Nusuk remains the interaction reference. Review form is a closed-by-default Bottom Sheet; if the feedback workflow becomes crowded or multi-step, use a dedicated page.
15. App bar remains profile photo, notifications, language only; hamburger remains separate.
16. No guardian/parent role, filters, or Flutter routes are introduced.

## Evidence layers

### Repository / disposable CI
- Build and type checks.
- Contract/source tests for allowed and denied review paths.
- Deterministic fixtures for assigned, unassigned, stale, duplicate, and concurrent-review cases.
- 390px Arabic/English screenshots for student and teacher review states.
- Evidence must be labelled repository/fixture-level, not live customer proof.

### Authenticated live proof — owner-controlled
- Use only owner-approved existing student, assigned-teacher, and academy-admin identities.
- Verify real JWT actor, current teacher assignment, academy boundary, read denial, review write, and student-visible feedback.
- If owner credentials or canonical project access are unavailable, record the exact blocker; do not simulate a live JWT/RLS pass with localStorage fixtures.

### Database/security gate — separate approval after demo
- Inspect the exact canonical project, schema, current RLS policies, grants, existing audit/event model, and storage references before implementation.
- Confirm no equivalent review-history table/event already exists.
- No migration, RLS, grant, seed, storage, or hosted DB change is included in this PR.

## Demo safety and product constraints

- Keep #147 open and unmerged until the customer demo is finished; preserve its green exact-head baseline.
- Keep #145 frozen Draft. Do not resolve #148 conflicts or change #149/#150 workflow triggers.
- No merge, deploy, manual release, workflow-trigger/branch-allowlist change, or disabling automatic deployment.
- No production account, session, meeting URL, price, or customer-data changes.
- Prices and demo accounts remain owner decisions and are not blockers for this documentation task.
- Nusuk is the UI/UX reference; reuse existing components, do not start from scratch.
- App bar: profile photo, notifications, language only; hamburger remains separate.
- Bottom Sheets closed by default; crowded/multi-step workflows become dedicated pages.
- No parent/guardian role; filters paused; Flutter paused.

## Mapping and completion boundary

OS-218 is a **proposed sequencing label only**. The canonical OS-209..OS-225 mapping is in the owner-controlled PGOS project, which is not available in the current connected project context. No PGOS status is changed here. Confirm the canonical mapping and owner decisions before implementation.

This document does not close WIRD-007, any OS tracker item, the authenticated live gate, or the database/security gate.

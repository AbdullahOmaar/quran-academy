# Proposed OS-217 sequencing slice — homework lifecycle contract

Status: **Draft acceptance contract only. This is not a canonical OS-217 tracker mapping or implementation-completion claim.**
Base: `main` at `e763105f868d3dc6325c2a8b70b835100ee45b7a`.
Product grounding: `docs/product-review-2026-12-15.md`, WIRD-006 (P1), with dependencies/adjacent work WIRD-005 and WIRD-007..008.

## Why this is the next safe slice

The product review explicitly identifies inconsistent homework states as a P1 gap: assigned, submitted, reviewed, needs_revision, and overdue must be represented as explicit states rather than inferred from UI copy. A documentation-only contract can clarify acceptance and owner decisions without changing the demo baseline, app behavior, hosted data, auth, storage, or schema.

The OS-217 label is a **proposed sequencing label only**. The canonical OS-209..OS-225 mapping is in the owner-controlled PGOS project, which is not currently accessible through the connected project context. Do not update PGOS or claim this is the canonical OS-217 item until the owner record is confirmed.

## Scope and non-goals

In scope:
- A single explicit homework lifecycle model shared by student, teacher, and academy-admin views.
- Server-owned status and timestamps; UI labels must render the stored/derived state, not guess from translated text.
- Positive/negative transition and role-scope acceptance cases.
- Explicit separation of fixture tests from authenticated live JWT/RLS evidence.

Not in scope:
- File/audio/image uploads or Storage policy changes (separate WIRD-005 gate).
- Teacher review UI implementation (separate WIRD-007 gate).
- Notification delivery (separate WIRD-008 gate).
- New filters, guardian/parent role, Flutter, financial behavior, or new analytics.
- Any app code, SQL, migrations, RLS, hosted DB access, seeds, account/session changes, secrets, prices, or workflow edits.

## Proposed state semantics — owner review required

| State | Meaning | Source of truth |
|---|---|---|
| `assigned` | Assignment is available to the assigned student and has not been submitted. | Persisted assignment status |
| `submitted` | A submission exists and is awaiting teacher review, including a late submission. | Persisted submission event/status |
| `reviewed` | Teacher has completed and saved a review. | Persisted review event/status |
| `needs_revision` | Teacher has returned the submission with a revision request. | Persisted review decision |
| `overdue` | Due time has passed while no submission has been accepted as submitted. | Server-derived from due timestamp, academy timezone, and persisted submission state |

The table is a proposal for owner review, not a migration or permission to alter existing records. In particular, decide whether `overdue` is persisted or derived before implementation; the preferred design is a derived display state over stable persisted assignment/submission events, to avoid contradictory status rows.

## Proposed transition matrix — owner review required

| Current state | Event | Next state | Guard |
|---|---|---|---|
| assigned | Student submits | submitted | Authenticated student owns assignment; server validates assignment is open |
| assigned | Due time passes | overdue (derived) | No qualifying submission exists |
| overdue | Student submits late | submitted + late indicator | Same ownership/open-assignment checks; preserve original due time |
| submitted | Assigned teacher approves review | reviewed | Teacher is currently assigned to the student in the same academy |
| submitted | Assigned teacher requests changes | needs_revision | Same teacher-assignment guard; review note policy approved |
| needs_revision | Student resubmits | submitted | Student owns assignment; preserve prior submission/review history |
| reviewed | Reopen/revision request | Owner decision | Do not infer or silently permit reopening |

No client-supplied role, teacher ID, student ID, status label, or device clock may authorize a transition. Server authorization must derive the actor, academy membership, assignment ownership, and teacher/student assignment from trusted records. Replayed requests must not duplicate submissions or reviews.

## Role and privacy acceptance

- Student: list/open only own assignments and submissions; direct-object access to another student's IDs is denied.
- Teacher: list/open/review only assignments for currently assigned students in the same academy; forged student IDs and unassigned direct-object requests are denied server-side.
- Academy admin: academy-wide visibility only within their own academy.
- Cross-academy reads/writes are denied for every role.
- No parent/guardian role or guardian access path is introduced.
- Empty states are explicit and localized; no fabricated assignment or submission is rendered as real data.

## Acceptance tests required before implementation is considered ready

1. Each of the five states renders correctly in Arabic RTL and English LTR at 390px.
2. Status is based on structured state/timestamps, never string matching against translated UI copy.
3. Due-time boundary is deterministic under the academy timezone and server clock; device clock changes do not alter authorization or persisted state.
4. A late submission moves the item out of the derived overdue display while preserving lateness and the original due timestamp.
5. A revision resubmission retains prior submission and review history; it does not overwrite the audit trail.
6. Duplicate submit/review requests with the same idempotency key do not create duplicate events.
7. Student A cannot list/open Student B's assignment or submission, including direct identifiers.
8. Teacher A cannot review an unassigned student's submission, including a forged request bypassing the UI.
9. Academy admin can see records only in their own academy; cross-academy negative tests fail closed.
10. A missing due timestamp follows an explicit owner-approved rule; it must not silently become overdue.
11. No parent/guardian entry points, no filters, no Flutter routes.
12. Existing Wird components are reused; Nusuk remains the interaction reference; forms are closed-by-default Bottom Sheets and crowded/multi-step review becomes a dedicated page.

## Evidence layers

### Repository/fixture CI
- Build and type checks.
- State-transition contract tests against deterministic fixtures.
- Role-scoped positive/negative tests, including direct-object and forged-request cases.
- 390px AR/EN responsive screenshots and explicit state labels.
- Evidence must be labelled **fixture/source-level**.

### Authenticated live proof — owner-controlled
- Use only owner-approved existing student, assigned teacher, and academy-admin identities.
- Verify JWT identity, academy membership, assignment scope, status transitions, and cross-account denials against the correct canonical project.
- If owner credentials/project access are unavailable, record the exact blocker; never substitute localStorage impersonation, synthetic JWT claims, or fixture screenshots.

### Database/security gate — separate approval after demo
- Inspect current schema, migrations, policies, and existing event/audit model before proposing implementation.
- Do not create duplicate lifecycle columns or overwrite existing records.
- No migration, RLS, grant, seed, storage, or hosted DB change is included here.

## Demo safety and product constraints

- Keep #147 open and unmerged until the customer demo is finished; preserve its green exact-head baseline.
- Keep #145 frozen Draft. Do not resolve #148 conflicts or change #149/#150 workflows.
- No merge, deploy, manual release, workflow-trigger/branch-allowlist change, or disabling automatic deployment.
- No production account, session, auth, meeting URL, price, or customer-data changes.
- Use existing components, not a new design system; Nusuk is the UI/UX reference.
- App bar: profile photo, notifications, language only; hamburger remains separate.
- Bottom Sheets closed by default; crowded or multi-step forms become dedicated pages.
- No parent/guardian role; filters paused; Flutter paused.

## Owner decisions still required

1. Is overdue a derived display state or a persisted lifecycle state? Preferred: derived from due time plus persisted submission state.
2. What is the academy timezone source, and what happens when it is absent?
3. Can a reviewed assignment be reopened, and by which role/event?
4. Does a late submission remain reviewable, and how should lateness be shown?
5. What review-note visibility and retention rules apply?

This document does not close WIRD-006, any OS tracker item, or any security gate. Confirm the canonical PGOS mapping and owner decisions before implementation or status updates.

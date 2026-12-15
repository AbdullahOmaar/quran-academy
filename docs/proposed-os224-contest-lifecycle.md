# Proposed OS-224 — WIRD-012 memorization contest lifecycle contract

**Status:** documentation-only proposal; not canonical PGOS mapping and not implementation completion.  
**Source task:** WIRD-012 — P1 — دورة المسابقة, from `docs/product-review-2026-12-15.md`.  
**Sequence label:** proposed OS-224 only. The canonical OS-209..OS-225 PGOS mapping remains owner-controlled and unconfirmed; do not create or update a tracker record.  
**Research baseline:** `apps/web/src/LearningModulesPage.tsx`, `apps/web/src/lib/sync.tsx`, `docs/os216-role-scope-preflight.md`, and the 2026-12-15 product review.  
**Demo boundary:** design/acceptance only. No runtime, database, account, secret, price, workflow, or deployment changes before the customer demo.

## 1. Existing implementation — observed, not inferred

- The web learning page loads contests through `loadLearningContests()` and entries through `loadLearningContestEntries()`.
- The typed contest record currently carries `id`, `title`, `description`, `startsAt`, `endsAt`, `status`, and `scoringRule`.
- `saveLearningContest()` accepts `draft | published`; `setLearningContestStatus()` accepts `published | completed | cancelled`.
- The current admin creation handler validates that the end is after the start, but submits new contests as `published` immediately. Its visible action is “Create & publish”.
- The UI has a publish action for an existing `draft`, but the current create flow does not create a draft.
- The status service supports `completed` and `cancelled`, but the inspected page does not expose explicit close/cancel actions.
- Students can join a published contest; duplicate join is guarded in the demo UI and the cloud operation uses an academy/contest/student upsert key.
- Teacher/admin review UI uses the existing role-scoped visible-entry list. Review currently asks for a score and optional note through browser prompts; the UI constrains the score to 0–100 before calling the typed operation.
- These observations do not establish the full database constraint set, transition enforcement, or live RLS behavior. Verify the canonical schema and policies before any implementation.

## 2. Intended outcome

Give academy administrators a predictable, auditable contest lifecycle: prepare a draft, review its details, publish it deliberately, accept eligible student entries during the defined window, close it, complete review, or cancel it with a clear reason. Students must always see whether participation is available and what happens next.

This contract does not introduce a new competition product or a new scoring model. It formalizes the existing memorization-contest surface and preserves teacher-review scoring unless the owner explicitly approves another rule.

## 3. Proposed lifecycle and transition rules

| Current state | Allowed next state | Actor | Required guard |
|---|---|---|---|
| Draft | Published | Academy admin | Required title, valid start/end, scoring rule, and participation instructions reviewed |
| Draft | Cancelled | Academy admin | Cancellation is explicit; draft is not visible as an open student opportunity |
| Published | Completed | Academy admin | Contest window has ended or admin explicitly closes it; stop accepting new entries |
| Published | Cancelled | Academy admin | Explicit confirmation and reason; preserve existing entries and audit history |
| Completed | No transition by default | — | Terminal for normal workflow; any correction requires a separately approved admin procedure |
| Cancelled | No transition by default | — | Terminal; never silently republish or delete prior entries |

The transition table is a proposal, not a claim about current backend enforcement. The owner must confirm whether a contest may be cancelled after entries exist, whether early close is allowed, and whether any post-completion correction is needed. Do not add reopen, delete, or hard-reset behavior without that decision.

## 4. Time-window and participation semantics

- Store and compare timestamps as timezone-aware instants; display them in the academy's configured timezone. If that setting is unavailable, expose the missing configuration rather than silently assuming the browser timezone.
- Require `endsAt > startsAt`; reject malformed timestamps and invalid ranges at the trusted write boundary, not only in the browser.
- Define participation eligibility as published and within the approved contest window. The owner must decide whether joining closes exactly at `endsAt` and whether a grace period exists; do not invent one.
- A completed or cancelled contest rejects new entries even if a stale client still shows a join action.
- Keep duplicate joining idempotent by the canonical academy/contest/student identity; retries must not create duplicate entries.
- Do not automatically change persisted status merely because the browser clock passes the end time unless a trusted server-side transition mechanism is designed and approved.

## 5. Roles, review, and scoring

- Student: discover published contests in their own academy, join only eligible contests, and view only their own participation and review outcome.
- Teacher: view/review entries only for currently assigned students, within the same academy; no contest lifecycle administration unless separately authorized.
- Academy admin: manage lifecycle and view entries/results within their academy only.
- Cross-academy reads/writes are denied for every role.
- Keep the current teacher-review scoring model and 0–100 range only after verifying the canonical database constraint. Reject non-numeric, out-of-range, or malformed values server-side.
- Preserve reviewer identity and review timestamp if the canonical schema supports them; do not invent audit columns or assume they exist.
- Once a contest is completed, prevent ordinary score mutation. Any post-close correction must be explicit, permission-checked, and auditable.
- No parent/guardian role or access path is introduced.

## 6. UX acceptance — Nusuk reference and existing Wird components

- Reuse the existing contest card, status treatment, typography, spacing, and color tokens. Do not create a parallel design system or replace the learning page.
- Make the current state and next available action obvious in Arabic RTL and English LTR.
- Use a closed-by-default Bottom Sheet for a short create/edit/review action. If the contest setup becomes multi-step or crowded, use a dedicated page rather than a tall modal.
- Keep destructive or irreversible actions (cancel, close, complete) behind a confirmation step that states the effect on student participation and existing entries.
- Show start/end times and status consistently; distinguish draft, published, completed, and cancelled with localized labels, not raw enum values.
- At 390px, ensure status and action controls wrap without horizontal overflow in RTL/LTR and light/dark themes.
- Preserve the app bar contract: profile photo, notifications, language; hamburger remains separate.
- No filters, new wizard, unrelated analytics, or guardian surfaces.

## 7. Deterministic acceptance scenarios

1. Admin can save a valid draft without exposing it as a published student opportunity.
2. Admin can publish a valid draft; the contest becomes visible to eligible students only after the server confirms the transition.
3. Invalid or reversed start/end timestamps are rejected by the trusted write boundary.
4. A student can join an eligible published contest once; duplicate retries do not create duplicate entries.
5. A student cannot join a draft, completed, cancelled, not-yet-open, or expired contest, including by a direct request.
6. At the approved closing boundary, new joins are rejected server-side even from stale clients.
7. Admin can close/complete or cancel only within the approved transition rules; cancellation preserves entries and review history.
8. Teacher can review an assigned student's entry but cannot list, open, or review an unassigned student's entry by direct identifier.
9. Student sees only their own entry and score; cross-academy access is denied.
10. Scores below 0, above 100, non-numeric values, and malformed payloads are rejected server-side.
11. A completed/cancelled contest cannot be silently republished or have results overwritten through ordinary UI actions.
12. Arabic RTL and English LTR at 390px, plus desktop and light/dark themes, show no clipped status/action controls.
13. Demo fixtures and browser tests are labeled separately from authenticated live JWT/RLS proof.

## 8. Dependencies and implementation gates

Before implementation:
1. Confirm the canonical PGOS task mapping and owner acceptance; this OS-224 label is provisional.
2. Review the actual `memorization_contests` and `memorization_contest_entries` schema, constraints, triggers, grants, and RLS policies. Do not infer them from TypeScript signatures.
3. Review the current PR #155 role-scope contract and ensure its student/teacher/admin boundaries are preserved.
4. Confirm the lifecycle transition policy, exact participation time boundary, cancellation behavior after entries, and post-completion correction policy with the owner.
5. Implement on a separate feature branch/PR, reuse existing components, and keep forms in closed Bottom Sheets unless a dedicated page is warranted.
6. Require exact-head CI and responsive evidence; obtain owner-approved authenticated JWT/RLS proof separately. Fixture tests alone are insufficient.

## 9. Explicit non-goals and safety

- This PR does not implement or enable lifecycle actions.
- No SQL, migrations, RLS, grants, schema, hosted database, Storage, Edge Functions, or customer data changes.
- No changes to accounts, sessions, demo credentials, secrets, prices, billing, or owner-only settings.
- No workflow/workflow-trigger/branch-allowlist/deployment changes; automatic deployment remains untouched.
- No changes to the demo scenario or #147; no merge or deployment before today's customer demo.
- #145 remains frozen Draft; #147 remains preserved and unmerged.
- No parent/guardian role, no filters, no Flutter, and no new scoring method.
- This contract is not live JWT/RLS evidence and does not mark WIRD-012 or OS-224 complete.

## 10. Completion definition for this design task

The PR is an inspectable proposal only. It may be considered ready for owner review when exact-head CI is green and the owner confirms the canonical task mapping and unresolved lifecycle decisions. Runtime implementation remains separately gated by schema/RLS review, owner approval, and the customer-demo safety window.

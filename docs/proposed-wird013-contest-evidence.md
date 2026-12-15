# Proposed WIRD-013 — contest participation evidence contract

**Status:** documentation-only proposal; no runtime implementation.  
**Source task:** WIRD-013 — P1 — بيانات المشاركة, from `docs/product-review-2026-12-15.md`.  
**OS mapping:** deliberately not assigned. The owner-controlled OS-209..OS-225 mapping is not confirmed; do not infer an OS number from adjacent PRs or update the PGOS tracker.  
**Research baseline:** `apps/web/src/LearningModulesPage.tsx`, `apps/web/src/lib/sync.tsx`, `supabase/schema.sql`, `supabase/migrations/20261214050000_loop1304_learning_modules.sql`, and the WIRD-012 proposal (#162).  
**Demo boundary:** design and acceptance only. No application, database, RLS, secret, account, workflow, deployment, or customer-data changes before today's demo.

## 1. Existing source facts

The following are source observations, not claims of live database state:

- `memorization_contests.scoring_rule` currently permits `teacher_review` and `completed_records`.
- `memorization_contest_entries` already has a nullable `submitted_record_id` foreign key to `learning_records(academy_id,id)`, plus a unique key on `(academy_id, contest_id, student_id)`.
- The entry's record reference is nullable today. The current `joinLearningContest(contestId, studentId)` upsert does not send `submitted_record_id`.
- The current UI join action calls `joinLearningContest(contest, user.id)`; it does not require selecting or linking a recitation record.
- `learning_records` stores academy, student, optional teacher, record type (`memorization`, `revision`, `recitation`), riwayah, surah/ayah range, recorder, approval status, approver and approval timestamp.
- `recitation_assessments` is linked to a learning record and carries memorization, tajweed, fluency and focus scores (each 1–5), plus notes/homework.
- The contest-entry RLS contract currently allows a student to insert their own entry for a published contest; scoped reads are available to the student, assigned teacher and academy admin. Staff update is permitted to the admin or assigned teacher.
- The migration's score constraint is only non-negative; it does not itself cap contest scores at 100. The UI currently checks 0–100 before review, which is not proof of a server-side upper bound.
- A foreign key proves that a referenced record exists in the same academy, but by itself does not prove that it belongs to the entry's student, is approved, falls inside the contest window, or is an allowed record type.

## 2. Intended outcome

When a contest uses `completed_records`, a participation entry must point to real, approved learning evidence belonging to that same student and academy. The contest must not award participation credit from a draft, rejected, pending, unrelated, cross-student, cross-academy, or out-of-scope record.

When the contest uses `teacher_review`, preserve the existing teacher-review path; do not force a learning-record link or silently change its scoring semantics.

This proposal connects the existing contest and learning-record concepts. It does not invent a new Quran record type, scoring model, or parallel evidence store.

## 3. Proposed evidence eligibility contract

For `completed_records` only, an eligible record should satisfy all of the following at the trusted write boundary:

1. Same `academy_id` as the contest and entry.
2. Same `student_id` as the authenticated participant; never trust a client-supplied student identity.
3. `approval_status = 'approved'`, with the existing approval metadata valid.
4. Record type is explicitly allowed by the contest's approved scope. The current contest schema has no record-type scope field, so the owner must decide whether this means memorization only or includes revision/recitation before implementation.
5. Its canonical record timestamp falls within the contest's approved evidence window. The current learning-record schema has `created_at` and `approved_at`; the owner must choose which timestamp controls eligibility. Do not silently use the browser clock or approval time as a substitute.
6. The record has not already been used for another entry in the same contest, unless the owner explicitly approves shared evidence. The current unique entry key prevents duplicate participation but does not prevent the same record ID from being referenced by multiple entries.

For `teacher_review`, retain the existing entry/review flow and current teacher assignment boundary. Do not require `submitted_record_id` unless the owner explicitly changes the contest's scoring rule.

## 4. Participation and evidence interaction

- Student opens a published contest and sees its scoring mode and evidence requirements before joining.
- In `completed_records` mode, show only the student's own eligible approved records. Each choice should summarize record type, surah/ayah range, riwayah, approved date and linked assessment availability.
- Selecting evidence and joining is one deliberate submission. The server must re-check eligibility atomically; a stale client list is not authorization.
- A successful join is idempotent on the existing academy/contest/student key. Retrying the same submission must not create another entry or change the evidence link unexpectedly.
- Once reviewed or once the contest is closed, evidence replacement must not happen through an ordinary join retry. Any correction needs an explicit, permission-checked and auditable path.
- If no eligible record exists, show a clear empty state and next action; do not create a fake record or permit an empty evidence entry for `completed_records`.
- If a linked learning record is later rejected or otherwise becomes ineligible, do not silently erase the contest entry or recalculate a score. Flag the inconsistency for authorized review under an owner-approved correction policy.

## 5. Scoring and result semantics — no invented formula

- The existing `completed_records` enum does not define a score formula. Do not infer that one record equals 100 points, average the assessment dimensions, count records, or award points from client-side calculations.
- Before implementation, the owner must choose whether the mode means eligibility-only evidence, a count of approved records, or a separately defined scoring formula.
- If scoring uses `recitation_assessments`, specify whether all four dimensions are required, how missing dimensions behave, whether scores are snapshotted at submission/review, and what happens if an assessment is corrected later.
- Define the contest score range and rounding rule at the trusted write boundary. Current UI 0–100 validation is not a substitute for a database/server constraint.
- Preserve evidence provenance: contest entry ID, linked learning-record ID, student, academy, record type/range, approval state at review time, reviewer and review timestamp where the canonical model supports them. Do not add audit columns before schema review and owner approval.

## 6. Authorization and integrity acceptance

1. Student can list/select only their own eligible approved records in the same academy.
2. Student cannot submit another student's record ID, even if the ID is guessed or copied.
3. Student cannot submit a pending, rejected, unapproved, or out-of-window record.
4. Student cannot join a draft, completed, cancelled, not-yet-open, or expired contest.
5. Assigned teacher can inspect evidence only for assigned students and can review only within the existing staff policy.
6. Unassigned teacher is denied by direct record/entry ID as well as by list query.
7. Academy admin can inspect contest evidence only inside their academy.
8. Cross-academy record IDs are rejected even if a UUID is valid.
9. A record cannot be reused across contest entries unless the owner-approved policy explicitly allows it.
10. Duplicate retries preserve one entry and one evidence link; concurrent submissions cannot bypass uniqueness or eligibility.
11. Switching from `teacher_review` to `completed_records` after entries exist requires an explicit migration/correction policy; never reinterpret old entries silently.
12. A linked record becoming ineligible is surfaced for authorized resolution; no silent deletion or score rewrite.
13. Score boundaries and assessment requirements are enforced server-side, not only in the browser.

## 7. UX acceptance — Nusuk reference

- Reuse existing Wird contest cards, status chips, typography, spacing and theme tokens; do not build a second contest experience.
- Follow Nusuk's compact hierarchy and clear selected states in Arabic RTL and English LTR.
- Evidence selection is a short, named Bottom Sheet, closed by default. If the evidence list plus details/review becomes crowded or multi-step, move the flow to a dedicated page.
- The app bar remains profile photo, notifications and language only; hamburger stays separate.
- No parent/guardian role, no filters, no Flutter, no unrelated wizard or analytics.
- At 390px in Arabic/English and light/dark, record summaries wrap without horizontal overflow; selected evidence and its approval state remain visible.
- Provide explicit loading, empty, ineligible, stale-evidence, permission-denied, save-success and save-error states.
- Never show a teacher's private notes or another student's assessment in the student's evidence picker.

## 8. Owner decisions required before implementation

1. For `completed_records`, which record types qualify: memorization only, or revision/recitation too?
2. Which timestamp defines the contest evidence window: `learning_records.created_at` or `approved_at`?
3. Is one approved learning record sufficient per contest entry, or must a participant submit multiple records? Current entry schema stores one `submitted_record_id`; multiple evidence requires a separately reviewed schema design.
4. Is a linked recitation assessment required, optional, or irrelevant to contest eligibility?
5. What exact scoring formula, score range, rounding and missing-assessment behavior does the owner want? Do not default to an invented formula.
6. Can the same learning record be reused in another contest or by another entry?
7. What is the correction policy if a record is rejected/corrected after contest submission or review?
8. Should the evidence window use the contest participation window exactly, or a separately configured preparation period?

## 9. Delivery sequence after the demo

1. Confirm canonical OS mapping and owner decisions; keep this proposal WIRD-013 only until mapping is supplied.
2. Review actual deployed schema, grants, triggers, RLS, typed-operation allowlist and live authenticated behavior; reconcile them with repository migrations.
3. Define a server-authoritative operation that validates contest, authenticated student, eligible learning record, academy scope, record approval and evidence-window rules atomically.
4. Decide whether the existing single `submitted_record_id` is sufficient. If not, design a normalized evidence relation separately; do not add schema speculatively.
5. Add SQL contract tests for valid/invalid ownership, approval, time window, duplicate and cross-academy cases, then role-scoped authenticated tests.
6. Extend the existing contest UI and service only after schema/RLS gates pass; reuse components and keep the evidence Bottom Sheet closed by default.
7. Capture 390px Arabic/English, light/dark role journeys and exact-head CI; distinguish fixture tests from authenticated live JWT/RLS proof.

## 10. Non-goals and safety

- Documentation only. No app code, SQL, migration, RLS, grants, hosted database, storage, account/session, secrets, price, workflow, workflow-trigger, branch-allowlist or deployment changes.
- Automatic deployment remains untouched; no manual deployment or merge before today's customer demo.
- Preserve #147 open/unmerged and #145 frozen Draft.
- Do not change demo accounts, prices, owner-only settings or customer data.
- No guardian role, no filters, no Flutter and no new scoring formula.
- WIRD-013 is a source-roadmap identifier only here; no OS-209..OS-225 number or PGOS tracker status is inferred.

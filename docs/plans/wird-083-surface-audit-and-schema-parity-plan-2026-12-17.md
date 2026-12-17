# WIRD-083 — surface audit and clean-schema parity plan

Date: 2026-12-17
Base: `main` at `b0fa7058e19e942d3e57d6892e40502bcd7e10f7`
Branch: `fix/wird-083-schema-parity`
Status: implementation plan, written before application/schema edits.

## Confirmed defect

The ordered migration `20261216180000_wird_053_057_chat_reminders_privacy_reviews.sql` contains the WIRD-053..057 guarantees for session reminders, profile-content privacy/moderation, and teacher reviews. The canonical clean schema `supabase/schema.sql` does not contain these definitions:
- server-side `enqueue_session_reminder` and its participant/time-window/idempotency rules;
- owner-only unpublished profile-post/video insert policies and publication guard triggers;
- the strict `students submit completed session teacher reviews` policy, scoped read policy, and duplicate-review trigger.

Instead, `schema.sql` retains the older `students submit teacher reviews` insert policy, which checks only that the row's student belongs to the authenticated user and academy. It does not bind the review to that student's exact completed session and assigned teacher. The migration chain replaces this policy with the stricter rule.

The database workflow runs the WIRD-053..057 SQL contract after the ordered migration chain, but does not run it in the clean-`schema.sql` phase. Thus the two supported schema-construction paths are not held to the same WIRD-053..057 contract.

This is a source/migration parity defect. It is not evidence that the currently hosted production database is misconfigured; no hosted database has been queried or changed.

## Scope

### WIRD-083 — clean-schema parity for WIRD-053..057
1. Bring the canonical `supabase/schema.sql` forward to include the existing WIRD-053..057 definitions, preserving the migration's semantics and object names.
2. Ensure the legacy permissive teacher-review insert policy is dropped and replaced by the strict completed-session/assigned-teacher/student-self/hidden-on-submit rule in the clean schema.
3. Add the existing `supabase/tests/wird_053_057_communication_contract.sql` to the clean-schema workflow phase as well as keeping it in the ordered-migration phase.
4. Extend source contract coverage only where needed to assert clean-schema parity; do not duplicate or redesign existing UI or policies.

## Audited surfaces and current disposition

- Admin scheduling / group creation: source has academy-local date minimum, stable teacher/student IDs, future recurrence generation, all-or-nothing conflict rejection, and provider URL validation. Existing smoke and scenario checks cover the key contract. No new runtime defect confirmed in this source pass.
- Teacher per-student assessment: source links evaluations to a selected completed session and requires the student to be present/late; the scenario verifies the assigned roster and completion/attendance flow. The separate public teacher-rating path is covered by WIRD-057 and is included in the schema-parity defect above.
- Student/teacher profile and social/playlist: existing profile route, account-scoped social state, YouTube URL normalization, unpublished cloud submission, admin moderation, and 390px profile-social script exist. No new independent runtime defect confirmed from source review.
- Notifications: zero-unread badge is conditional; empty and sync-error copy are localized; authenticated reminder path uses server idempotency in the migration. The missing clean-schema definitions are included in WIRD-083.
- Calendar day/week/month/list: all four layouts and academy-local date selection exist; month-end clamping and mobile overflow safeguards have source contracts. Existing scenario captures role calendar pages, but no additional behavioral defect was confirmed.
- Meeting link: client uses server verification and provider/role/time state; it does not link directly to the raw session URL. Dedicated SQL and lesson-detail contracts exist. No new runtime defect confirmed.

## Files expected to change

- `supabase/schema.sql`
- `.github/workflows/database-schema.yml`
- `apps/web/scripts/wird-053-057-communication-contract.test.mjs` only if a source-parity assertion is useful
- `docs/plans/wird-083-surface-audit-and-schema-parity-plan-2026-12-17.md`
- `docs/evidence/wird-083-schema-parity-evidence-2026-12-17.md`

No application UI rewrite, price/package change, hosted database operation, secret edit, deployment-setting change, or PR #200 change is in scope.

## Validation and acceptance

1. Run the clean PostgreSQL schema phase and execute `supabase/tests/wird_053_057_communication_contract.sql` against it.
2. Run the ordered migration chain and the same WIRD-053..057 contract against that database.
3. Keep the existing schema table-count and RLS checks intact; update expected values only if an actual table change is required (none is planned).
4. Run the full web build and `npm run check`.
5. Require all applicable CI checks green on the exact PR head SHA; skipped or missing jobs do not count as passed.
6. After merge, verify the existing automatic Cloudflare Pages deployment and the deployed asset/version. Run the 390px live checks available without owner credentials; report authenticated G3 checks as blocked rather than passed.

## Constraints

- Canonical repository only: `AbdullahOmaar/quran-academy`.
- Do not touch PR #200.
- Do not close G1, #36, or #52.
- No Supabase hosted API, SQL, migration deployment, data writes, secret changes, or account changes. The only database execution is disposable PostgreSQL in GitHub Actions.
- Do not use public web, Browser Use, or TinyFish.
- Preserve automatic push deployment; do not disable it.
- Keep one branch and one PR through merge/closure.

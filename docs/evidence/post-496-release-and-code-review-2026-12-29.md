# Post-#496 release and code review — no confirmed owner-independent runtime defect

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact main/base SHA: `0a349f3bc462998367ea5c3d684197c1bd3a6165`
Plan: [2026-12-29-post496-code-review-and-release-audit-plan.md](../plans/2026-12-29-post496-code-review-and-release-audit-plan.md)

## Verdict

The post-#496 source review did **not** establish a reproducible product/runtime defect that can honestly be patched in this batch. The reviewed high-risk paths already contain the expected guards and focused regression coverage. One narrow test-integration seam was observed, but it is coverage debt rather than evidence of a broken shipped path; it is not promoted as a product bug or used to justify an unverified harness change.

This batch therefore records the code review and release evidence debt instead of inventing a product change. No evidence-map item is promoted: **20 PROVEN / 7 PARTIAL / 2 BLOCKED** remains unchanged. Nusuk remains `not_signed_off`.

## 1. Exact-main and post-#496 release inspection

- GitHub `refs/heads/main` resolves to `0a349f3bc462998367ea5c3d684197c1bd3a6165`, matching the reported #496 squash commit.
- The commit's parent is `f5099954af1ba600faa1bfdd2e8654ae9c5681ac`; the commit message identifies the #496 evidence audit.
- The only open PR returned by the repository PR search is deferred **#200**. It was not modified.
- Cloudflare deploy-request run `52580211546` completed SUCCESS. Its only substantive step is “Request Cloudflare Pages build (live bundle verified separately)”; this is deploy-request evidence, not proof that the live bundle or `version.json` was read back.
- Main TypeScript build run `52580211588` had completed `npm run build`, `npm run check`, and the early static/browser checks successfully when inspected, but its full journey and later visual steps were still in progress. A later queued TypeScript build run `52580952021` was also visible. Do not label the main build workflow terminal until all required steps finish.
- Direct origin access from this execution environment could not resolve DNS; the web retrieval of `https://wirdacademy.pages.dev/version.json` was also unavailable. Therefore no independent `شفت حي` claim is made here. The PR's generic read-only `live-production-qa` lane must provide the exact deployed-SHA and bundle readback before this batch can request a Boss verdict.

## 2. Source and regression review

### Session timing and academy timezone

**قريت**
- `apps/web/src/lib/session-utils.ts`
- `apps/web/src/lib/timezone.ts`
- `apps/web/scripts/wird-088-092-contract.test.mjs`
- `apps/web/scripts/wird-17-calendar-next-session-recovery.test.mjs`
- `apps/web/scripts/wird-085-learning-report-timezone-contract.test.mjs`
- `apps/web/scripts/wird-086-learning-activity-timezone-contract.test.mjs`
- `apps/web/scripts/wird-087-academy-local-workspace-contract.test.mjs`

The shipped session helper fails closed when academy timezone metadata is missing, preserves valid persisted absolute `startsAt`/`endsAt`, rejects invalid intervals, and filters upcoming sessions by status and valid start/end boundaries. The timezone helper validates calendar dates and local clock fields, rejects nonexistent DST wall times, and handles local-day boundaries. Existing contracts cover the previously repaired missing-timezone fallback and date-range DST behavior.

**Coverage debt, not a confirmed runtime defect:** the WIRD-088 contract compiles `session-utils.ts` with a simplified timezone stub, while its timezone assertions separately exercise the real timezone module. The existing WIRD-17 recovery contract checks the integration source shape, not a direct runtime call through `sessionStartEpoch` with the actual converter. A direct integration test would improve confidence, but the source review did not reproduce a shipped failure. No test harness was changed in this batch.

### Notification account isolation

**قريت**
- `apps/web/src/lib/notification-badge.ts`
- notification loading/mapping in `apps/web/src/lib/sync.tsx`
- `apps/web/scripts/wird-098-102-notification-account-safety.test.mjs`
- `apps/web/scripts/wird-088-092-contract.test.mjs`

The shared predicate handles authenticated user ID, case-insensitive email, and explicit academy-wide broadcast; server rows are filtered before read-receipt IDs are queried. Existing tests cover cross-account rejection, broadcast behavior, mapped demo rows, and read-receipt ordering. No recipient-isolation defect was established.

### Postponement queue, dates, and deduplication

**قريت**
- `apps/web/src/TeacherPostponementTriage.tsx`
- `apps/web/src/lib/teacher-postponement-triage.mjs`
- `apps/web/src/lib/postponement-dedupe.mjs`
- `apps/web/src/lib/sync-postponements.ts`
- `apps/web/scripts/teacher-postponement-triage.test.mjs`
- `apps/web/scripts/teacher-postponement-triage-contract.test.mjs`
- `apps/web/scripts/postponement-guards.test.mjs`
- `apps/web/scripts/p3a12-postponement-rpc.test.mjs`

The former unsafe postponement date-label path has already been replaced by `formatPostponementDate`, which validates exact Gregorian date-only values, formats in UTC, and returns localized safe fallbacks. Tests cover malformed/non-string/impossible dates, leap days, timezone invariance, malformed timestamp ordering, stable ties, dedupe identity boundaries, and immutability. The canonical dedupe helper is the same helper imported by the shipped App path; the contract confirms that connection. The persisted postponement timestamps are typed as `timestamptz`, and the proposal display is derived from that persisted instant in the academy timezone. No new lifecycle or production-record claim is made.

### Placement assessment

**قريت**
- `apps/web/src/lib/placement-assessment.ts`
- `apps/web/scripts/wird-088-092-contract.test.mjs`

The helper requires all four answers, rejects values outside the allowed answer bands, calculates the level from the total score, and serializes the answers/result within the existing 500-character inquiry contract. The current contract exercises incomplete, valid, and invalid answer sets and the persisted-message boundary. No defect was established.

## 3. Alternatives rejected

| Candidate | Why it was not selected |
|---|---|
| Re-audit WIRD-14/17/18/28 eligibility | Explicitly excluded by this task; #496 already closed that audit. |
| WIRD-18 malformed date rendering | Already guarded by the shared date formatter and existing negative tests. Repeating the old fix would duplicate completed work. |
| Postponement dedupe rewrite | The canonical helper is already imported by the shipped App path and directly exercised by tests; no duplicate implementation remains. |
| Notification recipient rewrite | Existing account-scoped predicate and server-side filter-before-read-query path have matching focused tests. |
| Session timezone rewrite | Existing fail-closed and DST/date-range protections are present. The remaining direct-integration assertion is a coverage improvement, not a reproduced behavior bug. |
| New UI, Bottom Sheet, mascot, landing, or pricing work | No source defect was established that justifies visual/product scope expansion. The landing veto, Nusuk reference, Bottom Sheet geometry, and admin-managed dynamic pricing remain unchanged. |
| Fixture or synthetic live evidence for any PARTIAL item | Prohibited and would not satisfy natural evidence requirements. |

## 4. Evidence classification and boundaries

- **قريت:** exact-main refs, commit metadata, source modules and the focused regression contracts listed above.
- **اختبرت:** no new product test was executed in this audit. Base-main GitHub Actions build/check steps are recorded separately by run ID and are not represented as a test run authored by this report. PR exact-head checks will be reported in the PR evidence comment.
- **شفت حي:** no independent live `version.json` or bundle readback was possible from this execution environment. The deploy-request SUCCESS is not relabelled as live verification; exact live readback remains pending the PR read-only QA artifact.
- No production authentication, production writes/deletes/cleanup, Supabase mutations, schema/RLS/migration changes, account/session/request creation or reuse, upload, or meeting-link creation.
- Landing page unchanged; prices/packages remain dynamic from admin-managed records; no Bottom Sheet or Nusuk asset changed.
- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. Nusuk remains `not_signed_off`.
- #200 remains deferred and untouched.

## 5. Stop condition

This report is a bounded source review and release-evidence record, not a product completion or map promotion. Keep the PR Draft. The exact-head live-production-qa, validation, two builds, security checks, and trusted Boss-verdict gate must be read from the final immutable PR SHA. No Ready transition, assistant PASS, self-merge, or push after Boss's exact-head verdict.

# Remaining Quran Academy workstreams — parallel evidence audit

Status: **Discovery/audit only. No implementation task is marked complete by this document.**  
Base: OS-206 PR #4 head `b228bba5633a1f26189f80f27564d9bfd1108a01`.

## 1. Active parallel lanes

| Lane | Current evidence | Dependency / gate |
|---|---|---|
| App shell and drawer (PR #3) | App-bar order, avatar upload path, Nusuk-style drawer and 390px journey checks are being implemented on the dedicated PR #3 branch. | Exact-head CI and visual screenshot inspection; owner approval before merge. |
| Identity and permissions (OS-206, PR #4) | Stable IDs, Supabase Auth entry points, per-account state partitioning, and server-side member invitation are implemented. CI passed on the exact recorded head. | **Security gate remains open:** role/object-scoped RLS, guardian onboarding, and live tests against the correct academy Supabase project. |
| Persistence and sync (OS-207, PR #5) | Discovery confirms the current snapshot inbox is not a normalized-table worker. A target architecture and acceptance plan are recorded in the stacked PR. | OS-206 authorization and access to the dedicated academy Supabase project. |
| Profile/admin (known reference: item 17) | The current student/teacher profile editor stores name/bio locally by stable user ID. The OS-206 base snapshot still has role-initial avatars; the active PR #3 branch now replaces these with the same account-scoped uploaded photo across the app bar, drawer, student/teacher profile and admin profile. Cover photo still uses a temporary object URL. | Need exact canonical item-17 acceptance from Ous; photo persistence should converge with the account profile/storage work rather than create a second avatar system. |
| Notifications (known reference: item 19) | Notification state is browser-local and scoped per account in Auth mode. Session reminders are generated client-side; marking read updates local state. | Durable notification events, cross-device read state, and server delivery depend on OS-207 and role-scoped access. |
| Finance | Invoice/payment UI and records currently flow through local state/hooks; normalized invoice/payment tables exist in the schema. | Do not treat local UI updates as durable financial writes. Normalize through OS-207 and preserve payment/audit semantics. No real money movement is in scope. |
| Reports | Admin report views derive from current in-app arrays; no verified normalized-table read path was established in this audit. | Depends on reliable normalized data and authorization from OS-206/OS-207. |
| Menu pages (known reference: item 23) | Student, teacher, and admin navigation routes already exist. The broad role journeys include 390px layout assertions and screenshots. | Visual audit still required against Nusuk per the permanent owner decision; exact item-23 acceptance must come from Ous. |
| QA/release | PR #4's exact-head CI passed; PR #3's new drawer/photo journey is still under verification; PR #5 is documentation-only. | No merge/deploy without owner decision. RLS and the missing academy project block secure live release verification. |

## 2. Code observations

### Profile/admin
- `FacebookProfile` persists the editable name and bio in browser storage keyed by the stable user ID.
- The inspected OS-206 base snapshot renders role-derived initials. PR #3 now adds an account-scoped upload and shares that photo across the app bar, drawer, student/teacher profile and admin profile; the PR's photo-upload E2E assertion is pending exact-head CI.
- Profile photo storage is browser-local in this phase, not yet Supabase Storage or cross-device profile sync.
- Cover image currently uses `URL.createObjectURL`, so it is session-local and not a durable account asset.

### Notifications
- Notifications are stored through `useStoredState` (Auth mode uses an account-scoped local key).
- Session reminder generation uses a browser interval and browser Notification API when permission is granted; otherwise it creates a local in-app notification.
- Read state is updated in local state. This is not yet a server-backed event/read model.

### Finance and reports
- Invoice/payment UI state is not yet proven to write/read normalized Supabase invoice/payment rows.
- Reports are currently derived from the state passed into the admin screens; there is no verified server-backed reporting acceptance evidence in the inspected branch.

### Role navigation
- Student routes include overview, calendar, classes, journal, evaluations, payments, certificates and chat.
- Teacher routes include overview, calendar, students, student evaluations, postponements, reviews and chat.
- Admin routes include overview, people, groups, calendar, sessions, postponements, records, notifications, reports, payments, certificates and chats.
- Existing route presence is not proof that every page has passed the owner-required Nusuk visual review.

## 3. Parallel execution order

1. Keep PR #3 app-bar/drawer corrections isolated and finish exact-head CI plus 390px role screenshots.
2. Keep PR #4 identity/auth implementation moving, but do not close OS-206 while RLS/guardian/live-project gates remain open.
3. Continue OS-207 as a stacked workstream: typed operations, durable queue/worker, idempotency, retries, normalized reads, and two-device proof.
4. Profile/admin and notifications can be prepared in parallel, but must converge on the same durable profile and notification contracts rather than create local-only duplicate systems.
5. Finance and reports can be audited in parallel; normalized write/read implementation follows OS-207 and must preserve existing financial semantics.
6. Menu pages can receive a Nusuk visual audit in parallel; changes must retain Wird brand identity and include 390px evidence.
7. Final QA/release remains a separate gate after role security, real persistence, E2E and owner review.

## 4. Canonical task-source limitation

The connected workspace search did not return the Ous task records or the complete 67-task / 10-group breakdown. The labels item 17 (profile/admin), item 19 (notifications), item 23 (menu pages), and item 24 (database/sync) are retained only as previously surfaced references. Exact task titles, remaining OS-135–OS-204 scope, owners, dependencies, and statuses are **not re-created or guessed here**.

Do not update Ous task statuses from this audit. Each task needs its canonical Ous record and acceptance criteria, then evidence on the exact PR/commit before any status change.

## 5. Permanent UI/UX reference

Before every UI task, inspect Nusuk's current interface and record the specific pattern being reused: app-bar hierarchy, outline icon style, cards, spacing, color behavior, dark mode, navigation/drawer and interaction states. Preserve Wird's colors and brand identity. No invented visual patterns or generic redesigns.


## 6. WIRD-088..092 remediation batch — 2026-12-17

Source of scope: this repository's residual audit, the merged WIRD-028..077 closeout in PR [#211](https://github.com/AbdullahOmaar/quran-academy/pull/211), and the specific live-check defects supplied in the owner directive. This is a new remediation batch; it does not reopen or rewrite the earlier closeout.

Execution branch: `feat/wird-088-092-assessment-notifications-live390`  
Base: `main` at `33515a6d6a79903ec9fbdf3078d1a46bddde64ad`  
Plan-first commit: `eabc868e5f7ad3868fe841a6e3ade26e3cc83727` — [implementation plan](./wird-088-092-plan.md).  
Detailed evidence ledger: [WIRD-088..092 evidence](./evidence/wird-088-092-2026-12-17.md).

| Task | Scope and current implementation | Verification state |
|---|---|---|
| WIRD-088 | Centralized the planned/active upcoming-session boundary predicate in `session-utils.ts`; added deterministic start/end and academy-timezone boundary tests. | IMPLEMENTED; exact-head test/CI pending. |
| WIRD-089 | Centralized account-scoped unread counting in `notification-badge.ts`; the UI badge remains conditional on a positive count. Added empty/all-read/unread/not-ready tests. | IMPLEMENTED; exact-head test/CI pending. |
| WIRD-090 | Replaced the descriptive level dropdown with four scored questions, visible initial result, and explicit save action in the shared scrollable Bottom Sheet. Saves the result and all four answer values in the existing `public_inquiries.message` (500-character field) and `requested_level`; no migration or self-registration. | IMPLEMENTED; exact-head build/test/390px visual pending. |
| WIRD-091 | Added a repeatable Playwright test for student, teacher, and admin quick access at 390px, with per-role screenshots and overflow assertions; wired it into the TypeScript build workflow artifact. | IMPLEMENTED; CI screenshots pending. Authenticated live proof remains BLOCKED-OWNER until the six existing owner-managed `LIVE_DEMO_*` secrets are available. |
| WIRD-092 | This audit entry and the detailed evidence ledger track implementation, test, merge, deploy, live and owner-blocker states separately. | IN PROGRESS until exact-head CI, merge, automatic deployment and live 390px readback are recorded. |

**Ous reference:** `P-3A-12` is linked to the evidence ledger above. Its canonical Ous record URL was not discoverable in the connected workspace; do not invent a URL or mutate the external task status.  
**Isolation:** PR #200 remains untouched. No hosted database, auth accounts, credentials, secrets, plan prices, or deployment settings are changed by this batch.

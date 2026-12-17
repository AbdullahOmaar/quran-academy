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


## 7. WIRD-088..092 — exact release closeout (2026-12-17)

This section supersedes the earlier pending labels in section 6. Historical entries above are retained as they were written at the time.

- Execution PR #219: merged by squash; PR closed with `merged=true`.
- Execution branch: `feat/wird-088-092-assessment-notifications-live390`.
- Exact PR head: `e8b0a5b8544fdda641f33776d51e811e11a8e835`.
- Merge/main SHA: `1209a69f9914508f100e4fed85b2ce5477539014`.
- Exact-head checks: `build=success` (run 49982718773), `validate=success` (run 49982719069), and `GitGuardian Security Checks=success` (same validation run). The build run completed all steps successfully; the earlier in-progress browser matrix subsequently completed.
- Cloudflare Pages project: `wird-academy-demo`; source repo `AbdullahOmaar/quran-academy`; production branch `main`; automatic deployments remain enabled.
- Automatic production deployment: `9458df14-4534-4d4d-8b93-48e0794c814a`; build and deploy stages SUCCESS; exact trigger commit equals merge SHA.
- Live verification workflow: [run 49984603778](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49984603778), SUCCESS on exact merge SHA.
- Exact bundle parity: `/assets/index-BE9idBbU.js`; live HTTP 200; local/live SHA-256 both `81f7a5b511f116d52257395cecbbc720fc1e7238e1eb2f3b2d6cadae19c56f67`; path and byte parity PASS.
- Public live 390px: HTTP 200; Arabic RTL and English LTR; viewport/document scroll width 390px in both languages; four services, five FAQ entries, inquiry CTA and plans section visible; login route 390px; all three quick-access entries visible and navigable.
- Bottom Sheet / notification popover: deployed demo-fixture visual proof passed at 390px; bottom navigation received a pointer hit and sheet internal-scroll evidence was captured. This is visual-fixture evidence, not authenticated production role access.
- Public desktop English homepage: HTTP 200 at 1440px; document/body width 1440; `lang=en`, `dir=ltr`.
- Artifacts: `live-home-390` ID 17083982243; `live-bundle-parity` ID 17083987301; `live-filled-demo-390` ID 17084905400; `live-home-desktop-english` ID 17084730766.
- Authenticated student/teacher/admin live verification: BLOCKED-OWNER; six `LIVE_DEMO_*` secrets absent. The workflow explicitly skipped authenticated role checks and recorded the blocker. No fixture login is represented as authenticated proof.
- Post-merge main TypeScript workflow run 49984580265 completed SUCCESS on the merge SHA; the full seeded student/teacher/admin journey and 390px localization matrix both passed. Artifact: 17083829584.

## 8. Next execution batch — WIRD-093..097

Plan-first commit: `8ea21fe59f486a13a587384888763e1f9169f964`  
Plan: [WIRD-093..097 G7 localization and empty-state acceptance](./plans/wird-093-097-g7-localization-empty-states-plan-2026-12-17.md)  
Branch: `feat/wird-093-097-g7-localization-empty-states-390`  
Base: `1209a69f9914508f100e4fed85b2ce5477539014`.

This batch closes a documented G7 acceptance-coverage gap without waiting for owner-only operational gates:
- WIRD-093: reverse audit of visible English/Latin interface text on Arabic routes, with a reviewed exception allowlist for names, brand/technical identifiers, URLs and user content.
- WIRD-094: locale persistence and correct `lang/dir` after navigation and full reload for all three roles.
- WIRD-095: role-appropriate, bilingual empty-state acceptance across student, teacher and admin surfaces.
- WIRD-096: localized, safe loading/recoverable-error/unreleased states; no raw backend errors.
- WIRD-097: 390px Arabic/English × light/dark screenshot and geometry evidence, including Bottom Sheet internal scrolling and persistent navigation.

No task status is changed in Ous. No Supabase hosted mutation, auth/secret operation, price activation, payment, certificate, monitoring-provider choice, or Quran corpus selection is part of this batch. The six `LIVE_DEMO_*` secrets, `OS207_WORKER_SECRET`, WIRD-048/051, WIRD-061, WIRD-062, WIRD-071 and plan-price activation remain BLOCKED-OWNER and do not stop the G7 work. PR #200 remains untouched.


### WIRD-093..097 — first exact-head evidence and review corrections

- First full PR build run 49985519244 completed SUCCESS on `4a02b18ad432866026d7a0b17cd83b24f10b5e2c`; Validate and GitGuardian also completed SUCCESS on that exact head.
- Artifact `responsive-profile-visual-proof`: 17084284652 (31 routes × Arabic/English × light/dark plus six reload checks; 130 result records total).
- 390px matrix: all 130 records had viewport/document/body widths exactly 390px; no horizontal overflow, no expanded forms; all three role shells passed; 58 visible empty states had status semantics, title and description; six locale reload checks passed.
- Existing English-mode Arabic scan remained green, including Quran/user-authored demo content classified by the pre-existing reviewed Arabic allowlist.
- The new reverse scan surfaced eight distinct Latin-containing visible strings on Arabic pages. Review classified `admin`, `ahmed`, and `youssef` as the explicit demo usernames shown in LTR username elements (not UI labels); `CSV`, `PDF`, `Supabase`, `BLOCKED-OWNER`, and `WIRD-٠٥١` as approved format/product/status/task identifiers. The remaining accidental English word was `Functions` in the admin release-status badge.
- Follow-up implementation localizes that badge to `الواجهة سليمة · Supabase/الوظائف: بانتظار قرار المالك`, excludes only explicit account-identity elements (username nodes (including the profile username) and explicit dynamic display-name nodes in the greeting, profile identity, and teacher-viewed student identity; the scanner also treats only 8+ character mixed Latin/Arabic-digit tokens as opaque identifiers) from the copy scan, strips only the approved identifier tokens (including WIRD references with Arabic-Indic digits), and now FAILS on any remaining unclassified English text on Arabic routes. The English allowlist remains empty; no ordinary English UI copy is allowlisted.
- A contract test now verifies the reverse-copy failure gate and Arabic release-status wording. These follow-up commits are on the same WIRD-093..097 branch and PR #220; a fresh exact-head CI run is required before merge.

- Latest exact-head matrix rerun found one more dynamic identity node: the student profile heading (`.student-profile-view-head h1`) contains the sample account name `Youssef`. This is account data, not UI copy. The scanner excludes only that specific heading node; a regression assertion pins the selector to the two scanners. All other visible English text remains audited.

- The next exact-head rerun showed that the student self-profile uses `.fb-name-line h2` for the account display name `Youssef`; the prior `.student-profile-view-head h1` selector covered a different (teacher-viewed student) profile. Added only the self-profile identity node to the English-on-Arabic scanner's account-data exclusions and pinned it with a contract assertion. No static interface text is exempted.

- Tightened the student self-profile identity exclusion to the full `.fb-name-line` wrapper (display name plus adjacent account username), which is the actual identity-only container in the rendered profile header. This remains limited to account identity; profile labels, biography and other copy stay in the scanner.

- The reverse-copy scan reached the admin overview and surfaced a mixed Arabic-digit/hex account identifier (`٦٩٨٩aa٩f`). The scanner now treats only 8+ character hex tokens (including Arabic-Indic digits) as opaque identifiers; ordinary English words remain failures. A contract assertion pins the narrow token pattern.


## 9. WIRD-093..097 — exact release closeout (2026-12-17)

This addendum supersedes the earlier pending statements in section 8; historical review notes above remain unchanged.

- PR #220: merged by squash; closed with `merged=true`.
- Execution branch: `feat/wird-093-097-g7-localization-empty-states-390`.
- Exact PR head: `bb2bf2ca2eb8606f72e008c8d9ea4490333a14cd`.
- Exact-head CI: TypeScript build run `49994637948` SUCCESS; Validate run `49994637872` SUCCESS; GitGuardian Security Checks SUCCESS on the same exact head.
- Responsive artifact: `responsive-profile-visual-proof`, ID `17089138456`; includes the Arabic/English × light/dark role matrix and full visual evidence.
- Squash merge/main SHA: `d4512ce202afe050d593a527e9e5ac969d35634e`.
- Automatic Cloudflare Pages hook workflow `49996296064` SUCCESS; Cloudflare accepted build trigger receipt `561d97eb-3838-4b26-8c0a-8e1557149263`. No manual deployment or automation-setting change.
- Post-deploy live verification run `49996316097` SUCCESS.
- Exact live bundle: `/assets/index-BFI97TSG.js`; HTTP 200; local/live SHA-256 both `165bd75f6310a022fc94ec92c409e3cce13aefc47680d9409f396c3308f89dc3`; path and byte parity PASS.
- Public live 390px artifact `live-home-390` ID `17088348381`: Arabic RTL and English LTR; viewport/document/body widths 390px; four services, five FAQ entries, inquiry CTA and plans section; no runtime errors.
- All three public quick-access routes were visible and navigable at 390px (student, teacher, admin); these screenshots are seeded/demo preview, not authenticated production role sessions.
- Admin notification Bottom Sheet: height bounded to `675.2px`, internal form scroll reached `scrollTop=175`, bottom navigation remained visible at y=776..844 and received pointer hits before and after scrolling.
- Public desktop English homepage passed at 1440px; artifact `live-home-desktop-english` ID `17089196948`.
- Authenticated live student/teacher/admin verification: `BLOCKED-OWNER`; the six `LIVE_DEMO_*` Actions secrets are absent and the corresponding authenticated steps were explicitly SKIPPED. No authenticated role proof is claimed.
- Main post-merge TypeScript push workflow `49996296083` was still running its final role/localization matrix at the time this addendum was written; the exact PR-head gates and separate live verification above are complete.

## 10. Next repo-derived implementation batch — WIRD-098..102

Plan-first commit: `b3cb54c4327ae6c00e6d88854052d68eb2fe3349`  
Plan: [WIRD-098..102 account-scoped notification integrity and recovery](./plans/wird-098-102-notification-account-safety-plan-2026-12-17.md)  
Branch: `feat/wird-098-102-notification-account-safety-390`  
Base: `d4512ce202afe050d593a527e9e5ac969d35634e`.

Scope is derived from the repository's Group 5 notification implementation, `docs/os-19-notifications-status.md`, and the OS-219 account-addressed notification audit. It is a client/service hardening slice; it does not invent push/email/WhatsApp delivery, new schema, or a new notification policy:
- WIRD-098: one shared recipient predicate for authenticated user ID, case-insensitive email and academy-wide broadcast; filter server rows before reading receipts.
- WIRD-099: preserve recipient-scoped, idempotent read receipts; retry the exact failed read rather than imply a successful local update.
- WIRD-100: explicit inbox sync busy/error/retry state; unread badge remains zero until the source is ready.
- WIRD-101: separate reminder-enqueue failures from inbox-load/read failures so retry actions match the operation they retry.
- WIRD-102: responsive/accessibility regression coverage for student, teacher and admin at 390px across Arabic/English and light/dark; retain existing popover, navigation and Nusuk/Wird component patterns.

No Ous task status is changed: canonical task records/complete 67-task breakdown remain unavailable in the repository audit and are not guessed. No hosted Supabase mutation, secret operation, auth account mutation, payment, certificate, monitoring-provider selection, plan-price activation, or Quran corpus change is part of this batch. Owner-only gates remain `BLOCKED-OWNER` and do not block this code/test work. PR #200 remains untouched.

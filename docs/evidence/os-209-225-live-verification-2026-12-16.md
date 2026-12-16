# Wird Academy — OS-209..OS-225 and G1 live evidence checkpoint (2026-12-16)

## Release identity

- Canonical repository: `AbdullahOmaar/quran-academy` only.
- Main / deployed SHA: `7a0828fa4698629c5728b7609dafc40f8b77f165`.
- PR #182: merged / closed.
- Automatic Cloudflare Pages deployment: `16733ebc-1ec3-4e0e-aac7-c31528820691`, final deploy stage SUCCESS, commit matches main.
- Production alias: https://wirdacademy.pages.dev
- Exact bundle: `/assets/index-C5A2IfF7.js`, HTTP 200, SHA-256 `92e5d7d1db7588e8fd1685ba60dc67b1d246652046d8fa0c3bdc40b4f60b1e9e`; expected/live bytes equal.
- Build / role journey run: [49710321796](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49710321796) SUCCESS.
- Live public / auth preflight run: [49710340706](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49710340706) SUCCESS; authenticated steps SKIPPED due six absent owner secrets.
- Database schema run: [49710321812](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49710321812) SUCCESS on exact deployed SHA.

## Evidence taxonomy

- **Live public:** production HTTP, public home, and exact served asset parity.
- **Hosted schema/config:** verified hosted migration/RPC metadata; not user-session behavior.
- **CI fixture:** local seeded Playwright journeys and disposable PostgreSQL tests; never call these authenticated production evidence.
- **Blocked / not run:** authenticated live roles, worker HTTP, two-device sync, cross-tenant live isolation, licensed Quran corpus and PDF approval.

## OS-209..OS-225 item ledger

| ID | Implementation / test evidence | Live acceptance |
|---|---|---|
| OS-209 | PR #174 meeting provider eligibility/assigned-scope contract; exact-head role journey and CI pass. | NOT RUN in authenticated production. |
| OS-210 | PR #179 social persistence; exact-head 390px private posts + video playlist CI journey pass. | CI fixture only; production authenticated visibility NOT RUN. |
| OS-211 | Hosted RPC schema verified with six UI-required fields, SECURITY DEFINER, empty search_path, authenticated execute, anon denied; migration ledger aligned by #182. | Hosted schema/config PASS; live authenticated RPC session NOT RUN. |
| OS-212 | Malformed teacher calendar metadata regression PASS in exact-head 390px CI. | CI fixture only; live authenticated calendar NOT RUN. |
| OS-213 | Private live-Mushaf position transport contract merged. | Live authenticated reader NOT RUN. |
| OS-214 | Position synchronization / acknowledgement / cleanup contract merged. | No live multi-client sync evidence. |
| OS-215 | Safe unavailable reader state implemented. | Licensed riwayah corpus absent/unapproved; rendering remains gated. |
| OS-216 | Contest creation and role-scoped visibility lifecycle foundations merged. | CI contract only; live authenticated lifecycle NOT RUN. |
| OS-217 | Homework due/overdue/timezone lifecycle and hosted migration; seeded 390px role visibility CI pass. | Live authenticated homework workflow NOT RUN. |
| OS-218 | Idempotent submission/review, append-only review versions, assigned-teacher checks; hosted migration. | Live authenticated submit/review NOT RUN. |
| OS-219 | Account-addressed idempotent in-app notifications and scope checks; seeded CI pass. | No external delivery claim; live authenticated notification flow NOT RUN. |
| OS-220 | Report snapshot/provenance contract and hosted migration. | Live authenticated report query NOT RUN. |
| OS-221 | Report metrics/provenance + CSV contract and hosted migration. | CI/schema only; PDF belongs to OS-222. |
| OS-222 | PDF export intentionally held as “قريبًا” pending WIRD-009/010 and owner scope approval. | NOT SHIPPED / OWNER GATED. |
| OS-223 | Existing Nusuk/Wird UI patterns, closed Bottom Sheets, full-page crowded plan editor, dynamic admin plans source preserved. | No authenticated production admin price/package edit; no price changed. |
| OS-224 | Contest lifecycle and student-safe review masking; hosted migration; disposable PostgreSQL lifecycle/RLS checks pass. | No authenticated production contest or cross-role live isolation proof. |
| OS-225 | Session during/after details and per-student states; exact-head 390px role lesson journey pass. | CI fixture only; licensed word-level Mushaf remains gated. |

## 390px authenticated login blocker — exact evidence

Run 49710340706 is green as a workflow, not as an authenticated login pass. The desktop authenticated role matrix and 390px authenticated student/teacher/admin steps are SKIPPED. Downloaded artifact `16958458785` contains `preflight.json` with:

- `status=blocked_owner_secrets`
- `authenticatedVerification=not_run`
- production origin and viewport 390; login document/body width 390
- exactly six absent names: `LIVE_DEMO_STUDENT_EMAIL`, `LIVE_DEMO_STUDENT_PASSWORD`, `LIVE_DEMO_TEACHER_EMAIL`, `LIVE_DEMO_TEACHER_PASSWORD`, `LIVE_DEMO_ADMIN_EMAIL`, `LIVE_DEMO_ADMIN_PASSWORD`.

Conclusion: the workflow did not attempt authenticated verification because the six expected owner-managed Actions secrets were absent. It does not prove successful login or prove that no further auth issue will appear after configuration. No credentials/accounts/sessions/passwords were created or altered.

## Localization / responsive artifact review

Artifact `16960097324` (`responsive-profile-visual-proof`, 284 files) was downloaded and inspected:

- 124 locale/theme route captures at 390px: student 40, teacher 32, admin 52; 62 Arabic + 62 English; 62 light + 62 dark.
- All recorded entries have correct root lang/dir, document/body/viewport width 390, no overflowing fields, no open forms, no missing translation keys, and no runtime errors.
- The 42 English captures with Arabic text contain account names/initials, group/roster names, Quranic learning content, and user-entered notes/homework. The mixed-language assessment/homework example is stored content, not a static interface control. A sample English teacher assessment screenshot was visually reviewed and shows English labels/controls with Arabic user data.
- The seeded homework summary explicitly labels its origin as local client-side fixture, NOT authenticated live Supabase evidence.
- The production 390px artifact is separate: live home AR/EN passes, but authenticated role login is blocked as above.

## OS-207 runtime gate (#52)

Exact-head disposable PostgreSQL/schema CI passes in run 49710321812. This includes clean schema and ordered migrations, RLS coverage, queue permissions, retry and concurrent claims. It does not call the deployed Edge Function over HTTP. Still required: owner-configured `OS207_WORKER_SECRET`, authenticated Worker invocation and HTTP-triggered retry/lease evidence, two independent authenticated devices/sessions for read-after-write/offline recovery, and adversarial normalized-data/Storage isolation proof. No production secret, migration, data, or function setting was changed.

## G1 localization gate (#36)

The current 124-entry local-preview matrix and classification pass are strong CI evidence; public live homepage 390px and public desktop 1440px are verified. Authenticated production role verification remains skipped by the six missing secrets. The canonical Ous task records / 67-task, 10-group breakdown were not discoverable in the connected workspace, so no Ous statuses are fabricated or updated. Keep #36 open until the owner-required canonical task update and live role evidence are attached/accepted.

## Next execution batch — owner prerequisites and safe continuation

1. Owner configures the six existing `LIVE_DEMO_*` Actions secrets securely; no password in chat.
2. Owner configures `OS207_WORKER_SECRET` in Supabase's secure Edge Function secrets manager; no secret in GitHub source or chat.
3. Provide two independent authorized test sessions/devices for sync/read-after-write/offline retry and cross-tenant/Storage isolation verification.
4. Once these prerequisites exist, rerun the existing exact-live scripts and capture auth-token identity, role routes, live REST reads/writes, worker request/response, claim/apply/finish/retry, and negative isolation outcomes.
5. Separately obtain the canonical Ous task records before changing task statuses or inventing the remaining work breakdown.

No further product implementation is selected here because the authoritative Ous backlog/acceptance records were not available. Preserve the permanent product guardrails: Nusuk is the ready-made UI/UX reference; short forms remain closed Bottom Sheets; crowded workflows use a page; plans/prices stay dynamic from admin; no social-media publishing; automatic Cloudflare Pages deploy stays enabled.


---

## Exact-head refresh — PR #188 / production 2026-12-16 07:14 UTC

This addendum supersedes the earlier release identity above. Historical run IDs remain historical and are not relabelled as current.

### Release and public live evidence

- Canonical repository: `AbdullahOmaar/quran-academy`.
- PR #188 `test(live): run deployed admin Bottom Sheet geometry on workflow_run` merged at `3fb708d5a58d0e27bba595bf7ef1150543cfb51d`.
- PR #188 exact-head build run `49740051480`: SUCCESS on head `6675e12849e1e0ecce938d9407c311c1173f4c4d`; 33 successful steps, zero failed steps.
- Post-merge main TypeScript build run `49741640480`: SUCCESS on merge SHA `3fb708d5a58d0e27bba595bf7ef1150543cfb51d`.
- Automatic Cloudflare Pages deployment run `49741640492`: SUCCESS on the same merge SHA. Push-triggered deployment remains enabled.
- Post-deploy live verification run `49741660459`: SUCCESS on the same merge SHA.
- Production alias: https://wirdacademy.pages.dev
- Live index and entry asset returned HTTP 200. Expected and served bundle: `/assets/index-CgkkIuAZ.js`; expected/live SHA-256 both `40b39ad1375622cf3436af5445d710719cfed17095aa9d81a3d420863faec260`; path and byte parity PASS.
- Artifacts from run `49741660459`: `live-home-390` ID `16972557071`; `live-filled-demo-390` ID `16972776473`; `live-bundle-parity` ID `16972207766`; `live-home-desktop-english` ID `16971359359`.

### 390px public UI and Bottom Sheet evidence

The reviewed `live-home-390.json` artifact records:

- Public homepage HTTP 200; Arabic `lang=ar/dir=rtl`, English `lang=en/dir=ltr`; document and scroll widths 390 in both locales.
- `/login` HTTP 200; 390px viewport, document width and body width 390.
- Three quick-access role links (student, teacher, admin) are visible and navigable at 390px. This is the public demo fixture, not authenticated role evidence.
- Admin notification Bottom Sheet: overlay left=0, right=390, width=390; top=288.70; bottom=776.89. Bottom navigation top=776, bottom=844, visible and receives hit-testing. Form bottom aligns with the navigation top; form CSS reports `overflowY=auto` and `overscroll=contain`.
- Important limitation in this run: form `scrollHeight=440` and `clientHeight=440`, so no actual scroll movement was exercised. This proves the scroll container styling and nav geometry, not a moving internal scroll gesture.
- Follow-up test-only change on branch `fix/live-admin-sheet-scroll-proof-2026-12-16` adds a temporary 360px inert overflow probe, sets the form's `scrollTop`, and asserts `scrollTop>0` while the bottom navigation remains hit-testable. The product DOM/data are not changed by this probe. This new assertion remains pending its exact-head CI and post-deploy run.

### Authenticated production boundary — unchanged

Run `49741660459` reports `authenticatedVerification=not_run`. The six owner-managed Actions secrets remain absent:

- `LIVE_DEMO_STUDENT_EMAIL`
- `LIVE_DEMO_STUDENT_PASSWORD`
- `LIVE_DEMO_TEACHER_EMAIL`
- `LIVE_DEMO_TEACHER_PASSWORD`
- `LIVE_DEMO_ADMIN_EMAIL`
- `LIVE_DEMO_ADMIN_PASSWORD`

No authenticated student, teacher, or admin session is claimed. No account, password, token, or hosted data was created or changed.

### OS-209..OS-225 — current acceptance disposition

This is an evidence ledger, not a claim that the external PGOS task records have been closed. No canonical OS task rows were available in the inspected Supabase schemas or repository; no task status was mutated.

| ID | Confirmed implementation / evidence | Missing live acceptance / disposition |
|---|---|---|
| OS-209 | Meeting-provider eligibility and assigned-scope contract; exact-head CI role journey. | Authenticated production meeting join/eligibility with a real role session. |
| OS-210 | Social persistence and private post/video playlist 390px seeded CI journey. | Authenticated production visibility and persistence for student/teacher roles. |
| OS-211 | Hosted RPC schema/config previously read back: six UI fields, SECURITY DEFINER, empty search_path, authenticated EXECUTE, anon denied; migration ledger aligned. | Authenticated production RPC invocation and returned-row verification. |
| OS-212 | Malformed teacher calendar metadata regression passed in exact-head 390px CI. | Authenticated production calendar read/render with a real teacher session. |
| OS-213 | Private live-Mushaf position transport contract merged. | Authenticated live reader session and approved licensed riwayah corpus. |
| OS-214 | Position sync/acknowledgement/cleanup transport contract. | Two independent authenticated clients proving live sync and acknowledgement. |
| OS-215 | Safe unavailable reader state is implemented. | Owner-approved licensed riwayah-specific corpus; keep unavailable/Coming soon until supplied. |
| OS-216 | Contest lifecycle and role-scoped visibility foundations; CI contract. | Authenticated production contest create/publish/close/cancel and role visibility. |
| OS-217 | Homework due/overdue/timezone lifecycle; hosted migration; seeded 390px CI. | Authenticated production homework read/visibility with real student and teacher sessions. |
| OS-218 | Idempotent submit/review RPCs, append-only review versions, assigned-teacher checks; hosted migration and CI. | Authenticated production submission and teacher review/read-back. |
| OS-219 | Account-addressed idempotent in-app notification contract and seeded CI. | Authenticated production notification flow. No email, push, or WhatsApp delivery is claimed. |
| OS-220 | Report snapshot/provenance contract and hosted migration. | Authenticated production report query and snapshot/provenance read-back. |
| OS-221 | Report metrics/provenance and CSV contract; hosted migration and CI. | Authenticated production report data/export verification. PDF remains OS-222. |
| OS-222 | PDF export intentionally remains “Coming soon”. | WIRD-009/010 acceptance and explicit owner scope approval; not shipped. |
| OS-223 | Nusuk/Wird UI reuse, Bottom Sheet geometry fixture, full-page crowded plan editor contract, and dynamic admin-managed `plans` source. PR #188 public live geometry passed; the new actual-scroll assertion is pending. | Authenticated admin edit/read-back of price/package data. No price was changed. New scroll probe must pass before claiming actual internal scroll movement. |
| OS-224 | Contest lifecycle and student-safe review masking; hosted migration and disposable-PostgreSQL lifecycle/RLS CI. | Authenticated production contest flow plus cross-role/cross-tenant live isolation proof. |
| OS-225 | Session detail during/after and per-student states; exact-head 390px seeded role lesson journey. | Authenticated production lesson/session journey and approved licensed word-level Mushaf content. |

### OS-207 worker gate and shared blockers

- Disposable PostgreSQL/schema CI passed in run `49710321812`; this is not a deployed Worker HTTP test.
- Still absent: `OS207_WORKER_SECRET` in the secure Edge Function secret store; authenticated Worker invocation and HTTP-triggered retry/lease evidence; two independent authenticated devices/sessions; adversarial normalized-data and Storage isolation proof.
- The six `LIVE_DEMO_*` secret names listed above remain absent. Do not fabricate sessions or mark authenticated checks passed.

### New task batch source boundary

The authoritative owner file `wird-new-tasks-2026-12-16.md` is not present in the canonical repository tree. Its contents and the WIRD-028.. scope have not been retrieved from the owner location. Do not infer or invent the 50 tasks. No new WIRD task has been marked started from an assumed scope.

### No-mutation statement

No Supabase production row, schema, migration, RLS policy, auth account, secret, pricing value, package, or billing record was changed by this evidence refresh. Preserve Nusuk as the ready-made UI/UX reference; keep forms in closed-by-default Bottom Sheets above visible mobile navigation with internal scroll; move crowded workflows to a page; keep prices/packages dynamically managed by admin; retain automatic Cloudflare Pages deployment.


---

## PR #189 merge and post-deploy exact-bundle result — 2026-12-16

- PR #189 was rebased onto the post-#190 main and merged at `3b9a43063d4bb810b7597f3805cac819ac4bfd3a`.
- Automatic Cloudflare Pages build-hook workflow run `49748623788` returned HTTP success and a build-trigger receipt. This is trigger acceptance only, not proof of a completed live deployment.
- Post-merge TypeScript/live workflow run `49748623860` reached the deployed-home 390px step successfully for Arabic and English, then FAILED at `Verify deployed admin Bottom Sheet internal scroll at 390px` because the exact asset was not served before the 8-minute deadline.
- Expected asset from the exact main build: `/assets/index-CW_6mVRy.js`.
- Asset served by `https://wirdacademy.pages.dev` during the verification: `/assets/index-CgkkIuAZ.js`.
- Consequence: the public home is reachable and passes the 390px public check, but the exact release parity and actual internal-scroll proof are NOT established. OS-223 remains OPEN; do not claim the live Bottom Sheet scroll proof passed.
- The next batch extends the bounded exact-bundle wait to 15 minutes and keeps the hook response separate from the actual live verification gate.

### Owner gates still explicitly open

- `LIVE_DEMO_STUDENT_EMAIL`
- `LIVE_DEMO_STUDENT_PASSWORD`
- `LIVE_DEMO_TEACHER_EMAIL`
- `LIVE_DEMO_TEACHER_PASSWORD`
- `LIVE_DEMO_ADMIN_EMAIL`
- `LIVE_DEMO_ADMIN_PASSWORD`
- `OS207_WORKER_SECRET` (secure Supabase Edge Function secret store; never chat/source)

No credentials, auth users, secrets, hosted schema, production rows, prices, or packages were changed. Canonical Ous/P-3A-12 task record was not discoverable in the connected workspace; no task status was fabricated or mutated.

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


## Exact-head refresh — PR #188 and post-deploy 390px evidence (2026-12-16 07:14 UTC)

This addendum supersedes the prior release identity for the **PR #188 product-code release**. It does not convert seeded browser fixtures into authenticated production evidence.

- PR #188: merged and closed; merge commit / code release SHA: `3fb708d5a58d0e27bba595bf7ef1150543cfb51d`.
- Exact-head TypeScript build run [49741640480](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49741640480): SUCCESS on `3fb708d5a58d0e27bba595bf7ef1150543cfb51d`.
- Automatic Cloudflare Pages deploy run [49741640492](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49741640492): SUCCESS on the same SHA.
- Post-deploy live verification run [49741660459](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49741660459): workflow SUCCESS on the same SHA.
- Production alias: https://wirdacademy.pages.dev
- Bundle parity artifact [16972207766](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49741660459/artifacts/16972207766): HTTP 200; expected and served asset both `/assets/index-CgkkIuAZ.js`; expected and live SHA-256 both `40b39ad1375622cf3436af5445d710719cfed17095aa9d81a3d420863faec260`; byte parity PASS.
- 390px public evidence artifact [16972557071](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49741660459/artifacts/16972557071): Arabic home `lang=ar/dir=rtl`, English home `lang=en/dir=ltr`, both viewport/document scroll width 390; /login HTTP 200 and width 390; three demo quick-access routes are visible/navigable. Quick-access is a client-side fixture, not authenticated role proof.
- Bottom Sheet screenshot: `live-admin-notifications-sheet-390.png` in artifact 16972557071. Geometry JSON records viewport 390; overlay left=0/right=390/top=288.698/bottom=776.886; form bottom=776.886; bottom navigation top=776/bottom=844, visible and hit-testable; form `overflow-y:auto`, `overscroll-behavior:contain`.
- **Scroll limitation:** in this content fixture `scrollHeight=440` and `clientHeight=440`; the computed internal-scroll policy is present, but an actual overflow/scroll gesture with long content was NOT exercised. Do not claim that a long-form scroll interaction passed.
- The live Bottom Sheet result is explicitly `passed_demo_fixture_visual_only_not_authenticated_production`. The workflow seeds the existing demo identity in an isolated browser session; it does not authenticate against Supabase or submit the notification form.

### Refreshed OS-209..OS-225 disposition on the #188 release

The implementation/CI/hosted-schema evidence in the ledger above remains valid only within its stated scope. The following production acceptance items remain OPEN / NOT VERIFIED; no OS task is marked closed by this addendum.

| ID | New evidence from #188 release | Still missing by name |
|---|---|---|
| OS-209 | No new role-specific proof. | Authenticated production meeting join and assigned-scope check; blocked before role routes by the six `LIVE_DEMO_*` secrets. |
| OS-210 | No new role-specific proof. | Authenticated private-post/video persistence and visibility on production; six `LIVE_DEMO_*` secrets. |
| OS-211 | Prior hosted RPC schema/config evidence remains. | Authenticated production RPC session/readback; six `LIVE_DEMO_*` secrets. |
| OS-212 | Public /login 390px geometry passes; no teacher session was authenticated. | Authenticated production teacher calendar route/regression; six `LIVE_DEMO_*` secrets. |
| OS-213 | No authenticated reader session. | Authenticated production live-Mushaf reader/position flow; six `LIVE_DEMO_*` secrets. |
| OS-214 | No new multi-client proof. | Two independent authenticated devices/sessions and observed position broadcast/acknowledgement/cleanup. |
| OS-215 | Safe unavailable UI remains the implemented state. | Owner-approved licensed riwayah-specific Quran corpus and authorization to render it. |
| OS-216 | No authenticated contest session. | Production contest create/draft/publish/close visibility and role lifecycle; six `LIVE_DEMO_*` secrets. |
| OS-217 | Existing migration/CI evidence remains. | Authenticated production homework create/submit/due/overdue flow; six `LIVE_DEMO_*` secrets. |
| OS-218 | Existing idempotency/review contracts remain. | Authenticated production submission and assigned-teacher review; six `LIVE_DEMO_*` secrets. |
| OS-219 | Existing in-app notification contract remains; no external delivery is claimed. | Authenticated production notification creation/visibility/read flow; six `LIVE_DEMO_*` secrets. |
| OS-220 | Existing report provenance schema/contract remains. | Authenticated production report snapshot/provenance query; six `LIVE_DEMO_*` secrets. |
| OS-221 | Existing CSV/schema contract remains. | Authenticated production report query/export; six `LIVE_DEMO_*` secrets. |
| OS-222 | No PDF export was shipped by #188. | WIRD-009/010 acceptance and explicit owner scope approval for PDF export. |
| OS-223 | **New:** deployed 390px demo-fixture evidence confirms full-width Bottom Sheet, form bottom aligned above the persistent navigation, navigation visible/hit-testable, and CSS internal overflow policy. | Actual long-content scroll interaction; authenticated production admin session; authenticated admin edit/readback of dynamic plans/prices. No price/package value was changed. |
| OS-224 | Existing disposable-Postgres lifecycle/RLS tests remain. | Authenticated production contest lifecycle plus cross-role/cross-tenant live isolation proof; six `LIVE_DEMO_*` secrets and two independent sessions where applicable. |
| OS-225 | Existing 390px CI lesson journeys remain; #188 adds no authenticated lesson session. | Authenticated production lesson/session during/after workflow; six `LIVE_DEMO_*` secrets; licensed word-level Mushaf remains separately gated. |

### Exact current owner-managed blockers

1. Six GitHub Actions secrets are absent and authenticated role verification was explicitly skipped: `LIVE_DEMO_STUDENT_EMAIL`, `LIVE_DEMO_STUDENT_PASSWORD`, `LIVE_DEMO_TEACHER_EMAIL`, `LIVE_DEMO_TEACHER_PASSWORD`, `LIVE_DEMO_ADMIN_EMAIL`, `LIVE_DEMO_ADMIN_PASSWORD`. No credential values were exposed or changed.
2. `OS207_WORKER_SECRET` is not configured/verified for the live Worker gate. No authenticated Worker HTTP invocation, lease/retry trace, or two-device read-after-write/offline recovery was performed.
3. Two independent authorized sessions/devices for live sync and adversarial tenant/Storage isolation evidence were not available.
4. Licensed riwayah-specific / word-level Quran corpus approval remains absent; reader rendering stays safely gated.
5. PDF export remains owner-gated pending WIRD-009/010 and scope approval.

### Task-record and next-batch boundary

- GitHub repository issue numbers 209–225 are not present as matching task records in the inspected issue list.
- The connected Notion workspace is the user's AIBA personal workspace; searches for WIRD-028, OS-209 and the 2026-12-16 Wird task batch did not return canonical Wird task records.
- The exact owner file `wird-new-tasks-2026-12-16.md` (10 batches / 50 tasks, first item WIRD-028 onward) was not present in this repository tree or the accessible Project/Library files. A separate older WIRD-014/015 plan exists, but it is NOT a substitute and must not be used to infer WIRD-028.
- Therefore no canonical OS task status was changed, no OS item is represented as VERIFIED COMPLETE, and the WIRD-028 batch is NOT STARTED. Required source to proceed: the exact owner file or its accessible source link. Do not invent task descriptions, owners, acceptance criteria, or task statuses.

Permanent product guardrails retained: Nusuk is the ready-made UI/UX reference; no redesign from zero; short forms are closed-by-default full-width Bottom Sheets from the bottom, above and never hiding mobile navigation, with internal scrolling; crowded forms use a page; plans/prices stay dynamic from the canonical admin-managed source; automatic Cloudflare Pages deployment remains enabled.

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

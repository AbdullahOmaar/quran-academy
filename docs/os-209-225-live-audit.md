# OS-209..OS-225 live audit — 2026-12-16

## Scope and evidence boundary

This audit records the merged implementation chain (#174, #178, #179, #180, #181), the post-deploy verification run, and the hosted OS-211 migration. Public production UI evidence is not represented as authenticated role evidence.

- Repository: `AbdullahOmaar/quran-academy`
- Deployed commit: `03e82e20e8c77ab7c26e6fb5f73d65e9098a08dc`
- Cloudflare Pages deployment: `ee8d5287-ea37-4ed1-a5f9-d123424bea9e` (production, success)
- Live verification workflow: [run 49707952017](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49707952017)
- Bundle parity artifact: [artifact 16957989314](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49707952017)
- Public 390px artifact: [artifact 16958157297](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49707952017)
- Authenticated-role blocker artifact: [artifact 16957697832](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49707952017)

## Item-by-item status

| Item | Implemented scope | Evidence / live boundary | Status |
|---|---|---|---|
| OS-209 | Meeting-provider integration and server-authoritative join eligibility through active academy membership and assigned-role scope. | PR #174; merged into deployed main. Existing automated membership/eligibility contract. | Implemented; public deployment includes it. Authenticated meeting access not separately claimed by the public homepage run. |
| OS-210 | Profile/social persistence with role-scoped visibility. | PR #179; social post and video playlist 390px journey passed in exact-head CI run for #181. | Implemented; CI visual journey passed. |
| OS-211 | Academy directory RPC restricted to UI-required fields; username preserved. | Hosted migration applied and verified: `TABLE(person_id uuid, user_id uuid, role text, full_name text, is_active boolean, username text)`; security definer true; empty search_path; authenticated execute true; anon execute false. | Implemented and hosted schema verified. |
| OS-212 | Calendar metadata handling and malformed teacher calendar metadata regression. | Exact-head CI step “Verify malformed teacher calendar metadata at 390px” passed. | Implemented; regression check passed. |
| OS-213 | Private live-Mushaf position transport contract. | PR #148 merged; transport is gated to authenticated configured sessions. | Transport implemented; Quran text rendering remains gated. |
| OS-214 | Reader position synchronization / broadcast acknowledgement and cleanup. | PR #148 and #179 UI contract checks. | Transport contract implemented; no claim of licensed text availability. |
| OS-215 | Reader UI state and safe unavailable behavior. | Live Mushaf unavailable-state contract in merged #180 CI. | UI contract implemented; feature remains “Coming soon” until approved licensed riwayah-specific corpus exists. |
| OS-216 | Contest creation and visibility lifecycle foundations. | PR #179 contest draft-by-default and role-safe visibility; #180 lifecycle contract. | Implemented under the contest lifecycle guardrails. |
| OS-217 | Server-derived homework due/overdue state, academy timezone, late submissions. | PR #179; migration `20261216021205_os217_219_homework_lifecycle`; exact-head seeded role visibility journey passed. | Implemented; migration recorded on hosted DB; CI role journey passed. |
| OS-218 | Idempotent submission/review RPCs, append-only versioned teacher review, assigned-teacher-only review; admin read-only. | PR #179; hosted migration above; homework lifecycle contract and role journey. | Implemented; automated lifecycle and role checks passed. |
| OS-219 | In-app, account-addressed, idempotent homework notifications with current assignment-scope checks. | PR #179; hosted migration above; exact-head seeded homework journey passed. | Implemented; in-app scope verified by contracts. No email/push/WhatsApp delivery is claimed. |
| OS-220 | Authenticated report snapshot and provenance foundation. | PR #179; migration `20261216021210_os220_221_report_provenance`; report provenance contract. | Implemented; schema and provenance contracts passed. |
| OS-221 | Report metrics/provenance and CSV export contract. | PR #179 and #180; hosted migration above; report provenance tests. | Implemented; CSV path retained. PDF export is separately gated. |
| OS-222 | PDF export approval and report-acceptance gate. | PR #180 explicitly keeps PDF export “Coming soon” pending WIRD-009/010 acceptance and owner scope approval. | Intentionally gated; not falsely marked shipped. |
| OS-223 | Reuse existing Nusuk/Wird UI; short forms in closed Bottom Sheets; crowded admin plan editor on a full page; active public plans and canonical admin `plans` table. | PR #145/#165/#170/#180; exact-head Bottom Sheet contract passed; #181 removed duplicate “خصم حصة” action. | Implemented; dynamic plan source preserved. No price/billing values changed. |
| OS-224 | Contest draft/publish/close/cancel lifecycle, trusted role-scoped review, student-safe note masking. | PR #179/#180; hosted migration `20261216021216_os224_contest_lifecycle`; disposable-Postgres lifecycle and RLS contracts passed. | Implemented by lifecycle contracts; no claim of a live authenticated role session. |
| OS-225 | Session detail during/after, per-student assessment/homework states, admin read-only session detail, safe Quran reader fallback. | PR #150 design contract, #179 implementation, #180 gating; 390px session detail role journeys in exact-head CI. | Session detail implemented; licensed word-level Mushaf rendering remains gated. |

## Production verification

Post-deploy run 49707952017 completed successfully:
- Production alias returned HTTP 200.
- Exact build SHA: `03e82e20e8c77ab7c26e6fb5f73d65e9098a08dc`.
- Expected and live entry asset: `/assets/index-C5A2IfF7.js`.
- Expected and live SHA-256: `92e5d7d1db7588e8fd1685ba60dc67b1d246652046d8fa0c3bdc40b4f60b1e9e`.
- Asset path parity and byte parity both passed.
- Public homepage at 390px passed Arabic and English, width and scroll width both 390, no runtime errors.
- Public desktop English homepage at 1440px passed, document/body width 1440, no runtime errors.

## Owner-managed authentication blocker

The workflow preflight recorded `authenticatedVerification: not_run`. Both authenticated desktop role verification and authenticated 390px role verification were skipped because these six GitHub Actions secrets are absent:

- `LIVE_DEMO_STUDENT_EMAIL`
- `LIVE_DEMO_STUDENT_PASSWORD`
- `LIVE_DEMO_TEACHER_EMAIL`
- `LIVE_DEMO_TEACHER_PASSWORD`
- `LIVE_DEMO_ADMIN_EMAIL`
- `LIVE_DEMO_ADMIN_PASSWORD`

No credentials were invented, no demo accounts were created, and no authenticated live student/teacher/admin login is claimed. Owner must configure these secrets securely in GitHub Actions; passwords must not be sent in chat.

## Hosted migration ledger alignment

The hosted Supabase project `xcgyepborwglivrmyyto` recorded the OS-211 minimization migration under version `20261216031315`. The repository migration file was named with the future version `20261216040000`. This follow-up renames the repository file to the already-applied hosted version so the CLI migration ledger and repository filename agree and the migration is not replayed as a pending migration.

## Product guardrails retained

- Existing Nusuk/Wird UI is the reference; no redesign from zero.
- Bottom Sheets stay closed by default; crowded/complex forms use full pages.
- Plans/prices remain dynamically managed through the canonical admin plans table; no financial values were altered.
- Unreleased/blocked capabilities use safe “Coming soon”/unavailable states, not raw backend errors.
- Automatic Cloudflare Pages deployment remains enabled.


## Exact-head refresh — 2026-12-16 (PR #182 merge and production deployment)

This addendum supersedes the older production SHA/deployment identifiers above for the current release. Historical evidence remains historical; it is not silently relabelled as current.

- Current main / deployed source SHA: `7a0828fa4698629c5728b7609dafc40f8b77f165` (merge commit for PR #182).
- PR #182 is merged and closed. No open PRs were present at the 2026-12-16 audit checkpoint.
- Automatic Cloudflare Pages deployment: `16733ebc-1ec3-4e0e-aac7-c31528820691`; final `deploy` stage SUCCESS; commit SHA exactly matches main.
- Live alias: https://wirdacademy.pages.dev
- Live exact-build parity: workflow [49710340706](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49710340706), artifact `live-bundle-parity` ID `16959920002`: HTTP 200; expected and served bundle `/assets/index-C5A2IfF7.js`; expected and live SHA-256 both `92e5d7d1db7588e8fd1685ba60dc67b1d246652046d8fa0c3bdc40b4f60b1e9e`; path and byte parity PASS.
- Public live homepage 390px: artifact `live-home-390` ID `16957934732`: Arabic `lang=ar/dir=rtl`, English `lang=en/dir=ltr`, width and scroll width 390, no runtime errors. Public desktop English homepage also passed at 1440px in run `49710340706`.
- Exact-head TypeScript build / role journey: [run 49710321796](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49710321796) completed SUCCESS on the exact deployed SHA. It includes the seeded student/teacher/admin homework visibility journey, private profile social/video journey, 390px locale/theme matrix, 1440px English role matrix, and malformed teacher calendar metadata regression. Artifact `responsive-profile-visual-proof` ID `16960097324` contains 284 files.
- Exact-head disposable PostgreSQL/schema gate: [run 49710321812](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49710321812) SUCCESS, including clean ordered migrations, tenant RLS, OS-207 queue permissions, retries and concurrent claims. This is CI database evidence, not live Worker HTTP or two-device evidence.

### Current item-by-item disposition (do not overstate CI as live behavior)

| Item | Current evidence on / after deployed SHA | Production/live acceptance disposition |
|---|---|---|
| OS-209 | Meeting eligibility and assigned-role contract implemented in PR #174; role journey and exact-head CI pass. | Authenticated meeting join/eligibility not independently exercised on production. Implemented + CI tested; live role gate open. |
| OS-210 | Profile/social persistence implemented in PR #179; exact-head 390px private posts/video playlist journey passed in run 49710321796. | The run uses the seeded local preview, not authenticated production users. Live persistence/visibility remains unverified. |
| OS-211 | Hosted migration ledger aligned in #182; canonical hosted RPC was previously read back with six UI fields, SECURITY DEFINER, empty search_path, authenticated EXECUTE and anon denied. | Hosted schema/configuration verified. No new production user-session RPC test is claimed in this addendum. |
| OS-212 | Malformed teacher calendar metadata regression passed in exact-head CI at 390px. | Local Playwright fixture proof; no authenticated production calendar session. |
| OS-213 | Private live-Mushaf position transport contract implemented (PR #148). | Transport not exercised in an authenticated production reader session. Quran text is separately corpus-gated. |
| OS-214 | Reader position synchronization/broadcast acknowledgement and cleanup contracts are implemented and covered by merged UI/transport work. | No live multi-client reader synchronization proof. |
| OS-215 | Reader safe unavailable state implemented and covered by contract checks. | Licensed riwayah-specific Quran corpus is not approved/available; text rendering remains intentionally gated (“قريبًا”). |
| OS-216 | Contest creation/visibility lifecycle foundations and role-safe draft defaults implemented in PRs #179/#180. | CI contract evidence only; no authenticated live contest lifecycle run. |
| OS-217 | Homework due/overdue, academy timezone and late-submission lifecycle implemented; hosted migration recorded; seeded role visibility journey passed exact-head CI. | No authenticated production student/teacher homework workflow was run. |
| OS-218 | Idempotent submission/review, append-only versioned teacher review and assigned-teacher authorization contracts implemented; hosted migration recorded. | No live authenticated submit/review action or production role session claimed. |
| OS-219 | Account-addressed idempotent in-app notification contract and assignment-scope checks implemented; seeded role journey passed. | No email/push/WhatsApp delivery claimed; authenticated production notification flow not exercised. |
| OS-220 | Report snapshot/provenance schema and contract implemented; hosted migration recorded. | No live authenticated report snapshot/provenance query proof. |
| OS-221 | Report metrics/provenance and CSV export contract implemented; hosted migration recorded. | CI/schema contract only. PDF remains separate OS-222 gate. |
| OS-222 | PDF export remains intentionally unavailable pending WIRD-009/010 acceptance and owner scope approval. | NOT SHIPPED / OWNER GATED; retain safe “قريبًا” state. |
| OS-223 | Existing Nusuk/Wird UI retained; closed-by-default forms and responsive navigation checks passed; crowded plan editor remains a page; canonical admin plans source remains dynamic. | No authenticated production admin price/package edit was performed. No prices or billing values changed. |
| OS-224 | Contest draft/publish/close/cancel lifecycle, role-scoped review and student-safe note masking implemented; hosted migration recorded; disposable PostgreSQL lifecycle/RLS checks passed. | No authenticated production contest session or cross-role live isolation test. |
| OS-225 | Session during/after detail and per-student assessment/homework states implemented; exact-head 390px student/teacher/admin lesson journeys passed. | CI fixture only. Licensed word-level Mushaf remains gated; no authenticated production role session claimed. |

### Authenticated 390px login proof boundary

Run 49710340706 completed SUCCESS as a workflow, but its authenticated student/teacher/admin 390px step and authenticated desktop role matrix were explicitly SKIPPED. Artifact `live-filled-demo-390` ID `16958458785` contains `preflight.json` with:

- `status=blocked_owner_secrets`
- `authenticatedVerification=not_run`
- origin `https://wirdacademy.pages.dev`, viewport 390, login page width/body width/document width all 390
- missing names: `LIVE_DEMO_STUDENT_EMAIL`, `LIVE_DEMO_STUDENT_PASSWORD`, `LIVE_DEMO_TEACHER_EMAIL`, `LIVE_DEMO_TEACHER_PASSWORD`, `LIVE_DEMO_ADMIN_EMAIL`, `LIVE_DEMO_ADMIN_PASSWORD`.

This proves the workflow's preflight gate was blocked by the six absent owner-managed Actions secrets. It does not prove successful logins, nor prove that no other production auth issue would appear after secrets are configured. No credentials, accounts, sessions or passwords were fabricated or changed.

### Remaining owner gates / honest closeout

- #36 remains OPEN pending the canonical Ous task update and owner-controlled authenticated live role verification. The 124-entry locale/theme artifact is local seeded-preview evidence: 62 AR + 62 EN, student 40 / teacher 32 / admin 52, 62 light + 62 dark, zero runtime errors, zero metric failures, correct root lang/dir, no overflow/open forms. The 42 English captures with Arabic text were inspected/classified as dynamic identities, group names, Quranic learning content and user-entered notes/homework; the mixed-language homework string is user-entered content, not a static control/label. Public live homepage checks are separate and passed.
- #52 remains OPEN pending owner-configured `OS207_WORKER_SECRET`, an authorized live Worker invocation/retry trace, two independent authenticated devices/sessions, and live normalized-data/storage isolation proof. The exact-head database CI pass does not close these runtime gates.
- Ous task records / complete 67-task and 10-group breakdown were not discoverable in the connected Notion workspace search. No Ous statuses are guessed or changed.
- No production Supabase secrets, data, migrations or Edge Function settings were changed by this verification. Automatic Pages deployment remains enabled.


## PR #189 / main post-deploy verification addendum — 2026-12-16

- PR #189 is merged to main at `3b9a43063d4bb810b7597f3805cac819ac4bfd3a`.
- Automatic Pages hook run `49748623788` accepted the build trigger. The trigger receipt is not the deployed-release proof.
- Main post-merge run `49748623860` passed the public homepage 390px Arabic/English check but failed the exact bundle + actual admin Bottom Sheet scroll step: expected `/assets/index-CW_6mVRy.js`, observed `/assets/index-CgkkIuAZ.js`.
- OS-223 remains OPEN pending exact bundle parity and positive internal `scrollTop` evidence while the mobile bottom navigation remains visible/hit-testable.
- Authenticated live role verification remains `not_run` until the six named `LIVE_DEMO_*` secrets are configured. `OS207_WORKER_SECRET` remains a separate secure runtime prerequisite.
- Do not report OS-209..OS-225 as all closed from CI or public-home evidence. Keep each remaining authenticated/live/corpus acceptance boundary explicit.

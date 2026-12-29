# Post-#502 live readiness and next defect audit — 2026-12-30

## Scope and exact main deployment

- PR #502 merged after Boss exact-head PASS into `main` at `14a64aeec33952ace42dab8622c0bb94e1c09bb6`.
- Live origin: `https://wirdacademy.pages.dev`; production `version.json` and HTML marker both report `14a64aeec33952ace42dab8622c0bb94e1c09bb6`.
- Exact deployed entry bundle: `/assets/index-Gswb5MP2.js`, HTTP 200.
- Main TypeScript build run [52628587831](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52628587831) completed SUCCESS. All 50 steps completed successfully, including `npm run build`, `npm run check`, the full student/teacher/admin journey, live 390px Arabic/English homepage/login smoke, the public assessment Bottom Sheet check, and the teacher-calendar metadata audit.
- Independent production read-only verification is run [52630092543](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092543), job `162866820536`, SUCCESS. It verified the exact main SHA, Home and `/login` at 390px and 1440px, and the entry bundle above.
- Production dynamic admin-managed plans were observed read-only at both 390px and 1440px: 8 sessions / $40, 12 / $55, 16 / $70. The three quick-access role buttons were observed only; no clicks or authentication. `rawBackendError=false`, `consoleErrors=[]`, `runtimeErrors=[]`, `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`. Public plan RPC calls were read-only. `strictConsoleErrors=false`; this report does not claim strict-console verification.
- Main live 390px smoke output also confirmed Arabic RTL and English LTR with document/scroll widths of 390px and the login heading visible. The production landing was not changed.

## Failed post-merge check diagnosis

- Initial live-readiness run [52628625928](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52628625928), job `162861021186`, failed at the 390px public smoke. Full logs show HTTP 200 from `/login`, followed by a 30-second timeout waiting for `.login-card` in `apps/web/scripts/live-home-390.mjs`. It did not fail the public assessment Bottom Sheet assertion.
- A later main build on the same exact deployed SHA, run `52628587831`, passed `LIVE 390 PROOF`, the login route, and the public assessment Bottom Sheet check. The exact-production QA run `52630092543` independently passed Home/Login at 390px and 1440px. This establishes an intermittent test-harness hydration race, not a reproducible production login defect.
- The bounded harness correction waits for a visible React root after navigating to `/login` before querying `.login-card`, with a 20-second explicit bound. A contract test asserts the root wait precedes the form selector. No production component, login UI, pricing or landing file was changed.
- The current candidate-preview build also passed the live-home smoke and public assessment Bottom Sheet step on the PR merge preview. No production identity, authentication, session injection, or write was used.

## English demo session-title preview proof

- The candidate preview run [52630092399](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092399), build job `162865932875`, completed SUCCESS (50/50 steps). Its Playwright teacher-calendar metadata check used the local demo fixture at 390px and changed the locale to English.
- Exact log: `PASS English seeded demo session titles: Daily wird recitation & review | Aal-Imran memorization`. Arabic fallback, English fallback, English dark mode, and locale switching also passed. The preview's expected/observed build marker was `f08c62f140604f8e629a899eb2802e143e94ccd2`; this is candidate-preview evidence, not authenticated production evidence.
- The preview contract test for seeded English demo titles passed. The two rendered English titles correspond to the Arabic demo sessions `تسميع ومراجعة الورد اليومي` and `حفظ سورة آل عمران`.

## Exact-head candidate validation

Code head tested: `302b98b16e562e02c2a0341ee633fc5a0b7a0404`.

- Push TypeScript build [52630080704](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630080704): SUCCESS.
- PR TypeScript build [52630092399](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092399): SUCCESS.
- OS-213..215 Live Mushaf validation [52630092523](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092523): SUCCESS.
- Live production role/Mushaf verification [52630092543](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092543): SUCCESS.
- PR body change-claim guard [52630092403](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092403): SUCCESS.
- GitGuardian Security Checks: SUCCESS.
- Boss verdict bootstrap [52630092405](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092405) is fail-closed awaiting a trusted Boss verdict; publish/refresh jobs are SKIPPED until that verdict. This is the intended merge gate, not a PASS.
- Candidate visual artifacts and digests:
  - [Responsive profile visual proof — artifact 18191901140](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092399/artifacts/18191901140), SHA-256 `aab4de44d6dd459909b34e1ccd6313832aa57250ad41323b34dccd7394636373`.
  - [Candidate public readiness 390/1440 — artifact 18189564344](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092543/artifacts/18189564344), SHA-256 `6a1790c2ef701069a2883a3de98f775671d6d8a143fd06c5d237856121bf3478`.
  - [Candidate public price freshness — artifact 18190583562](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092543/artifacts/18190583562), SHA-256 `7ab23a116f02e502feae26baeced1647a33386198216100eaec02bf5613493f8`.
  - [Live production role/Mushaf — artifact 18191990043](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092543/artifacts/18191990043), SHA-256 `5710a402da58c8a23bc4157e6ea85c642d80132621e4e9c21f3671a81edf2623`.
  - [Nusuk parity diagnostics — artifact 18191242682](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092543/artifacts/18191242682), SHA-256 `df8e1ea83901458fa97b9be41fdf1535e2d13446ff703a2ccab9cf0d87bfa446`.

## Evidence-ledger reconciliation and owner dependencies

- The evidence ledger remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. No row was promoted by preview fixtures or public read-only checks.
- PARTIAL #06 and #07 still require raw internal Nusuk 390px source/provenance and owner sign-off; #11 still requires an owner-approved non-production upload target. PARTIAL #14/#28 still lack natural authenticated backend loading/empty/error proof; #17 still lacks an owner-assigned real teacher waiting session; #18 still lacks a real owner-designated postponement lifecycle and explicit write approval.
- BLOCKED #16 still lacks an owner-approved independent Mushaf session identifier; #25 still awaits the owner's permissions/API/RLS decision.
- No QA identity was created or reused. No production login, upload, session, postponement, write, delete, cleanup, or Supabase mutation occurred.
- Nusuk remains `not_signed_off`; no raw internal 390px parity sign-off or owner approval was fabricated. #200 remains deferred and untouched. Landing, admin-managed pricing, and Bottom Sheet product surfaces were not changed.

## Merge gate

PR #503 remains Draft/open/unmerged. No merge, main push, branch deletion, or follow-on PR is authorized until Boss records trusted PASS on the final exact PR head.

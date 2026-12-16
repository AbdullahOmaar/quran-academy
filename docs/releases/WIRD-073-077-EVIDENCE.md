# WIRD-073..077 — evidence ledger

PR: #205  
Branch: `feat/wird-073-077-modular-i18n-visual-governance-2026-12-16`  
Base: `89d13ed709e52d52f11662c1d3515d685be16dcd`  
Exact tested implementation head: `6a12ae27ce115acbec429a9f71a9cdf6f9032d1b`  
OS reference: `P-3A-12` — canonical record URL not confirmed; do not substitute another OS project.

| ID | Implementation evidence | Tested | Merged | Deployed | Live verified | Accepted / open reason |
|---|---|---|---|---|---|---|
| WIRD-073 | Six ordered CSS modules; `PublicSiteSections.tsx` (10,787 B), `session-utils.ts` (11,089 B), `timezone.ts` (2,521 B), `persisted-state.ts`, `sync-learning.ts` (16,574 B), and `sync-public.ts` (9,735 B) are focused modules. Exact source report: App.tsx 295,970→272,515 B (-23,455 B / 7.9%); sync.tsx 125,924→114,132 B (-11,792 B / 9.4%); styles.css 136,789→304 B (-136,485 B / 99.8%). Largest CSS module 38,203 B. Existing API remains behind the sync facade. | Exact-head build/check and source-size gate passed in run #1902; responsive and role journeys passed. | pending | pending | pending | IMPLEMENTED + TESTED. OPEN only for further optional decomposition; no behavior, schema, migration or RLS changes in this extraction. |
| WIRD-074 | Typed TranslationKey union; Arabic/English dictionaries exactly match (102 keys); missing/extra-key negative tests; test-only qps vowel-expansion helper; shared Intl date/number/currency formatters and locale-aware assertions. | Exact-head `npm run check` passed; AR/EN RTL/LTR + light/dark role-route matrix passed at 390px. | pending | pending | pending | OPEN: qps is unit-tested/test-only but a browser-rendered qps screenshot is not yet attached; do not expose qps as a production language. |
| WIRD-075 | 360/390/768/1440 screenshots for student/teacher/admin; Arabic/English and light/dark matrix; 390px Bottom Sheet, PWA/offline, axe-core and 12px audit; deliberate 391px-at-390px overflow negative test. | Exact-head browser run #1902 passed all 36 steps with no Skipped steps; 390px axe summary has zero violations/small-text failures; Bottom Sheet geometry/scroll proof passed. Artifact contains 111+ screenshots and JSON evidence. | pending | pending | PR fixture verified; production bundle remains pre-merge | IMPLEMENTED + TESTED. Post-deploy exact-main screenshots remain pending. |
| WIRD-076 | Root/app READMEs updated; demo passwords and named demo accounts removed from public docs; obsolete wallet/PR-freeze instructions removed; source-of-truth guidance retained. | GitGuardian Security Checks SUCCESS: no secrets detected across 120 commits; source search found no secret-value matches. | pending | pending | pending | IMPLEMENTED + TESTED. Keep owner-managed values out of code and documentation. |
| WIRD-077 | Release template and lifecycle evidence ledger added. Exact tested code head: `6a12ae27ce115acbec429a9f71a9cdf6f9032d1b`; PR #205. Build run #1902 / ID `49891324479`; validate run #661 / ID `49891324338`; GitGuardian SUCCESS. Artifact `responsive-profile-visual-proof` ID `17043647205` (33,961,051 B): https://github.com/AbdullahOmaar/quran-academy/actions/runs/49891324479/artifacts/17043647205. Expected production entry bundle from this build: `/assets/index-6qJ6v1Kv.js`. Pre-merge live homepage check returned HTTP 200 at 390px in AR/EN, but correctly observed the old main bundle `index-B7HBXtYG.js`; PR preview Bottom Sheet proof is explicitly fixture-only. | Build + validate + GitGuardian SUCCESS; 36/36 build job steps completed successfully, zero Skipped. | pending | pending | Pre-merge live 390 AR/EN passed against old main; new bundle and exact-main Bottom Sheet verification pending post-merge | OPEN until main deploy publishes `index-6qJ6v1Kv.js`, post-deploy 390px readback is captured, and canonical OS P-3A-12 URL is confirmed. |

## BLOCKED-OWNER
- `LIVE_DEMO_*` six secrets: authenticated live role journeys; fixture-only fallback remains explicitly labelled.
- `OS207_WORKER_SECRET`: worker operations; no secret or DB write invented.
- WIRD-061 payment gateway: no provider selected or fabricated.
- WIRD-062 certificate wording/signature: no content/signature invented.
- WIRD-071 monitoring provider: safe allowlisted local monitoring foundation only; no paid provider selected.
- Canonical OS P-3A-12 record URL: must be supplied/resolved before attaching a link.
- Local font license/source: do not self-host unlicensed fonts.

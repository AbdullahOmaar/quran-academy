# WIRD-073..077 — evidence ledger

Implementation PRs: #205 and #210  
Evidence follow-up: WIRD-088 browser proof for the WIRD-074 test-only qps locale  
Latest verified main release: #218 / `33515a6d6a79903ec9fbdf3078d1a46bddde64ad`  
Canonical OS reference: `P-3A-12` — record URL not confirmed; do not substitute another OS project.

## Latest release evidence

- PR #218 merged to main as `33515a6d6a79903ec9fbdf3078d1a46bddde64ad`.
- Cloudflare Pages deployment `d9840b17-26bb-47be-bdaf-52c61a775a29` completed with production deploy status `success` on that exact merge SHA.
- Live site: https://wirdacademy.pages.dev
- Deployed bundle: `/assets/index-3TchoOX2.js`.
- Post-deploy live workflow [49977574446](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49977574446) passed bundle parity, public Arabic/English 390px homepage, desktop English 1440px homepage and demo-fixture Bottom Sheet geometry.
- Live authenticated role routes remain BLOCKED-OWNER because all six `LIVE_DEMO_*` secrets are absent. The demo-fixture screenshots are not authenticated production proof.

| ID | Implementation evidence | Tested | Merged | Deployed | Live verified | Accepted / open reason |
|---|---|---|---|---|---|---|
| WIRD-073 | Six ordered CSS modules; `PublicSiteSections.tsx`, `session-utils.ts`, `timezone.ts`, `persisted-state.ts`, `sync-learning.ts` and `sync-public.ts` are focused modules. App/sync/CSS extraction remains behind compatibility APIs. | Exact-head build/check, source-size gate, responsive and role journeys passed on the original implementation heads. | #205 and #210 merged. | Present on main release #218. | Current main release is live; 390px public/fixture evidence passed. | IMPLEMENTED + TESTED + MERGED + DEPLOYED. Further decomposition is optional and remains open only when a concrete measured seam is found. |
| WIRD-074 | Typed TranslationKey union; Arabic/English dictionaries match (102 keys); missing/extra-key negative tests; test-only qps vowel-expansion helper; shared Intl date/number/currency formatters. WIRD-088 adds an isolated browser-only qps preview without changing production Language. | Existing unit/key-parity checks passed. WIRD-088 390px/1440px browser screenshots and exact-head artifact are pending this PR's final CI. | Base localization work merged in #205; WIRD-088 proof PR pending. | No qps route is deployed or exposed in production. | No production qps surface; that is intentional. | OPEN until WIRD-088 browser proof passes and is attached. qps must remain test-only and absent from the production selector/storage. |
| WIRD-075 | 360/390/768/1440 screenshots for student/teacher/admin; Arabic/English and light/dark matrix; 390px Bottom Sheet, PWA/offline, axe-core and 12px audit; deliberate 391px-at-390px overflow negative test. | Exact-head browser matrix and 390px Bottom Sheet geometry passed on the implementation batch. #218 also passed the 390px role fixture matrix and 1440px desktop role matrix. | #205 merged. | Present on main release #218. | Public Arabic/English 390px and desktop English 1440px verified live; deployed Bottom Sheet proof is explicitly demo-fixture visual only. | IMPLEMENTED + TESTED + MERGED + DEPLOYED. Authenticated production roles remain BLOCKED-OWNER. |
| WIRD-076 | Root/app READMEs updated; demo passwords and named demo accounts removed from public docs; obsolete wallet/PR-freeze instructions removed; source-of-truth guidance retained. | GitGuardian Security Checks passed on the implementation batch; subsequent #218 exact-head GitGuardian also passed. | #205 merged. | Present on main release #218. | Public docs are source-controlled; no owner secrets are published. | IMPLEMENTED + TESTED + MERGED + DEPLOYED. Continue keeping owner-managed values out of code and documentation. |
| WIRD-077 | Release template and lifecycle evidence ledger added. This ledger now records the #218 merge SHA, Cloudflare deployment ID, exact bundle and live verification workflow. | Build/validate/GitGuardian and browser evidence were observed on the referenced exact heads; release facts were read back from GitHub and Cloudflare. | #205 merged; this ledger update is part of WIRD-088. | #218 main release deployed successfully. | Live bundle parity and public 390px checks passed in workflow 49977574446. | OPEN only for the canonical OS P-3A-12 record URL; keep that owner/source lookup BLOCKED-OWNER rather than attaching an unrelated project. |

## WIRD-088 — qps browser proof

- Existing `Language` remains exactly `'ar' | 'en'`; `TestLanguage` remains a separate type containing `qps`.
- The new `qps-preview.html` and `qps-preview.tsx` are an isolated Vite development entry and are not imported by the production application.
- The browser script starts a separate local Vite dev server, renders every English dictionary key through `translateTestLocale('qps', key)`, checks bracketed output and no horizontal overflow at 390px and 1440px, and saves screenshots plus JSON.
- The workflow checks that `dist/qps-preview.html` is absent from the production build and uploads `qps-locale-browser` artifacts.
- Exact-head CI result and artifact URL are added only after the WIRD-088 workflow completes. Until then, WIRD-074 remains OPEN.

## BLOCKED-OWNER

- Six `LIVE_DEMO_*` secrets: authenticated live student/teacher/admin role journeys.
- `OS207_WORKER_SECRET`: Worker operations, real two-device sync and retry proof.
- G1, #36 and #52: no closure without real Worker execution, two-device synchronization and retry evidence.
- Quran Hafs source/version/riwayah/license and text activation.
- WIRD-048/050/051 owner decisions.
- WIRD-061 payment gateway and financial policy.
- WIRD-062 certificate legal wording, signer and signature.
- WIRD-071 monitoring provider, endpoint, retention and cost.
- Dynamic package/price activation remains admin-managed and owner-controlled; no hardcoded values or price changes.
- Canonical OS P-3A-12 record URL: unresolved; do not substitute another OS project.
- PR #200: strictly out of scope and untouched.
- Licensed local Arabic font source remains unapproved; do not self-host an unlicensed font.

## Release rules

- A merge is not the same as a deployment or live verification.
- Fixture/browser evidence is not authenticated production proof.
- Skipped required checks are not passed.
- Automatic Cloudflare Pages deployment remains enabled.
- No Supabase hosted schema, RLS, auth, storage or customer data changes are included in WIRD-088.

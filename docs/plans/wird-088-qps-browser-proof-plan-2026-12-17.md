# WIRD-088 — test-only pseudo-locale browser proof and release evidence closure

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Base: `main` at `33515a6d6a79903ec9fbdf3078d1a46bddde64ad`
Branch: `test/wird-088-pseudo-locale-browser-proof`
Status: pre-implementation audit and acceptance plan. This plan is committed before source/test changes.

## Audit findings

1. `apps/web/src/i18n.ts` already exposes a strict production `Language = 'ar' | 'en'`, a separate test-only `TestLanguage = Language | 'qps'`, and `translateTestLocale` that expands English vowels inside brackets.
2. `formatters.test.mjs` covers the shared Intl date, number and currency helpers for Arabic and English.
3. The WIRD-073..077 evidence ledger explicitly leaves WIRD-074 open only because the qps pseudo-locale has unit coverage but no browser-rendered screenshot/evidence. It also says qps must never be exposed as a production language.
4. Existing `visual-layout.mjs` already covers student, teacher and admin at 360/390/768/1440, including English/light/dark screenshots and document-width overflow assertions. Do not duplicate or weaken that matrix.
5. PR #218 / WIRD-087 is merged as `33515a6d6a79903ec9fbdf3078d1a46bddde64ad`. Automatic Pages deployment `d9840b17-26bb-47be-bdaf-52c61a775a29` succeeded on that exact SHA. Post-deploy workflow `49977574446` passed: bundle parity, public homepage Arabic/English at 390px, desktop English homepage and deployed demo-fixture Bottom Sheet geometry. Authenticated production role routes remain BLOCKED-OWNER because the six LIVE_DEMO_* secrets are absent.
6. No WIRD-088 issue or task entry exists in the repository task docs/issues. This plan defines WIRD-088 as the concrete, non-owner-blocked acceptance gap left by WIRD-074; it does not claim an existing task record was found.

## Scope

1. Add a separate test-only Vite HTML/React entry for the qps pseudo-locale. It must render the actual `translateTestLocale('qps', key)` output from the typed production dictionary without changing the production `Language` union, language selector, normal route tree or persisted language values.
2. Add a Playwright browser script that starts a local Vite dev server, visits the test-only entry and verifies every dictionary key renders a bracketed expanded string. Capture screenshots at 390px and 1440px; assert no horizontal overflow, no missing keys and no browser runtime errors.
3. Add a negative/guard contract proving qps remains test-only and is not a selectable/persisted production language. Ensure the extra preview HTML is not emitted into the production `dist` build.
4. Wire the browser proof and its syntax check into the existing exact-head GitHub Actions build. Reuse existing Playwright dependencies and artifact conventions; do not replace the existing role matrix.
5. Update the WIRD-073..077 evidence ledger with the verified #218 merge/deploy/live results and close WIRD-074 only after the qps browser artifact is uploaded. Keep WIRD-073's optional further decomposition and WIRD-077's canonical OS record URL explicitly open/BLOCKED-OWNER as appropriate.
6. Update the WIRD-087 evidence document with the merge SHA, Cloudflare deployment ID, exact live bundle parity and 390px public/Bottom Sheet results. Keep authenticated live student/teacher/admin proof BLOCKED-OWNER.

## Expected files

- `apps/web/qps-preview.html`
- `apps/web/src/qps-preview.tsx`
- `apps/web/scripts/qps-locale-browser.mjs`
- `apps/web/scripts/wird-088-qps-preview-contract.test.mjs`
- `apps/web/package.json`
- `.github/workflows/typescript-build.yml`
- `docs/releases/WIRD-073-077-EVIDENCE.md`
- `docs/evidence/wird-087-academy-local-workspace-evidence-2026-12-17.md`
- `docs/plans/wird-088-qps-browser-proof-plan-2026-12-17.md` (this plan)

## Acceptance

1. Plan/audit commit exists before any implementation changes.
2. Pure contract verifies the test-only type/preview separation and that qps is absent from production language options.
3. Browser proof renders every translation key in qps at 390px and 1440px, with zero missing labels, zero overflow and zero page errors; screenshots and JSON summary are uploaded.
4. Production build output does not contain the qps preview entry.
5. Exact-head `npm run check`, `npm run build`, Validate and GitGuardian all succeed; all applicable browser checks complete without Skipped required steps.
6. Merge only after exact-head CI is green. Automatic Pages deployment remains enabled. Verify the exact merge SHA's production deployment and post-deploy live 390px workflow before closing the batch.

## Explicit exclusions / BLOCKED-OWNER

- Six `LIVE_DEMO_*` secrets and `OS207_WORKER_SECRET` are not read, created, changed or guessed.
- No Worker/G1/#36/#52 closure without real Worker execution, two-device sync and retry evidence.
- Hafs source/license/text activation remains BLOCKED-OWNER.
- WIRD-048/050/051 decisions, WIRD-061 payment, WIRD-062 certificate wording/signature, WIRD-071 monitoring and package price activation remain BLOCKED-OWNER.
- No pricing changes; admin-managed dynamic packages remain the source of truth.
- PR #200 is untouched.
- No Supabase hosted data, schema, migration, RLS or account changes.
- No production UI redesign; Nusk remains the reference. Existing compact forms remain Bottom Sheets above persistent navigation with internal scroll; crowded forms remain dedicated pages.
- Automatic Cloudflare Pages deployment must not be disabled.

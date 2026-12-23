# WIRD-14 — Learning-state matrix plan (390px)

## Goal
Close one bounded evidence gap inside partial item **14 — learning states**: capture explicit loading, empty and error presentation for Student, Teacher and Admin in Arabic/English direction and light/dark theme at 390×844. This is a local-preview evidence run, not production-live evidence and not a claim that the whole item 14 is closed. The remaining long-page/focused-route audit stays open.

## Baseline
- Repository: `AbdullahOmaar/quran-academy`
- Main/base: `e691cd7fc8ccb350428f1f326493d96980db2caf` (after merged #357)
- One active branch only: `evidence/wird-14-learning-state-matrix-390-2026-12-23`
- Existing implementation: `LearningModulesPage.tsx` uses independent `Promise.allSettled` sources, a top-level loading status, a polite partial-load error with retry, and section-level empty messages. `LearningLoopPanel.tsx` has its own independent problem state. Reuse the existing role shell, WirdEmpty/alert/status patterns and Nusuk-derived tokens; do not create a parallel product UI.

## Planned files
1. `apps/web/scripts/wird-14-learning-state-matrix-390.mjs` — Playwright-only deterministic non-persistent local fixture; sign in through the three local quick-access roles, open each existing `/<role>/learning` route, render a clearly identified test-state panel with the actual app shell behind it, and capture six 390×844 screenshots (one per role × theme, each showing loading/empty/error).
2. `apps/web/scripts/wird-14-learning-state-matrix-contract.test.mjs` — source contracts for the real loading state, partial-source resilience, retryable error, and per-section empty states; verify role routes and no production writes.
3. `apps/web/package.json` — include the contract test in `npm run check`.
4. `.github/workflows/typescript-build.yml` — run the local matrix after local preview and upload its evidence folder with the existing visual artifact.
5. This plan document and a concise evidence summary only; no product source/runtime changes.

## Validation / acceptance
- 3 roles × 2 themes × 3 states = 18 documented combinations.
- Six screenshots at 390×844 plus `summary.json` carrying source origin, exact commit SHA, role/theme/state, and explicit `local-preview-fixture` classification.
- Contract tests prove the underlying LearningModulesPage's actual loading, partial-success, error/retry and empty branches.
- `npm run build`, `npm run check`, and exact-head CI all pass; matrix step and artifact upload succeed.
- No production authentication, Supabase requests, writes/deletes, session creation, price/package edits, environment changes, or live-production-qa activation.
- Do not claim this closes the entire #14 while long-page/focused-route evidence remains missing; keep the controlling 16 proven / 10 partial / 3 blocked counts unchanged until the owner map is reconciled.
- Nusuk stays `not_signed_off`; no redesign from scratch; use existing Nusuk/Wird shell and visual tokens. No Bottom Sheet or package-price changes. PR #200 remains untouched.

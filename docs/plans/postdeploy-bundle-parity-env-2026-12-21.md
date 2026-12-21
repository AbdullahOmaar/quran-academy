# Post-deploy bundle parity repair — 21 Dec 2026

## Verified starting state
- PR #320 is merged and closed at `027833422a5d91e920f77845891058c966ee87f7`.
- Cloudflare Pages deployed that exact commit successfully; automatic production deployments remain enabled on `main`.
- Post-deploy workflow `Live filled demo 390px verification` run `50843501722` failed only at the step named **Compare live production bundle with the exact deployed commit**.
- Exact diagnostic from `verify-live-bundle.mjs`: local build expected `/assets/index-BDI0ipS4.js`; production served `/assets/index-BtoDlf28.js` (HTTP 200); local counterpart for the production asset did not exist.
- Cloudflare Pages production environment explicitly has `VITE_ACADEMY_DEMO_MODE=true`, `VITE_ACADEMY_DEMO_ACCESS=true`, and `VITE_ACADEMY_QUICK_ACCESS=true`. The parity-build step in `.github/workflows/live-filled-demo-390.yml` supplied none of these, so Vite defaulted all three injected constants to false in the local parity build. This explains the different bundle fingerprint; it is not evidence of a stale deployment.
- The downstream `Live production role and Mushaf verification` run `50843768249` was skipped because its upstream live-filled workflow failed.
- The same post-deploy run explicitly recorded `BLOCKED-OWNER — LIVE_DEMO_POSTPONEMENT_SESSION_ID`; do not guess or mutate a customer session.

## Plan (before implementation)
1. Keep this repair on one new branch from the merged #320 commit; do not amend or reopen #320.
2. Make the exact-commit parity build mirror the three explicit, non-secret Cloudflare production flags. This is only a local CI reproduction; it does not change Cloudflare configuration or turn demo mode on for every production build.
3. Add a regression assertion to the existing contract test so future workflow edits cannot omit any of the three build flags.
4. Add this branch to the existing PR live-QA allowlist so the same live role/Mushaf and Nusuk checks can run before merge.
5. Run normal validation/build/PR live QA on one exact head. Do not rerun a failed head blindly; inspect named step logs and fix only a reproduced cause.
6. Merge only if all required checks are green on the same head. Then let automatic Pages deployment run and confirm the exact SHA, bundle path/content parity, public /login quick-access buttons (all three), real authenticated roles/Mushaf, and plans. The post-deploy workflow must run with `VERIFY_LIVE_QUICK_ACCESS=true`.
7. Preserve `LIVE_DEMO_POSTPONEMENT_SESSION_ID` as `BLOCKED-OWNER` until the owner provides the designated disposable session. No schema, Supabase data, secrets, credentials, or deployment settings are changed.

## Scope boundaries
- No application UI redesign; Nusuk remains the ready-made UI/UX reference.
- Existing Bottom Sheet and navigation rules remain untouched.
- Admin-managed package data and prices remain untouched.
- No check is removed, weakened, skipped, or given a broader retry budget.

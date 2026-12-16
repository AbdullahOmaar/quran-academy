# OS-223 live Bottom Sheet hit-test — execution plan (2026-12-16)

**Repository:** `AbdullahOmaar/quran-academy`
**Baseline:** `ff1c2df9cbd6cf423485a26ecbde09bb5a2b20ae`
**Branch:** `feat/os-223-live-sheet-hit-test-2026-12-16` (one branch through fix, validation, merge and deployment)
**Reference:** existing Nusuk/Wird UI and the shared Bottom Sheet contract. No redesign.

## Verified production failure

The exact main deployment `ff1c2df9cbd6cf423485a26ecbde09bb5a2b20ae` is live at `https://wirdacademy.pages.dev` with byte-identical bundle `/assets/index-o9Bb1Xpr.js` (SHA-256 `b821a03173cd5f6a76fe1079fd0fbbcd1f60c0a11389af9e014b7ff2b3fcced3`).

The live admin notification Bottom Sheet at 390×844 has a scrollable form (`scrollHeight=800`, `clientHeight=611`, `scrollTop=189`) and the sheet bottom aligns with the navigation top (~776px), but hit-testing at the navigation center does not resolve to the navigation after internal scroll. This blocks OS-223 closeout.

## Diagnostic sequence — before CSS/React changes

1. Extend the existing Playwright evidence to capture `elementsFromPoint` at the bottom-nav center before scroll, after scrolling the sheet to the bottom, and after resetting scroll.
2. Record hit-element ancestry, nav class/ARIA state, computed `position`, `z-index`, `pointer-events`, `transform`, `opacity`, `visibility`, and the nav/sheet/form/backdrop rectangles.
3. Reconcile the evidence against `FormPresentationPolicy` in `apps/web/src/main.tsx`, the mobile nav scroll state in `apps/web/src/App.tsx`, and the final override in `apps/web/src/bottom-sheet-standard.css`.
4. Identify whether the blocking hit target is the sheet, backdrop, route/app stacking context, hidden-nav state, or a test timing race. Do not increase z-index or weaken the assertion without this evidence.

## Bounded implementation scope

- Likely files: `apps/web/src/bottom-sheet-standard.css`, `apps/web/src/App.tsx` only if the measured nav state requires it, and `apps/web/scripts/live-home-390.mjs` for reproducible diagnostic/evidence.
- Keep ordinary forms closed by default and full-width; the sheet starts at the top edge of the persistent bottom nav and scrolls internally.
- The bottom nav must remain visible, pointer-interactive and hit-testable before, during and after internal form scrolling.
- Crowded forms retain the dedicated full-page presentation.
- Preserve Nusuk/Wird tokens, spacing and component language. No redesign or unrelated changes.
- Do not change plan prices, package values, billing or payment settings. Dynamic admin-managed pricing remains untouched.
- No production data writes, credentials, secrets, or external notifications.

## Acceptance

1. Focused Bottom Sheet contract tests pass.
2. Exact 390px deployed-admin Playwright evidence proves positive internal `scrollTop` and bottom-nav hit-testing before/after scroll, with nav visible and the sheet ending above it.
3. Build, `npm run check`, full exact-head CI, GitGuardian and required DB/schema gates pass.
4. PR merges FIFO; automatic Cloudflare Pages deployment succeeds.
5. Re-run exact bundle byte parity and the same live 390px admin sheet hit-test on `wirdacademy.pages.dev` before marking OS-223 complete.

## Explicit boundaries

- This plan addresses OS-223 only; it does not claim OS-209..OS-225 are all closed.
- Authenticated student/teacher/admin production verification remains blocked until the six owner-managed `LIVE_DEMO_*` GitHub Actions secrets are configured. Do not ask for secret values in chat.
- OS-207 live Worker/two-device evidence remains separately gated by `OS207_WORKER_SECRET`.
- The next WIRD roadmap batch is not started until the OS-209..OS-225 ledger has been reconciled with actual live evidence and blockers.


## Additional CI finding — preserve the production bundle identity

The main-push TypeScript workflow records `LIVE_EXPECTED_BUNDLE` before rebuilding `dist/` with `VITE_ACADEMY_DEMO_MODE=true` for browser fixtures. The live admin-sheet script previously reread `dist/index.html` after that fixture rebuild, so it waited for a demo-only hashed bundle that could never appear on the production domain. The verifier now prefers the workflow-captured `LIVE_EXPECTED_BUNDLE` and falls back to `dist/index.html` only in the post-deploy workflow, which builds the exact production commit and does not replace it with the demo fixture.

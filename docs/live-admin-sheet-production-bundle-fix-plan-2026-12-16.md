# Live admin Bottom Sheet bundle-verification correction — execution plan

Date: 2026-12-16
Repository: `AbdullahOmaar/quran-academy`
Branch: `fix/live-admin-sheet-production-bundle-2026-12-16`
Base: `ff1c2df9cbd6cf423485a26ecbde09bb5a2b20ae` (PR #191 merge)

## Goal

Make the post-deploy 390px admin Bottom Sheet verifier compare the deployed Pages alias against the exact production bundle built by the same workflow, not against the later demo-fixture build.

## Root-cause finding from source inspection

The TypeScript workflow records the production bundle path from the production-configured build into `LIVE_EXPECTED_BUNDLE` before building the demo fixture. Later, the demo fixture build overwrites `apps/web/dist/index.html`. The live sheet verifier currently reads that overwritten `dist/index.html` and derives its expected bundle from it. The fixture build does not receive the same full set of production Vite environment variables as the Pages build, so it can produce a different asset name. This can make the live check wait for a bundle that was never deployed.

The current post-merge workflow run `49770309169` is still executing step 22; its final result will be retained as independent confirmation. Cloudflare already reports production deployment `88d7b427-4d27-4c07-87df-4b5dac678d28` successful for main commit `ff1c2df9cbd6cf423485a26ecbde09bb5a2b20ae`, with entry asset `/assets/index-o9Bb1Xpr.js`.

## Files

1. `apps/web/scripts/live-home-390.mjs`
   - Prefer `process.env.LIVE_EXPECTED_BUNDLE` as the expected path.
   - Retain the current dist-derived path only as a fallback for manual/local invocations where the workflow variable is absent.
   - Keep the exact-bundle wait, production origin, and positive internal-scroll/nav hit-test assertions unchanged.

2. `apps/web/scripts/bottom-sheet-contract.test.mjs`
   - Add a regression assertion that the live verifier prefers the recorded production bundle environment variable and only falls back to the current dist entry when it is absent.

3. This plan document.

No UI component, pricing, plan/package value, database schema/data, secret, account, auth state, or production content is in scope.

## Checks

- Focused source-contract assertion for the expected-bundle precedence.
- `npm run build`.
- Full `npm run check`.
- Existing 390px Bottom Sheet geometry and internal-scroll contract checks.
- Exact-head GitHub Actions workflow, including the post-deploy 390px live Bottom Sheet step.

## Acceptance

- On the exact main build, the live verifier waits for the production-configured bundle recorded before the demo fixture build.
- The live 390px sheet has positive internal `scrollTop`, ends at the top edge of the still-visible bottom navigation, and the navigation remains hit-testable after scrolling.
- Automatic Cloudflare Pages deployment succeeds for the merged SHA; post-deploy workflow is green.
- No unrelated product behavior or financial data changes.

## Execution boundary

One branch and one PR until merge and closure. Do not weaken or skip the live verification. Do not claim deployment parity from the Cloudflare trigger receipt alone.

# Live student / teacher / admin role sweep — 2026-12-18

## Scope and rules
- Canonical repository: `AbdullahOmaar/quran-academy`.
- Base: `e2479bb300209614506603ed37da5c66f82b6f98` (PR #257).
- Production: `https://wirdacademy.pages.dev`.
- One branch / one writer: `audit/role-live-sweep-2026-12-18`.
- PR #200 is strictly out of scope; do not inspect, edit, close, merge, or otherwise change it.
- Preserve the existing Wird UI and Nusuk-derived interaction patterns; no redesign from scratch.
- No production data mutations during audit.
- Quran cross-device synchronization is unproven and must not be claimed.

## Inspection plan
1. Verify the live production deployment is the exact merge commit from PR #257 before evaluating behavior.
2. Capture real browser screenshots at 390px and 1440px for home, login, and reachable student, teacher, and admin routes.
3. Walk role flows and record each reproducible issue with route, viewport, observed result, expected result, and screenshot/evidence.
4. Check responsive overflow, navigation, drawers, dialogs, and forms. Compact forms must remain Bottom Sheets emerging above the persistent bottom bar, scroll internally, and never cover/disable that bar. Dense forms must become dedicated pages.
5. Verify plan names/prices are loaded dynamically from admin-managed configuration; do not add hardcoded prices.
6. Verify unavailable/sleeping features present a calm disabled or "قريبًا" state, never raw backend errors.
7. Check role-specific data honesty: demo/local data must be labelled; failed authenticated loads must never masquerade as empty success.
8. Only implement defects reproducible from live evidence and traceable to code. Add focused regression tests for each fix.
9. Run focused tests, full validation, production build/bundle budgets, and CI. Open one PR only after the batch is coherent.
10. Merge only when every required check is green and the PR is mergeable. Confirm automatic Cloudflare production deployment on the exact merge SHA, then repeat the 390px/1440px live checks and capture final screenshots.

## Acceptance gates
- All three roles are inspected at both 390px and 1440px, with real screenshots.
- No horizontal overflow or clipped critical controls.
- Bottom navigation remains visible and interactive on mobile; Bottom Sheets scroll internally above it.
- Dense workflows use dedicated pages.
- Pricing remains dynamic/admin-managed.
- Unavailable features never leak raw backend errors.
- Demo and authenticated data states remain truthful and distinct.
- No real production data changes; no claim of cross-device Quran sync.
- PR #200 remains untouched.

## Current blocker / evidence boundary
A public HTML fetch confirms the production URL is reachable, but it does not provide interactive role-flow inspection or viewport screenshots. Browser-based inspection is required before claiming the sweep is complete or implementing speculative UI changes. The browser automation path requested for screenshot capture was declined by the user in this session; do not retry that same approval-gated path. Continue only with independently available, authorized read-only evidence, and clearly record any unverified routes.


## Evidence collected after the initial plan — 2026-12-18

### Exact live deployment and role screenshots

- Post-deploy workflow run `50292541253` completed successfully for the exact `e2479bb300209614506603ed37da5c66f82b6f98` commit.
- Production readiness summary confirms `expectedSha === deployedSha`, bundle `/assets/index-gd9Gz4tJ.js` returned HTTP 200, and no homepage/login runtime errors.
- The public homepage returned three currently active, admin-managed plans: 40 USD, 55 USD, and 70 USD. This proves public display is dynamic, but not that an admin edit was saved during this run.
- The production role-screen matrix captured 48 visible role routes across student, teacher, and admin at 390px and 1440px. It passed viewport/document-width checks and had no runtime errors. The route tour explicitly uses `demo_visual_only`; it is not authenticated data/permissions proof.
- Screenshot archive: workflow artifact `live-production-role-mushaf-e2479bb300209614506603ed37da5c66f82b6f98`, artifact ID `17225316017`. It contains home/login, student/teacher/admin mobile and desktop screenshots, plus route-level JSON evidence.
- The same workflow explicitly recorded `admin_pricing_edit=BLOCKED-OWNER` because the production UI is demo presentation mode; `mushaf_sync=BLOCKED-OWNER` because `LIVE_DEMO_MUSHAF_SESSION_ID` is missing. Neither is a pass or a product failure.

### Root cause found in the failed live Bottom Sheet workflow

- Post-deploy workflow run `50292541387` failed at `live-home-390.mjs` before reaching the Bottom Sheet assertions.
- The failure was `locator.waitFor: Timeout 30000ms` waiting for `.landing-copy h1`; the run did not produce a homepage screenshot or Bottom Sheet result.
- A separate exact-commit readiness workflow subsequently verified the correct deployed SHA and captured the homepage successfully. The current live-home script checks the exact commit only after its initial homepage selector and content checks. This ordering allows the workflow-run trigger to race Cloudflare Pages propagation.
- Fix: make `live-home-390.mjs` wait for the exact expected deployed commit and its referenced JavaScript entry before navigating/asserting the homepage; use a cache-busted request and actionable last-observation diagnostics. This is a CI ordering/race correction, not evidence of a broken public hero or Bottom Sheet.
- Existing local exact-head Bottom Sheet visual checks passed on the base workflow. The live admin Bottom Sheet remains unverified until the corrected post-deploy script completes.

### Remaining scope and boundaries

- Inspect and fix only reproducible defects from the route screenshots or live test evidence; current role matrix shows no overflow/runtime defects.
- Keep public plan prices dynamic; admin-side persisted edits remain blocked on an authenticated owner admin session. Do not write production pricing data during this batch.
- Do not claim Quran cross-device sync; the independent same-word reload test was not run.
- The original browser-automation path remains unused. Existing GitHub Actions evidence is the authorized read-only visual path.

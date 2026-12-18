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

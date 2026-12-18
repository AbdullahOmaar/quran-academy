# Live role-screen audit — 2026-12-18

## Inspection and plan
- Canonical repository: `AbdullahOmaar/quran-academy`; audit branch: `audit/live-role-defects-390-1440-2026-12-18`.
- Starting `main`: `a554e0dac269dfff057bae7b4d130ec2541e1486`.
- PR #200 is owner-reserved and excluded. Cloudflare Pages automatic deployment remains enabled.
- Latest main TypeScript build, production live-role QA, filled-demo QA, and deploy runs are now completed successfully for the starting SHA.
- Existing CI covers quick access, learning, calendar, profile/social, notifications, lesson details, Bottom Sheet geometry, admin plan page, WCAG, PWA, and desktop drawer checks. Existing live role scripts only visit a fixed subset of each role's destinations.
- This batch adds a route-discovery matrix: after the role's own demo quick-access session is established, enumerate every visible same-role drawer destination and visit/capture it at both 390x844 and 1440x1000. Record route labels, screenshot names, scroll widths, main-content bounds, bottom-navigation visibility, and runtime errors.
- Existing Bottom Sheet visual contract remains authoritative: sheets stay above persistent bottom navigation, preserve the navigation, and scroll internally. Crowded plan editor remains a full page. Do not redesign; retain the Nusuk-aligned shell.
- Verify public package display without editing plans; the live configured prices are 8/40, 12/55, 16/70. Editing/saving admin-managed plans is not claimed unless a production admin session proves it.
- Disabled/unreleased features must not expose raw backend errors. Only report defects reproduced by this matrix or existing regression suites.
- Mushaf two-account sync remains unproven; no sync claim.
## Acceptance
- One branch and one PR, exact-head CI green, merge, automatic Cloudflare deploy, then rerun the same route matrix against production and retain desktop/mobile screenshots and JSON evidence.
- If no UI defect reproduces, the route matrix itself is the deliverable; do not invent a UI change.

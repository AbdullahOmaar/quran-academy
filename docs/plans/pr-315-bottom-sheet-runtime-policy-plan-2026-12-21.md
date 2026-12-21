# PR #315 — Bottom Sheet runtime policy correction
Date: 2026-12-21
Repository: AbdullahOmaar/quran-academy
Existing branch: feat/nusuk-internal-ui-parity-2026-12-20
Current audited head before this plan: c28da3079be28ce4af1ed8dfa3aaa7f2ecd4ec52

## Goal
Ensure the teacher assessment and admin group/class forms explicitly designated by PR #315 remain Nusuk-style Bottom Sheets at mobile 390px and desktop, while preserving the generic crowding rule for other forms.

## Audit finding
The JSX marks the teacher assessment and admin group/class forms as sheet presentations, but FormPresentationPolicy in apps/web/src/main.tsx overwrites the presentation based only on control count (>=7 becomes page). The live role Bottom Sheet matrix also assumes that every form with >=7 controls must become a page and contains a special teacher-assessment page assertion. This conflicts with the explicit PR #315 scope and makes the requested sheets impossible to keep open above the persistent navigation.

## Planned files
- apps/web/src/main.tsx — preserve only explicitly owner-designated sheet mode; retain automatic page selection for other crowded forms.
- apps/web/src/App.tsx — add a clear explicit-sheet marker to the teacher assessment and admin group/class forms if needed to distinguish intent from automatic presentation.
- apps/web/scripts/role-bottom-sheet-matrix.mjs — assert explicit-sheet exceptions as sheets, and continue to require crowded non-exempt forms to be pages.
- apps/web/scripts/bottom-sheet-contract.test.mjs and/or apps/web/scripts/nusuk-internal-followthrough-contract.test.mjs — lock the explicit-mode policy and geometry requirements.
- Existing shared CSS remains the source of sheet geometry: full-width rise from below the persistent nav, bounded height, internal scrolling, nav visible and hit-testable.

## Checks
- npm run build and npm run check on the exact PR head.
- Playwright role Bottom Sheet matrix at 390px and 1440px, including teacher assessment and admin group/class forms.
- Confirm actual computed presentation, overlay/form bounds, internal scroll metrics, at least 2px clearance above the persistent bottom navigation at 390px, and visible navigation.
- Capture role screenshots and compare the 390px candidate beside the original Nusuk reference using actual viewport/element measurements.
- Require validate, build, live-production-qa, and GitGuardian green on the exact same final head before merge.

## Acceptance
The explicitly designated teacher/admin forms are sheets, rise from below and stop above the bottom navigation, scroll internally, and leave the navigation visible and interactive. Non-exempt crowded forms continue to use a dedicated page. No pricing, package, Supabase, environment, payment, deployment configuration, or PR #200 changes.

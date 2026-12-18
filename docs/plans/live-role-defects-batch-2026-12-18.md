# Live role defects batch plan — 2026-12-18

## Baseline and verified scope

- Canonical repository: `AbdullahOmaar/quran-academy`.
- Base commit: `dd0be331da06b27c3b4eef59a94425fda23ba9a4` (merged PR #256).
- Production origin: `https://wirdacademy.pages.dev`.
- PR #200 is explicitly out of scope and must not be read, edited, closed, merged, or otherwise changed.
- Quran two-device synchronization remains unproven; this batch must not claim otherwise.
- Only this branch and one writer are used for the batch.

## Production evidence already collected

- Exact deployed SHA and JS entry were verified by the post-deploy readiness workflow.
- Home and login screenshots were captured at 390px and 1440px, with no horizontal overflow or runtime errors.
- Three live-managed public plans were rendered with their current configured prices.
- The role matrix captured 48 route/viewport combinations for student, teacher, and admin. It passed overflow, route-content, and mobile bottom-navigation assertions.
- The production Bottom Sheet verifier passed the placement assessment sheet and admin notification sheet: internal scrolling works, the sheet ends above the persistent mobile bottom bar, and the bottom bar remains hit-testable.
- Demo visual sessions do not contain a real Supabase auth identity. Consequently, public inquiry and cloud report requests are unavailable in that demo context; these errors must not be mistaken for an empty real inbox or real report data.
- The separate live-bundle parity workflow raced the Cloudflare deployment and read the previous HTML entry asset before the exact-commit readiness gate converged. This is a workflow ordering/race issue, not proof that the final production deployment served the wrong commit. The exact-commit production readiness workflow subsequently passed.

## Planned implementation

1. Add a shared, explicit detector for the current local/demo role session. It must only recognize the seeded `@ward.demo` identity without an authenticated Supabase user ID; never infer demo mode from a failed request.
2. In the placement/contact requests admin view:
   - Do not call the authenticated inquiry loader for a demo-only identity.
   - Show a clear, calm demo-mode / "قريبًا" state explaining that real requests require a verified academy-admin session.
   - Keep the existing loading, retryable error, and genuinely-empty states distinct for authenticated production admins.
   - Preserve the rule that a failed load never becomes a successful empty list.
3. In admin reports:
   - Avoid issuing cloud report queries for the local demo identity.
   - Preserve the existing explicitly labelled device-local demo snapshot in demo mode.
   - Keep authenticated cloud failures distinct and do not silently substitute local figures for cloud data.
4. Add regression contracts for demo-vs-authenticated behavior, retry/error/empty-state separation, and report-source labeling.
5. Inspect all student, teacher, and admin route surfaces for additional reproducible defects from the live matrix; only make fixes supported by code and evidence. Preserve the existing Nusuk-derived shell and established Wird design system.
6. Keep compact forms in the existing Bottom Sheet pattern (internal scroll, sheet above the mobile bottom bar); move dense workflows to dedicated pages rather than enlarging sheets.
7. Keep plans and prices admin-managed and dynamic; do not hardcode public prices. Non-live features must use a designed "قريبًا" state rather than raw backend errors.
8. Run focused tests, full validation, production build and bundle budgets, CI, then open one PR. Merge only after all required checks are green. Verify the automatic Cloudflare deployment against the exact merge SHA, then rerun live 390/1440 role and Bottom Sheet checks and capture screenshots.

## Acceptance gates

- No demo-only session is presented as authenticated production data.
- A failed inquiry/report load cannot appear as a successful empty result.
- The authenticated administrator still sees real inquiry/report data when Supabase auth and permissions are valid.
- Demo-mode screens are calm, explicit, and do not expose raw backend errors.
- 390px and 1440px role matrix has no horizontal overflow; bottom navigation stays visible at 390px.
- Bottom Sheets scroll internally and do not cover or disable the mobile bottom navigation.
- Public plans remain live-admin-managed.
- No edits to PR #200 and no claim of cross-device Quran synchronization.

# Live role matrix follow-through

Date: 2026-12-19
Base: main @ d123ccb260461f7ed85a7797e63e28484653d9d1
Branch: fix/live-role-matrix-followthrough-2026-12-19

## Evidence from the post-deploy run

- Cloudflare Pages production deployment completed successfully for the exact main commit d123ccb260461f7ed85a7797e63e28484653d9d1.
- Live filled-demo 390px verification passed: authenticated student/teacher/admin demo journey, deployed bundle parity, public homepage and admin Bottom Sheet at 390px, and student-to-admin postponement persistence.
- Live production role/Mushaf run completed with a test-harness failure after capturing the admin member profile: `Separate admin account actions disappeared after opening the profile` at live-role-screen-matrix.mjs:179.
- The admin profile and all three read-only profile tabs were captured before that assertion. The existing scenario-flow uses a stronger pattern: reacquire the card after returning and wait for the email action to become visible; the live role matrix instead checks `isVisible()` immediately after clicking the disclosure. Treat this as a likely test timing/stale-locator issue until reproduced otherwise.
- Because the route-matrix step failed, the later Bottom Sheet and independent Mushaf evidence steps were skipped. The outcome aggregator did not include the route-matrix and lesson-assessment step outcomes in its required gate, and reported `mushaf_sync: failed_or_no_evidence` instead of running the independent owner-blocker proof.
- Admin-managed pricing is explicitly `BLOCKED-OWNER` while production is in demo presentation mode. Two-account Quran word synchronization remains `BLOCKED-OWNER` until the owner supplies the disposable session identifier and approved credentials.

## Scope

1. Stabilize the admin member-profile return/action assertion by reacquiring the rendered card and waiting for the details content to become visible; keep the direct card-to-real-profile and read-only profile assertions intact.
2. Make independent live checks run after a route-matrix failure when the exact deployed commit is ready, so Bottom Sheet and Mushaf evidence are not silently skipped.
3. Ensure the outcome summary gates success on the live lesson/assessment, role-route matrix, and Bottom Sheet matrix, while allowing only explicit `BLOCKED-OWNER` outcomes for pricing and two-account Mushaf sync.
4. Make the live Bottom Sheet matrix authenticate with the owner-managed student/teacher/admin Supabase test accounts rather than relying on a demo quick-access shortcut that may not exist in production.
5. Preserve all product constraints: no changes to PR #200, no public Home redesign (keep pre-#267), Nusuk remains the UI reference, Bottom Sheets stay above the bottom navigation with internal scrolling, crowded forms remain full-page, package pricing remains admin-managed (8/40, featured 12/55, 16/70), and the Mushaf character remains outside Home with independent SVG-part motion and reduced-motion support.

## Verification and acceptance

- Run syntax checks and targeted contracts for the changed Playwright scripts/workflow.
- Trigger the normal automatic Cloudflare Pages deployment through the PR merge; do not disable automatic deploy.
- Require exact deployed commit/bundle parity.
- Require successful live 390px and 1440px student/teacher/admin UI route matrices, direct read-only member profiles, account actions after return, and Bottom Sheet geometry/scroll checks. Authenticated role proof is separately PASS only with owner-managed credentials; otherwise persist `BLOCKED-OWNER` and never claim an authenticated pass.
- Require live lesson/recitation assessment evidence; if the two-account session identifier is absent, record `BLOCKED-OWNER` with a persisted summary and screenshot, never PASS.
- Require the workflow outcome summary to match every step outcome; no skipped required check may be represented as success.
- Keep all work on this single branch until its PR is merged and closed.
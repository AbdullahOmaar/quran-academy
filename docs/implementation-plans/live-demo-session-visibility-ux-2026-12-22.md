# Live role-list visibility review — 2026-12-22

Repository: AbdullahOmaar/quran-academy
Base SHA: 8a76ae548491d13fb0c6125f41e0d73d915ae7f7
Branch: review/live-demo-session-visibility-ux-2026-12-22
Scope: review-only QA hardening; no new product features.

## Goal
Close the remaining evidence gap after #338: on authenticated student and teacher calendar routes, prove that unapproved DEMO sessions are absent from the rendered UI while legitimate assigned sessions remain visible. Preserve the existing Nusuk-derived shell, hero/mascot, role navigation, Bottom Sheets, and admin-managed dynamic plans.

## Verified baseline before changes
- #338 merged at 8a76ae548491d13fb0c6125f41e0d73d915ae7f7. Its source now filters the student and teacher session collections through the shared isUnapprovedDemoSessionTitle predicate.
- Post-deploy live-filled-demo-390 run 51020192531 passed on this exact SHA. Its authenticated student/teacher/admin walkthrough has zero runtime errors and captures the 390px student and teacher dashboards, lesson detail, and real-pointer-click Mushaf-open evidence.
- Live home 390 artifact confirms production expectedCommit=observedCommit=8a76ae548491d13fb0c6125f41e0d73d915ae7f7, bundle /assets/index-OpLpDJ2Z.js, HTTP 200 for the bundle and public home/login routes.
- The same live home artifact proves the long public form scrolls internally while the bottom navigation remains visible/hit-testable (nav top y=780, sheet bottom y=778), and the admin-managed public plans load as three published plans.
- The live authenticated filled-demo artifact shows dynamic admin-managed plans (three plans) in read-only editor hydration; no writes.
- Existing review closeout documents the chat composer geometry and role-shell invariants. These are retained as regression constraints, not redesigned here.
- Official Nusuk parity remains unsigned. The newest available comparison artifact has comparisonCount=4 (student/teacher × light/dark, 390×844), but its reference images are Michele Sabty case-study screen crops; it is not a direct native capture of the current official Nusuk app and is not owner-approved.

## Evidence gap
The live-filled-demo script currently filters API sessions to choose a real lesson, but its summary does not explicitly report the number of demo sessions assigned or prove their IDs are absent from the rendered student/teacher calendar DOM. Add that read-only assertion so the exact regression from the failed 51013089340 run is directly covered in production.

## Files
1. apps/web/scripts/live-filled-demo-390.mjs
   - For student and teacher, inspect the rendered calendar rows carrying data-session-id.
   - Compare those IDs against explicitly demo-marked rows from the same authenticated, RLS-scoped session response.
   - Fail if any unapproved demo session ID is rendered; also fail if the chosen legitimate session cannot be found by its stable ID/title.
   - Record demoSessionRows, visibleDemoSessionRows, visibleRealSessionRows, and an explicit evidence status in summary.json.
   - Capture separate 390px student/teacher calendar-list screenshots before navigating to the canonical lesson detail.
   - If a role has no assigned demo fixtures, report not_exercised_no_demo_fixture rather than claiming the demo-hide assertion passed.
2. apps/web/scripts/admin-demo-records-display.test.mjs
   - Lock the new live-proof assertion contract and ensure the test is tied to the existing role list, not a parallel fixture or data write.
3. This plan and a concise evidence closeout under docs/evidence/.

## Safety boundaries
- No changes to runtime app components, CSS, routes, or navigation unless a reproducible visual defect is discovered and recorded first.
- No Supabase writes, migrations, RLS, account/secret changes, live class creation, postponement, finance, or pricing mutations.
- Public landing and login markup/styles/copy/assets stay unchanged.
- No changes to plan names/prices or package catalogue. Only read-only proof of the existing admin-managed source.
- Do not touch PR #200.
- No paid browser tools; use existing GitHub Actions/Playwright workflows and artifacts only.

## Validation
1. Focused node contract and full npm run check/build on the exact PR head.
2. PR CI must be green on one final SHA.
3. Post-merge live-filled-demo-390 must pass on the merge SHA and show, per role, whether demo fixtures were present and zero rendered unapproved demo IDs when present.
4. Inspect the actual student/teacher calendar screenshots at 390px; confirm normal session titles are readable, no raw UUID/error is shown, and no DEMO row appears.
5. Reconfirm home/login HTTP 200, exact live build SHA and bundle parity, dynamic plans state, Bottom Sheet internal scroll, and nav hit testing. Report CI/build/deploy/live separately.
6. Nusuk parity remains NOT SIGNED until a direct current official-app 390px comparison and explicit owner approval.

## Acceptance
The exact #338 regression is independently asserted against authenticated production role lists, real assigned sessions remain visible, no runtime errors occur, and all existing UI/UX invariants remain unchanged. No new feature is introduced.

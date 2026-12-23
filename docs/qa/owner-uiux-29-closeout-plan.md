# Plan: close owner UI/UX item #06 with authenticated 390px end-scroll proof

## Goal
Add a read-only Playwright proof that the final in-flow content on the student, teacher, and admin home routes remains reachable above the fixed mobile bottom navigation after scrolling to the true end of the document at 390x844. Capture named screenshots and machine-readable geometry. This can close map item #06 only if all three authenticated roles pass on the deployed main commit.

## Scope
- Add `apps/web/scripts/live-bottom-nav-end-scroll-390.mjs`.
- Update `.github/workflows/live-production-role-mushaf.yml` to run the new proof with the existing authenticated demo credentials, add this branch to the PR UI/UX-only allowlist, and preserve read-only post-deploy classification.
- Do not touch application runtime components, Supabase schema/RLS/migrations, secrets, prices, production sessions, #200, or landing-page files.
- Do not alter the single scheduled production session or send any production write requests.

## Checks
- Authenticate independently as student, teacher, and admin using existing Supabase Auth test credentials.
- Wait for the app shell and workspace to settle.
- At 390x844, scroll the document to its actual end and measure the last visible in-flow content against the fixed bottom-nav top edge.
- Fail if horizontal overflow exists, the bottom nav is missing, or the last content bottom is behind/under the nav.
- Save one named screenshot and JSON metrics file per role plus a summary.
- Run the repository build/validate checks and the targeted workflow CI; all results must be on this branch's exact head.

## Acceptance
- Three authenticated roles pass at 390px with zero runtime errors.
- Each role's last content is visible above the bottom navigation at maximum scroll.
- Workflow is read-only; request log contains no POST/PATCH/DELETE to application data endpoints (Auth token exchange is allowed).
- No production data/session mutation occurs.
- Only then update #06 from partial to proven (16 proven / 10 partial / 3 blocked). All other map statuses remain evidence-based.


## Follow-up plan after first CI evidence (2026-12-23)

### Diagnosed failure
The first authenticated 390px run reached the true document end for all three roles and found the bottom nav fixed at y=780..844. The selected "last content" was the nested `main.dashboard-content` container itself (bottom≈844), not the last visible text/content leaf. That container includes its own bottom padding, so comparing its outer box to the fixed nav falsely reports a 64px overlap. The current failure is therefore a measurement-selector defect, not evidence that the last actual content is obscured. The log evidence is in workflow run 51210382984, job 158175293844.

### Goal
Correct the read-only proof to measure the last visible in-flow content leaf, excluding layout containers whose bottom edge includes intentional navigation clearance. Also make the consolidated workflow result require this new proof so a failed test cannot be represented as an overall pass.

### Scope
- Update only `apps/web/scripts/live-bottom-nav-end-scroll-390.mjs`: identify visible, non-empty, in-flow terminal text/content elements and report their geometry, rather than selecting a large `main.dashboard-content` container.
- Update only `.github/workflows/live-production-role-mushaf.yml`: pass the new step outcome into the evaluator, persist it in outcomes, and require both successful step outcome and a `summary.json` with status `passed` in the UI/UX gate.
- Keep the test authenticated and read-only. No app runtime/CSS changes unless the corrected evidence independently proves an actual UI defect; if it does, stop and write a separate explicit plan before touching UI code.
- Do not alter data, session, schema/RLS, secrets, pricing, #200, landing page, or buy Browser Use credits.

### Checks and acceptance
- CI build, validate, and live-production-qa must pass on one exact head.
- The proof must pass student, teacher, and admin at 390x844, with actual last content leaf clearance >= 0px above the fixed nav, no horizontal overflow, no runtime errors, and no REST writes.
- The consolidated JSON must show `bottom_nav_end_scroll: success`; it must fail closed when the step or summary is missing/failed.
- Only then can item #06 move from partial to proven (16/10/3).

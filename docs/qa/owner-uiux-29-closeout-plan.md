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

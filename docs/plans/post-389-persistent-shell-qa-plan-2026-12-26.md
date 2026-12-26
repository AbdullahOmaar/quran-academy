# Plan — post-#389 live evidence and persistent-shell QA repair

Date: 2026-12-26
Base main SHA: `08e8c28bab0357ef5e3b742fa6accf4792cc8131`
Branch: `fix/wird-post389-persistent-shell-qa-2026-12-26`

## Inspection findings

- PR #389 is merged and its branch is deleted; #200 is the only open PR and remains deferred/untouched.
- Cloudflare Pages production deployment `d2ed9287-4581-4195-8bf7-8edd5e5f2523` deployed exact source SHA `08e8c28bab0357ef5e3b742fa6accf4792cc8131`; build and deploy stages are SUCCESS.
- Deployed JS/CSS file hashes match the immediately preceding #388 production deployment exactly: `index-VFuyj0SV.js` hash `3b6e87b2382938bcba48e3b573f54d54`, and `index-1Cl4UJkL.css` hash `b46be27fed6d59b067c12ba4e3d60523`. Thus the #388 live role/viewport and Bottom Sheet evidence covers the same runtime bundle deployed after docs-only #389.
- GitHub build run `51896513830` failed only at `Verify persistent role shell and directional mobile navigation at 390px`; all preceding build/check and Bottom Sheet steps passed. Later steps were SKIPPED and are not treated as passed.
- The exact failure is `teacher [verify drawer close interactions]: page.waitForFunction: Timeout 8000ms exceeded`. The captured teacher failure screenshot shows the drawer still open, but the script's single broad stage label does not identify whether the close-button, scrim, or Escape transition timed out.
- Existing live class title helper/test already strips only trailing internal UUIDs and normalizes Arabic/Persian digits; preserve it and run its regression test. Do not create a class or perform a production write to exercise it.
- Current 29-item map is 20 PROVEN / 7 PARTIAL / 2 BLOCKED. #14 and #28 remain PARTIAL. Nusuk parity remains `not_signed_off`.
- Owner gates: #06 needs a raw matching in-app Nusuk 390px screenshot; #11 needs a designated non-production writable test environment. Neither blocks independent read-only QA work.

## Goal

1. Close the post-#389 evidence record with exact Cloudflare deployment and CI facts, explicitly separating deployment success from the failed post-merge build and SKIPPED later checks.
2. Diagnose and repair the persistent-shell browser check at its exact failing transition without weakening assertions or changing product runtime behavior unless a reproducible UI defect is demonstrated.
3. Preserve class-title UUID sanitization regression coverage.
4. Ensure this single PR is routed through the existing read-only live-production QA path and is excluded from production-write opt-in before and after merge.
5. Preserve the canonical map and all owner blockers without promoting evidence.

## Planned files

- Modify `apps/web/scripts/persistent-shell-navigation.mjs`: split the drawer-close substeps into precise diagnostic stages, use real Playwright pointer interaction for the scrim, and assert the drawer class plus ARIA state after each user action. Keep close button, scrim, and Escape coverage; do not relax expected navigation or shell assertions.
- Keep `apps/web/scripts/live-real-class-title.mjs` and `apps/web/scripts/live-real-class-title.test.mjs` behavior unchanged unless the existing test fails; they already enforce customer-visible sanitized titles at both authenticated role call sites.
- Add `docs/evidence/post-389-readback-2026-12-26.md` with deployment/build/QA evidence, bundle identity, exact failure, skipped checks, and the unchanged 29-item classifications.
- Modify `.github/workflows/live-production-role-mushaf.yml` and `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs` to route this exact branch through read-only live QA, exclude it from production-write opt-in, and classify its merged deployment as UI/UX-only.
- Add no product data, migrations, secrets, schema/RLS, prices, sessions, or cleanup.

## Checks and acceptance

- Run the focused persistent-shell test and the live class-title test; run `npm run check` and `npm run build` locally/CI.
- Exact PR head must have Validate, both build checks, GitGuardian, and live-production-qa all SUCCESS before merge; SKIPPED is not success.
- Inspect the live-production-qa logs and artifacts; preserve read-only behavior and zero production writes/deletes.
- Merge only the exact fully green head, verify the merge SHA and automatic Cloudflare Pages deployment, then verify post-deploy live QA and delete the merged branch.
- Keep 20 PROVEN / 7 PARTIAL / 2 BLOCKED; #14/#28 PARTIAL; Nusuk `not_signed_off`.
- #06 and #11 remain named owner blockers; continue all independent work.
- PR #200 remains untouched.


## Root-cause update after first repair attempt

- On head `b5cbf09e52c77a4a62ff7f970b2c322468ade3f1`, the close-button transition passed, but the scrim transition failed in Playwright's actual pointer hit-testing. The browser log explicitly reports that `#academy-drawer` / `nav.side-nav` intercepts pointer events over `.sidebar-scrim`.
- The previous geometry-only offset was insufficient because the scrim is layered behind the drawer and the computed coordinate could still land under the drawer.
- Corrective approach on the same branch: scan real viewport pixels with `document.elementFromPoint`, select only a coordinate whose hit target is the scrim itself or its descendant, then use `page.mouse.click(x, y)`. If no exposed scrim pixel exists, fail with measured drawer/scrim geometry rather than force-clicking or weakening the test.
- Added a contract assertion requiring browser hit-testing and a real mouse click on the exposed point.
- The earlier assumption that the scrim pointer repair was complete is superseded by this measured root cause.

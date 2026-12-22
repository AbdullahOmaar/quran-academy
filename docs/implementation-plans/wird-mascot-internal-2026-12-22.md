# خطة تنفيذ شخصية وِرد ومراجعة 390px

Base: `af2d284e0b92357c0fe767dcfccdc35ae60dda25`
Asset source: `assets/wird-mascot-2026-12-22`
Branch: `feature/wird-mascot-internal-2026-12-22` (single writer / single PR)
Scope: authenticated student + teacher workspaces only; never touch the public landing page or PR #200.

## Goal
Integrate the owner-approved Wird character into the internal student and teacher home heroes, loading and empty states; then use the existing Nusuk-inspired internal shell and 390px evidence to correct only demonstrated review defects. Preserve the persistent four-item role bottom bar, three quick-access roles, admin-managed dynamic plans/prices, full-width Bottom Sheets above the bottom bar with internal scrolling, and page surfaces for crowded forms.

## Asset inspection and motion decision
Inspected the approved WebP, both pose sheets, and the reference sheet on `assets/wird-mascot-2026-12-22`.
The files are flattened raster compositions; no independently exported arm/scarf/eye layers are present. Use the approved full-character image for the student hero and crop existing pose-sheet cells for teacher guidance, loading/thinking, sleeping empty states and error feedback. Apply short CSS transform/float and sprite-frame transitions to the complete character image only; do not claim independent limb animation. Document this limitation in the UI and README.

## Files planned
- Add approved mascot and two pose-sheet assets under `apps/web/src/assets/mascot/` from the named asset branch. Do not copy the reference sheet into runtime bundle.
- Add `apps/web/src/WirdMascot.tsx` and `apps/web/src/WirdMascot.css` as a small accessible, reduced-motion-aware visual component.
- Update `apps/web/src/App.tsx`: import the component; add student and teacher internal home hero placements; use character states in shared empty and workspace-loading surfaces. Do not alter `HomePage`, `PublicHeader`, `PublicServices`, `PublicPlans`, or public landing markup.
- Update `apps/web/src/styles/02-role-overviews-and-shell.css` and/or `apps/web/public/internal-nusuk-theme.css` only for the internal hero composition, with 390px and desktop constraints.
- Update `apps/web/scripts/wird-identity-contract.test.mjs` to replace the old mascot-exclusion assertion with explicit internal-only placement, public-landing non-regression, reduced-motion, and no-layer-animation assertions.
- Add focused mascot contract tests and 390px visual assertions to existing UI/UX workflow where practical; do not weaken or skip existing tests.
- Keep existing dynamic PlansAdmin/data flows, quick-access, app bar, nav, and Bottom Sheet implementations unchanged unless a concrete failing 390px proof requires a narrowly scoped correction.
- Extend this plan with exact PR head, test outcomes, deployment SHA, live asset bundle, and screenshot artifact paths.

## Validation / acceptance
1. Confirm the source branch assets and file hashes; confirm main is still `af2d284e0b92357c0fe767dcfccdc35ae60dda25` and PR #200 remains open and untouched.
2. Run mascot identity and shell contract tests, relevant responsive/390 tests, full `npm run check`, then `npm run build` locally in CI. No skipped test counts as passed.
3. Capture student/teacher 390px and desktop role views; compare 390px screens directly with the original Nusuk reference capture. Fix only reproducible defects on this same branch.
4. Verify the live Mushaf via a real pointer click in the authenticated lesson route when the approved read-only QA path is available. Record if credentials/browser wallet block that specific proof; do not substitute source inspection.
5. All required PR checks must be SUCCESS on the exact head before merge. Merge only after all checks pass.
6. Verify Cloudflare auto-deploy and live `wird-build-commit` equals the merge commit; capture post-deploy 390px screenshots and confirm no runtime errors.
7. No database writes, migrations, secrets, pricing changes, public landing edits, or manual Cloudflare deploys.

## Review checklist
- [ ] Mascot is used only inside student/teacher internal homes and shared internal loading/empty states.
- [ ] Landing hero, public brand, public plans, and login composition remain unchanged.
- [ ] Three-role quick access remains visible.
- [ ] Four-tab bottom nav remains fixed and visible.
- [ ] Bottom Sheets remain full-width, scroll internally, and stop above nav.
- [ ] Crowded forms remain dedicated pages.
- [ ] Plans and prices remain dynamic from admin-managed data.
- [ ] Light/dark and Arabic RTL/English LTR remain intact.
- [ ] Reduced-motion disables all decorative movement.
- [ ] No claim of Nusuk parity before owner review.

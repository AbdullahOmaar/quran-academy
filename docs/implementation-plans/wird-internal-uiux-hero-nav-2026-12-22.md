# Wird internal UI/UX follow-up — hero imagery and navigation motion

Base: `beb17b7a7eed1f366d1e1162daaea0f67911694b`
Branch: `review/uiux-hero-navigation-2026-12-22`

## Goal
Make the academy-owned hero image already used by the internal shell visibly intentional rather than a barely visible watermark, and give the existing mobile bottom-navigation active state a restrained motion cue. Preserve the established Nusuk-inspired app bar, profile-only drawer entry, four role-specific tabs, quick access, dynamic plans, and Bottom Sheet geometry.

## Current evidence / diagnosis
- Post-merge live screenshot at 390px shows the shared app bar already contains only avatar, notification bell/dot, and translate control; no date/time or EN pill.
- The shared shell already has a 220ms route-enter animation with a reduced-motion override.
- `internal-nusuk-theme.css` applies `/og-image-v2.jpg` to `.compact-focus` and `.lesson-detail-hero` at opacity `0.10`; the live student screenshot shows it as a very faint watermark, not a clear image-led hero.
- Bottom navigation has selected colors but no explicit transition for the selected icon state.

## Review findings and plan update (2026-12-22)
- Codex review found the bottom navigation is portaled to `document.body`; `.app-shell` cannot scope its motion selectors. The CSS and contract test now target `.mobile-bottom-nav` directly.
- The PR live-production-qa job was `Skipped` because this branch was absent from the workflow's PR allowlist and UI/UX-only classification. Add the branch to all three required classification points (PR gate, UI/UX-only detection, merged-PR detection) and test that registration.
- Exact candidate head after selector correction: `109ef1642042a55c0e0d7737d46428516884d5c4`.

## Files
1. `apps/web/public/internal-nusuk-theme.css`
   - Raise the existing academy-owned hero image opacity modestly (target 0.18); do not add external/Nusuk assets.
   - Add short transitions to bottom-nav link/icon color and transform; animate only the selected icon subtly.
   - Keep reduced-motion behavior explicit.
2. `apps/web/scripts/nusuk-internal-shell-contract.test.mjs`
   - Cover the owned hero asset/visibility, active nav transition, reduced-motion fallback, and live-QA branch registration.
3. `.github/workflows/live-production-role-mushaf.yml`
   - Register this exact branch for the PR live-production-qa gate and classify it as read-only UI/UX-only before and after merge.
4. `apps/web/scripts/live-filled-demo-390.mjs`
   - Add a read-only, real-pointer-click proof for opening the existing Quran.ws Mushaf on each authenticated lesson detail route; verify the opened details surface, rendered page canvas/word hitpoints, and persistent nav. Do not choose a word, write a checkpoint, or broadcast a position.
5. `apps/web/scripts/nusuk-internal-shell-contract.test.mjs`
   - Assert the click-based Mushaf proof remains in the existing live lesson verification script.

## Validation
- `npm run check` (includes the shell contract test).
- `npm run build`.
- Existing Playwright 390px checks: bottom sheets, persistent navigation, shell geometry, notification popover, localization matrix, and role screens.
- Capture before/after student, teacher, admin at 390px; capture 1440px role screens.
- Confirm no date/time or EN pill in app bar, drawer remains avatar-only/closed by default, bottom navigation remains four role tabs, no horizontal overflow, and Bottom Sheets still end above the nav with internal scrolling.
- Confirm runtime errors are zero.

## Acceptance
- Existing owned image is perceptible on hero surfaces without compromising text contrast.
- Navigation active-state transition is subtle and disabled for reduced-motion preference.
- All tests/build/browser checks pass on the exact PR head; `live-production-qa` must run (not Skipped).
- Authenticated lesson verification opens the Mushaf by a real pointer click and confirms the page canvas is rendered; this is separate from the owner-secret-gated two-account sync proof.
- No price/data/auth/schema changes, no Supabase writes, no migrations, no Cloudflare manual operations.
- Do not claim Nusuk parity: only a current native 390px Nusuk capture plus owner review can authorize that sign-off.


## Live 390px failure diagnosis and review-only correction (2026-12-22)
- Exact failing run: `50965601476`, head `08f71762131c7cc2cf8f74b98c386d66303d4646`.
- The captured report showed the student and admin checks searched for `details.live-mushaf-sheet` while still on their role calendar/session-list routes. The Mushaf belongs to the lesson detail route, so the test was asserting the wrong page.
- The teacher's reader did open and render, but the test left its Bottom Sheet open before clicking the recitation-error control. Playwright correctly reported that the Mushaf canvas and persistent bottom navigation intercepted the click.
- Review-only correction on this same branch: navigate every selected role to its exact `/{role}/session/{id}` lesson detail route and validate the rendered lesson title before the real Mushaf pointer click; after capturing the read-only Mushaf evidence, close the sheet and wait for it to be closed before exercising any other lesson control.
- Extend the shell contract test to enforce this sequence. No product data, authentication, routes, pricing, migrations, or deployment configuration are changed.
- Acceptance: exact-head build and live-production QA green; all three role lesson routes expose a rendered Mushaf canvas after a real click; the teacher recitation control is clickable after the reader closes; Bottom Sheet and navigation checks remain green; no Supabase writes or word broadcasts.


## Follow-up execution plan — PR #333 cascade and 390px evidence (2026-12-22)

### Goal
Finish the existing single review branch without opening another branch: correct the desktop main-column cascade for Arabic and English, preserve the already-proven real-click Mushaf flow, and make the screenshot/geometry gates prove the actual rendered result. No new product feature, price/package edit, auth/data/schema change, or manual deploy.

### Root-cause evidence before edits
- `apps/web/src/main.tsx` imports `styles.css` and then `design-system.css`; the latter is loaded after the legacy app styles.
- `apps/web/src/design-system.css` still applies `.app-shell>.app-main { margin:0 255px 0 0!important }` and a 225px fallback. These higher-specificity, important rules defeat the unqualified `.app-main { margin-inline:0 }` in #333.
- `apps/web/src/styles/03-forms-and-language.css` repeats `:root[dir="ltr"] .app-main` with `margin-left:255px!important` in two desktop rules. Mobile-only zero-margin rules do not correct desktop English.
- `apps/web/scripts/language-direction.test.mjs` still asserts the obsolete 255px LTR gutter, so the test contract encodes the defect.
- Codex's regex finding references an older reviewed commit; the current #333 head test has a single-escaped regex and the exact-head build's `npm run check` step completed successfully. Do not reapply a stale fix.
- Existing production evidence artifact for SHA `705320eae72cfea9bd7f88f026fbcd6399fc1761` is available and includes 390px role screenshots, Nusuk comparison screenshots, Bottom Sheet screenshots, and real-pointer-click Mushaf screenshots for student/teacher/admin.

### Files and minimal changes
1. `apps/web/src/design-system.css`
   - Remove the reserved 255px/225px main-column gutter; make the main content occupy the viewport while the drawer remains fixed/overlay.
   - Remove the obsolete English 255px margin override.
2. `apps/web/src/styles/03-forms-and-language.css`
   - Remove both duplicated desktop LTR 255px margins; retain only direction, alignment, and navigation mirroring.
   - Keep mobile behavior, app-bar controls, and drawer transitions unchanged.
3. `apps/web/scripts/language-direction.test.mjs`
   - Replace the old assertion that requires a 255px gutter with assertions that Arabic and English both have zero reserved main-column margin at desktop and mobile.
4. `apps/web/scripts/nusuk-internal-shell-contract.test.mjs`
   - Assert the high-specificity design-system shell rule, absence of legacy desktop gutters, and 1440px/390px geometry gate.
5. `apps/web/src/styles/01-calendar-and-operations.css`
   - Keep the existing narrow shell rule only if it remains useful after the design-system cascade; remove contradictory/duplicated declarations rather than stacking overrides.
6. `docs/uiux-review-closeout-312-332-2026-12-22.md`
   - Append the new exact-head evidence, remaining differences, and screenshot paths after verification; never change the #312–#332 history without evidence.

### Tests and acceptance
- First write/update the regression assertions and verify they fail against the old 255px CSS contract.
- Run `npm run check` and `npm run build` in the exact PR head CI.
- Require live role QA to run (not Skipped) and inspect all role screenshots at 390px plus English desktop at 1440px.
- At both 1440px RTL and LTR, `.app-main` left edge is 0, right edge equals viewport width, no 255px/225px blank rail, and no horizontal overflow.
- At 390px, verify the three-control app bar (no date/time or EN pill), avatar-only drawer, four-tab bottom bar, hero imagery, compact Wird-today cards, no unexpected background, and Bottom Sheets ending above the nav with internal scrolling.
- Preserve real pointer-click Mushaf open for student, teacher, and admin; require rendered Quran.ws/Hafs canvas and word hitpoints in the live artifact. This proves open only, not word persistence/sync.
- Do not claim Nusuk parity. Keep the native-reference visual differences explicit and await owner review.
- After the exact-head checks pass, merge the existing #333, let automatic deployment run, and independently verify the live build SHA/bundle and live screenshots. Do not manually deploy or disable automation.


## Visual comparison addendum — light-surface palette correction (2026-12-22)

The 390px reference captures were opened side-by-side after the cascade plan was recorded. They show a concrete, non-subjective difference: the light-mode Wird page and persistent bottom bar use a saturated pale-yellow surface (`#feedcd`), while the Nusuk light reference uses a near-white page and restrained neutral surfaces. Dark mode already tracks the charcoal reference more closely.

### Minimal review-only change
- In `apps/web/public/internal-nusuk-theme.css`, change only the light-mode surface tokens and their explicit body/bottom-nav overrides: page to `#fdfdfd`, raised/soft cards to `#f7f5f0`, neutral border to `#e8e2d8`, and bottom bar to `#fdfdfd`.
- Preserve charcoal app bar, gold accent, dark-mode palette, typography, role-specific destinations, content, and the existing academy-owned hero background image.
- Add a regression contract proving the light page/nav no longer use `#feedcd` and that the dark palette remains unchanged.
- Re-capture all three roles at 390px in light and dark; inspect hero, Wird-today card density, bottom bar, and unexpected backgrounds.

### Acceptance / limits
- The palette should align more closely with the captured Nusuk light/dark surfaces without copying Nusuk assets or replacing Wird's information architecture.
- This is a visual correction only; no new feature, public landing change, pricing change, database change, or runtime data mutation.
- Keep the result labeled “closer to the reference”; owner review is still required before any Nusuk parity approval.


## Execution log — corrections now present on the review branch (2026-12-22)
- Regression test was first observed red at `c331e56f`: it correctly rejected the absent full-width overlay-shell rule.
- `51e29888`: removed the 255px/225px content gutter from the final-loaded design system and duplicate English LTR rules.
- `f4365787` test run exposed the legacy smoke-check expectation that still required the old 255px rail; `999ca004` updates that assertion to the overlay contract.
- `89523384`: aligned light-mode page/card/navigation surfaces to the neutral white palette from the captured Nusuk reference while preserving the existing charcoal dark theme and academy-owned hero image.
- Final acceptance applies only to the newest branch head after all corresponding CI, screenshot artifacts, live deployment and live bundle verification complete. Older run results do not certify later commits.


- `admin-pricing-mushaf-contract.test.mjs` still encoded the superseded cream-page assertion; its light-surface contract now expects the neutral near-white reference. `docs/NUSUK-RESOURCES.md` records the dated 2026-12-22 supersession so future reviews do not restore the old cream target.

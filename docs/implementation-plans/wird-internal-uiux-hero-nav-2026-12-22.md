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

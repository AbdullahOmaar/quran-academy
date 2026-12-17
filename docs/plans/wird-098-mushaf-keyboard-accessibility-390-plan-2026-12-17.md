# WIRD-098 — keyboard and screen-reader access for the embedded Mushaf

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Base main: `354ccc51d7f7122c1e4523ccb46edf0ef34e478f`
Branch: `fix/wird-098-mushaf-keyboard-accessibility-390`
PR policy: one branch and one PR through merge/deploy. PR #200 is out of scope and must remain untouched.

## Preflight finding

- `apps/web/src/LiveMushafPanel.tsx` renders the page as a canvas with `role="img"` and an `aria-label`; teacher word selection is wired only through `onPointerDown` and `page.hitTestView`.
- The reader has no focusable keyboard interaction surface and no `onKeyDown` handler, so a keyboard-only teacher cannot select a word or update the student's position.
- Existing reader contract tests assert an image label and live regions but do not assert a keyboard-operable selection path. The existing accessibility claim is therefore stronger than the implemented behavior.
- Quran.ws engine/data, page word keys, private session-scoped position transport, local/remote checkpoint persistence, role checks, and visual design already exist. Reuse them; do not introduce another reader or transport.
- No Quran text, word IDs, corpus, source, license, price, or plan changes are in scope.

## Goal

Make the existing Mushaf page navigable by keyboard and understandable to screen readers while preserving touch behavior, student read-only semantics, teacher authorization, and the existing persist-before-broadcast order.

## Planned files

1. `apps/web/src/lib/mushaf-keyboard-navigation.mjs` — pure helper to move through the page's existing word indices using direction-aware left/right keys, with safe handling for empty pages and Home/End.
2. `apps/web/src/LiveMushafPanel.tsx` — add a focusable, labeled keyboard interaction group around the canvas; announce selected word/location; route Enter/Space to the existing teacher-only `chooseWord` path; preserve pointer selection and existing checkpoint/broadcast flow.
3. `apps/web/scripts/mushaf-keyboard-navigation.test.mjs` — unit tests for RTL/LTR navigation, bounds, Home/End, empty pages, and invalid input.
4. `apps/web/scripts/os213-215-reader-ui.test.mjs` — strengthen reader contract assertions for keyboard focus, key handling, screen-reader instructions, and unchanged role/persistence constraints.
5. `apps/web/package.json` — include the new pure helper test in `npm run check` if the current script does not already discover it.

## Acceptance and validation

- Keyboard focus reaches the page interaction group with a clear accessible label and instructions.
- Arrow navigation follows reading order in RTL and LTR; Home/End select first/last word without creating IDs.
- Enter/Space invokes only the existing teacher-authorized selection/persistence path; student remains read-only and cannot publish positions.
- The selected word/location is announced via the existing polite live region.
- Touch hit-testing and page navigation continue to work.
- `npm run check`, `npm run build`, full exact-head PR CI, and the 390px live deployment verification all pass.
- Bottom Sheet remains above and does not obscure the persistent bottom navigation; internal scrolling remains intact.

## Explicit exclusions / blockers

- No Supabase hosted migration, SQL, worker, secrets, account, or customer-session mutation.
- No new Quran text, tokenization, corpus, or licensing change.
- No price/package activation, currency, payment, or commercial decision.
- No changes to PR #200.
- Authenticated live teacher/student role proof remains `BLOCKED-OWNER` if owner-managed credentials are unavailable; seeded fixture evidence must remain labeled as such.

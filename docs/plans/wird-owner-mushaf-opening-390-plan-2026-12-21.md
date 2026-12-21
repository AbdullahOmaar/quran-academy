# WIRD — owner-reported Mushaf opening failure (390px)

Date: 2026-12-21
Base: main at ecb3d1bc2355793109f4ee9c295b0e69df3e334a
Working branch: fix/live-g3-spa-navigation-2026-12-21 (existing canonical PR #316 only)

## Inspection before implementation
- The lesson detail route deliberately rendered `LiveMushafPanel` only under `!isAdmin`; an admin opening a class detail had no Mushaf control at all.
- `LiveMushafPanel` accepted only teacher/student roles and subscribed to the teacher/student private Realtime channel.
- Existing checkpoint read policy allows admin read-only access, while admin is not a Realtime publisher/subscriber for the private teacher/student channel. Admin must therefore use persisted checkpoint polling only.
- The current CI live proof is blocked: production Auth returned no HTTP response in the role-matrix run, and the authenticated Mushaf proof lacks owner-designated `LIVE_DEMO_MUSHAF_SESSION_ID`. This is not evidence that teacher/student reader is broken or fixed.
- Browser Use and TinyFish interactive sessions are unavailable due insufficient credits. No login or record mutation was attempted.
- Preserve the licensed, build-verified Quran.ws Hafs QVP assets and same-origin loading; do not bypass corpus gates, invent session IDs, or weaken RLS.

## Implementation plan
1. Add the existing reader to admin lesson detail as read-only, with the exact lesson/session context.
2. Extend the reader role type to admin; skip private Realtime subscription for admin and use the existing persisted checkpoint read/poll path while the sheet is open.
3. Keep all page navigation and word publishing teacher-only. Admin must never write checkpoints or broadcast.
4. Preserve teacher/student Realtime behavior, student read-only follow behavior, bottom-sheet stacking above the bottom bar, and the public landing page unchanged.
5. Add/adjust source contract tests for admin visibility, read-only role, polling, and teacher-only publishing.
6. Run build/check and CI on the exact PR head. Require fresh green required checks before merge.
7. Verify the deployed SHA/bundle and capture a 390px admin lesson screenshot after deployment. Authenticated student/teacher sync proof remains blocked until the owner supplies the designated disposable Mushaf session ID.

## Explicit exclusions
- No changes to public landing page, prices/packages, Supabase URL/secrets/RLS/migrations, automatic deploy, triple quick-login, deferred PR #200, or publishing/Boss workflow.
- No Nusuk images copied. Nusuk all-screen sample remains a separate approved design batch after the urgent Mushaf issue.

## Follow-up visual QA finding — Bottom Sheet viewport anchoring
- The 390px P-3A-12 browser run exposed a real layout defect: the open sheet measured left=-20/right=370 and top=-328/bottom=450 instead of viewport x=0..390 and nav-aligned bottom. The form's internal scroll region existed, but the fixed overlay was anchored to a transformed ancestor.
- Root cause: `.dashboard-content` has the `ward-route-enter` animation with a transform and `animation-fill-mode: both`; this creates a containing block for fixed descendants. The existing override neutralized `.route-transition` but missed its `.dashboard-content` ancestor.
- Fix: while a form Bottom Sheet is open, disable `.dashboard-content` animation/transform so the sheet's fixed inset resolves against the viewport. Re-run the same 390px geometry assertions; do not relax the width/nav-clearance checks.


## Root-cause follow-up — desktop role-matrix logout geometry
- The explicit ancestor-scroll reset did not resolve the repeated desktop failure at 1440x1000.
- Current CI geometry on the same failing path: `.app-topbar` is correctly at y=0..56, but its direct `.top-actions` flex child is at y=-52.5..107.5 (160px tall), putting the 40px avatar wholly above the viewport. Every ancestor reports scrollTop=0, overflowY=visible, transform=none; window scrollY=0. This rules out the prior nested-scroll-root hypothesis.
- Do not weaken the viewport assertion or force-click the offscreen avatar. Next diagnostic captures the top-actions direct-child rectangles and computed box styles to identify which child expands the flex row. Fix only the actual source of the 160px height, preserve the real pointer click and the Nusuk app-bar control order.
- Required gates remain: npm build/check, 390/1440 role sheet audit, OS-213..215 reader contract, and current-head production QA. No merge until all required checks are green on one exact SHA.


## Root-cause resolution — desktop app-bar flex direction
- Reproduced on the failing admin role-matrix path at 1440x1000: the avatar was at y=-52.5..-12.5, notification at y=3.5..47.5, and translate control at y=63.5..107.5. The .top-actions container was 160px high; its computed display was flex with centered alignment, but the three controls occupied vertical positions.
- This was a flex-axis/cascade defect, not scrolling. The prior scroll-root theory is rejected by the evidence: window and every ancestor scrollTop were zero.
- Added a final high-specificity Nusuk shell rule to keep .top-actions display:flex, flex-direction:row, centered, and nowrap at all viewport sizes. Added a contract test for this exact CSS rule and extended failure diagnostics to report computed flexDirection.
- Acceptance: role-matrix must pass at 390px and 1440px with a real avatar click; preserve the strict viewport bounds, no force-click, and the avatar → notification → translate action sequence. No CI threshold or guard is weakened.


## WIRD-067 accessibility follow-up
- The first full 390px axe pass on the current head reported one serious `color-contrast` violation for the student overview card supporting label (`.overview-dashboard-card:nth-child(1) > span`): foreground #707c6e on #fffcf6 measured 4.27:1 against the required 4.5:1.
- Corrected only the light-theme component-owned caption color to #52645a in the Nusuk theme stylesheet and added an exact CSS contract assertion. The WCAG threshold and axe gate remain unchanged.
- Re-run the complete student/teacher/admin axe matrix and all downstream browser steps on the new exact SHA.

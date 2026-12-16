# Live admin Bottom Sheet hotfix — 2026-12-16

**Repository:** AbdullahOmaar/quran-academy  
**Execution branch:** fix/route-transition-bottom-sheet-390  
**Base:** 932c99c6a581b6cea03eb56ebcca60c1a49d0328 (PR #185 merge)  
**Scope:** Release-acceptance correction discovered by the post-merge exact-main 390px check.

## Goal
Keep the admin “Send notification” form and every shared disclosure Bottom Sheet viewport-fixed, full-width, internally scrollable, and aligned above the persistent mobile navigation. The navigation must remain visible and receive pointer hits. Crowded forms remain dedicated full-page editors.

## Findings
- Post-merge workflow 49735574254 failed on /admin?tab=notifications → “إرسال إشعار”.
- The shared disclosure is rendered inside the Framer Motion .route-transition element. Its transform establishes a containing block for fixed descendants; the disclosure then positions relative to route content instead of the viewport.
- The observed live geometry was overlay y=776..1264 and form bottom=1296 while the navigation occupied y=776..844. The navigation did not receive pointer hits.
- Earlier local coverage checked the notification popover and other form sheets, but did not open this exact admin send-notification form inside the animated route.

## Implementation
1. apps/web/src/bottom-sheet-standard.css — neutralize .route-transition transform only while a shared form disclosure is open. Restore viewport-fixed positioning without removing route transitions from normal navigation.
2. apps/web/scripts/bottom-sheet-visual.mjs — exercise the real admin send-notification form, wait for route transform to be neutralized and the sheet to settle, then assert fixed positioning, width, internal scroll, nav clearance/hit testing; also verify the crowded plan editor remains a full-page surface.
3. apps/web/scripts/bottom-sheet-contract.test.mjs — prevent removal of the transformed-ancestor safeguard.
4. apps/web/scripts/live-home-390.mjs — apply the same settle condition before the post-deploy live geometry check.
5. This plan document.

## Acceptance
- npm run build and npm run check.
- Exact-head GitHub Actions green.
- Playwright at 390×844 passes profile, shared form, lesson, notification popover, actual admin send-notification form, and full-page admin plan editor.
- Post-merge push-triggered Cloudflare Pages deployment succeeds.
- Exact deployed bundle parity passes.
- Live /admin?tab=notifications form geometry: 390px width; form bottom within 2px of nav top; internal overflow auto; nav visible and hit-testable.
- If the authenticated live gate is blocked by missing owner-managed LIVE_DEMO_* secrets, report that separately and do not substitute local fixtures.

## Preserved
- One active branch until merge and close.
- Nusuk remains the UI/UX reference; reuse existing UI/components.
- Dynamic plan/pricing data remains admin-managed and untouched.
- No Supabase migrations or hosted DB writes, no secret mutation, no worker deployment, and no pricing/package changes.

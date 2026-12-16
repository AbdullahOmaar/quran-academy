# Post-merge live Bottom Sheet correction — 2026-12-16

**Repository:** AbdullahOmaar/quran-academy  
**Branch:** fix/live-admin-notification-sheet-390  
**Base:** 932c99c6a581b6cea03eb56ebcca60c1a49d0328 (PR #185 merge)  
**Scope:** Correct the real production admin “Send notification” form Bottom Sheet geometry discovered by the exact-main 390px live check. This is a release-acceptance hotfix for PR #185, not the next owner-planned feature batch.

## Goal
When any shared form disclosure opens inside the animated route shell, its fixed sheet must be viewport-relative, content-sized up to its cap, internally scrollable, full-width at 390px, and stop exactly above the visible/hit-testable bottom navigation.

## Diagnosis
- The post-merge main workflow 49735574254 failed only at “Capture deployed live homepage at 390px in Arabic and English”.
- The exact failing case was /admin?tab=notifications → “إرسال إشعار”: overlay rect y=776..1264, form bottom=1296, bottom navigation y=776..844, and the navigation did not receive pointer hits.
- The disclosure is rendered under .route-transition, a Framer Motion element with a transform during route entry. A transformed ancestor becomes the containing block for position:fixed descendants, so the sheet's fixed geometry is not relative to the viewport.
- The earlier pre-merge visual matrix did not open this specific admin send-notification form; it checked the notification popover and other disclosure forms.

## Files
1. apps/web/src/bottom-sheet-standard.css — disable route/dashboard transforms while a shared sheet disclosure is open, keeping the fixed sheet viewport-relative.
2. apps/web/scripts/bottom-sheet-visual.mjs — add the admin send-notification form scenario and assert viewport width, form bottom == nav top, internal overflow, nav visibility and hit testing.
3. apps/web/scripts/bottom-sheet-contract.test.mjs — assert the transform-containing-block safeguard exists.

## Validation and acceptance
- npm run build and npm run check.
- Playwright at 390×844: existing profile/form/lesson/notification-popover cases plus the actual admin send-notification disclosure; require nav visible, clickable and unobscured.
- Exact-head GitHub Actions success.
- Merge only after exact-head green; keep push-triggered Cloudflare deployment enabled.
- Post-deploy exact bundle parity and live 390px admin send-notification geometry must pass. If live auth is required and owner-managed credentials are absent, report that exact gate as BLOCKED; never substitute local fixture evidence.

## Constraints
- One branch only until merge and close.
- No new Supabase migration, hosted DB write, secret change, pricing/package edit, or worker deployment.
- Preserve Nusuk as UI/UX reference, existing components, current dynamic admin-managed plans/pricing, and the full-page rule for crowded forms.

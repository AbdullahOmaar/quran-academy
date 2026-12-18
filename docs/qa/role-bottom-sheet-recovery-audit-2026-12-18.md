# Role and Bottom Sheet Recovery Audit — 2026-12-18

## Inspection and execution plan (written before code changes)

Scope: one branch, `audit/role-bottom-sheet-recovery-2026-12-18`, based on the deployed `main` after PR #255. Reuse the existing Nusuk-aligned role shell and current app patterns; do not redesign from scratch.

### Evidence already captured from the deployed #255 build
- Production commit: `7aa59d64c78eea8ce315bfce535ea1b2d5ee1ca4`.
- Post-deploy role route matrix: 48 route/viewport captures across student, teacher, and admin at 390×844 and 1440×1000.
- No horizontal overflow or browser runtime errors in the captured route matrix.
- Follow-up defect: Admin placement requests showed a load failure alert and an empty-state message simultaneously. This incorrectly implies the request list was successfully checked.

### Work plan
1. Inspect the live role-matrix JSON/screenshots and existing form-disclosure/Bottom Sheet implementation and tests. Preserve the exact route/role scope and avoid touching pricing records.
2. Fix the placement request failure state so an unsuccessful fetch never renders a false empty state; keep retry available and preserve the existing safe Arabic error copy.
3. Add regression coverage for loading, successful-empty, successful-nonempty, and failed-load states.
4. Add a role-wide form-surface audit for student, teacher, and admin at 390px and 1440px. Open every visible form disclosure and verify: sheet is positioned above persistent mobile bottom navigation; navigation remains visible; the form itself scrolls internally when content exceeds available height; Escape/close behavior works; crowded editors remain full-page flows rather than being forced into a sheet.
5. Keep disabled/unreleased capabilities in localized “قريبًا” / “Coming soon” states; never surface raw backend/technical errors. Do not change package prices or make them static; they remain admin-managed.
6. Run all exact-head CI, inspect failures and fix root causes on this same branch without weakening assertions. Merge only when all required checks are green.
7. After merge, verify Cloudflare production deployment by exact source SHA and rerun live role screenshots/route checks at 390/1440. Keep automatic deployments enabled.

### Boundaries
- PR #200 is owner-reserved and must not be inspected, edited, commented on, merged, or closed.
- Two-account live Mushaf sync remains unproven; no claim will be made without the missing `LIVE_DEMO_MUSHAF_SESSION_ID`.
- Demo-mode route visuals do not prove authenticated production data or persisted admin pricing edits.
- No production pricing, financial, or user data changes.

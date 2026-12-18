# Live role and navigation defect sweep — 2026-12-18

## Preflight: verified production evidence
- Canonical repository: `AbdullahOmaar/quran-academy`; main includes merged PR #247 at `56e77bfdb26e6f4fdf6b6207fade546f1a97dd47`.
- Production release readiness passed for exact SHA `56e77bf...`; /version matched and bundle `/assets/index-DCHyOo2L.js` returned HTTP 200.
- Production home and login screenshots were captured at 390px and 1440px; all four pages had no horizontal overflow and no runtime errors.
- 390px role visual tour passed in production demo mode.
- 1440px authenticated role tour failed in the audit script after its first route. Exact failure: test clicked `.top-avatar-button` while the drawer was already open; the drawer scrim intercepted pointer events. This is a test interaction defect, not evidence that the drawer UI is broken.
- The same desktop job captured the first student overview screenshot and metrics (1440 document/body width, correct English LTR, three app-bar controls, drawer open, five visible nav links, no open forms).
- Live Mushaf same-word sync remains BLOCKED-OWNER because `LIVE_DEMO_MUSHAF_SESSION_ID` is empty. Live admin plan editing remains BLOCKED-OWNER in demo-only mode. Public home readiness did detect admin-managed plans, but no prices will be quoted or edited in this sweep.
- PR #200 remains strictly untouched.

## Plan and acceptance
1. Fix the desktop audit to close the already-open drawer by clicking its scrim (not its covered avatar button), then continue route-by-route capture for all three roles.
2. Preserve full-page screenshots and structured JSON metrics before every assertion; upload artifacts even if a later role route fails.
3. Run the full live role tour at 1440px and retain the passing 390px production tour; inspect home/login screenshots at 390px and 1440px from the production deployment.
4. Audit app navigation, notification popovers, Bottom Sheet positioning above persistent bottom navigation, internal sheet scrolling, and page navigation for crowded forms using the existing Nusuk-inspired shell. No rebuild from scratch.
5. Verify plan/pricing UI only as data-driven admin-managed content. Do not set or quote new prices; no plan/payment mutations.
6. Confirm unreleased features use a polite “قريبًا” state and never raw backend errors.
7. Run exact-head full CI; merge only when required checks are green; verify automatic Cloudflare Pages deployment and repeat production checks.
8. No hosted data mutations, no secret edits, no paid services, no PR #200 actions.

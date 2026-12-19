# Post-merge live QA, role access and Nusuk/Mushaf refinement

Date: 2026-12-19
Base: main @ 902e6b331a44171d136d2187c023cd1bd07dfe30
Branch: fix/postmerge-live-auth-role-nusuk-mushaf-2026-12-19

## Root-cause evidence

- The 390px live filled-demo failure was not a missing view migration or a reason to grant anonymous access. Supabase logs showed SQLSTATE 42501, permission denied for view homework_assignments_with_state, with no authenticated user/JWT role on the first captured request. The test attached its response waiter before navigation and accepted the first matching GET, so it could mistake an anonymous request during auth restoration for the authenticated learner's read.
- Private learning reads must wait for Supabase's persisted session restoration before firing. The live proof must additionally match the JWT subject to the exact authenticated user id and require a successful response. No SELECT grant is added to anon.
- The role matrix exposed a real read-only profile bug: the edit-action wrapper used the HTML hidden attribute while application CSS set display on that wrapper. Read-only member profiles now omit those controls from the DOM.
- The role workflow had no completed evidence summary when the 390px run stopped early, so admin pricing and Mushaf outcomes were reported as missing evidence. They remain independent owner blockers when the live pricing screen is in demo mode or two-account Mushaf credentials/session are absent.

## Scope and acceptance

- Guard all learning-module reads behind restored Supabase auth; keep RLS and the existing private view grants unchanged.
- Bind homework QA to the exact authenticated JWT subject and require a successful GET plus rendered homework evidence.
- Remove edit actions from read-only member profiles; keep direct card-to-real-profile navigation.
- Retain the authenticated role shell and semantic green/gold tokens already established by the Nusuk-derived UI reference. Do not change the pre-#267 public Home.
- Animate Mushaf cover, pages, spine, ornament, base and bookmark as independent SVG parts; preserve reduced-motion support within the existing initial CSS budget. Keep the character outside Home.
- Preserve dynamic admin-managed packages (8/40, 12/55 featured, 16/70), Bottom Sheet geometry, and crowded-form full-page behavior.
- Do not touch PR #200. Two-account Mushaf sync remains BLOCKED-OWNER until the owner provides the approved disposable session and credentials.

## Required verification

- npm run check and npm run build on the exact PR head.
- Live production role checks at 390px and 1440px, including the direct read-only profile route.
- Live filled-demo 390px: authenticated homework API response and visible submission state.
- Bottom Sheet role matrix, exact deployed bundle parity, and 390/1440 production screenshots.
- Admin pricing demo state and two-account Mushaf sync are recorded as BLOCKED-OWNER, never as pass or failure without evidence.

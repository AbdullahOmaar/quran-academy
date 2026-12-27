# Plan — WIRD-11 profile/avatar read-only proof after #408

Date: 2026-12-27
Base: `b50b11abc1f0e86b0dcbac8fa9875c4074738909`
Branch: `qa/wird-11-profile-readonly-proof-2026-12-27`

## Goal
Consolidate the highest remaining independently executable PARTIAL item, WIRD-11 (profile photo/avatar and camera affordance), into a reproducible read-only production evidence batch. Keep the map at **20 PROVEN / 7 PARTIAL / 2 BLOCKED** unless the complete acceptance criterion is met. Nusuk parity remains `not_signed_off`.

## Inspection findings
- Current authoritative map in `docs/evidence/post-399-live-evidence-closeout-2026-12-26.md`: PARTIAL #06/#07/#11/#14/#17/#18/#28; BLOCKED #16/#25.
- The existing authenticated `live-role-screen-matrix.mjs` already visits all three roles at 390 and 1440, opens the drawer from the avatar, opens the native file chooser, cancels it empty, and asserts zero upload requests/writes/deletes. It records the accepted image MIME types and screenshot metadata.
- `live-filled-demo-390` contains authenticated profile/social views at 390 for student/teacher/admin. `g3-live-desktop-english` covers authenticated profile route shell at 1440, but its current artifact does not independently prove the photo picker flow at 1440.
- The actual upload, camera permission grant, storage persistence, and saved-avatar reload require a designated safe non-production media target and explicit owner approval. Those actions are explicitly out of scope; do not select a file, invoke camera permission, upload, or write profile/storage data.
- The just-completed #408 post-deploy artifacts confirm SHA `b50b11abc1f0e86b0dcbac8fa9875c4074738909`, live bundle `/assets/index-C3EThIAR.js`, natural loading/empty states for WIRD-14/28, and no natural error state observed. Existing SKIPPED owner-gated lifecycle items remain unproven.

## Planned files
1. `.github/workflows/live-production-role-mushaf.yml`: add this exact branch to the established read-only QA allowlist; do not change deployment triggers, production write guard, owner gates, retries, or assertions.
2. `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs`: assert this branch is UI/UX read-only and the WIRD-11 existing authenticated profile/avatar picker audit runs without enabling upload.
3. `docs/plans/2026-12-27-wird-11-profile-readonly-proof-plan.md`: this inspection/acceptance plan.
4. `docs/evidence/post-408-and-wird-11-readonly-closeout-2026-12-27.md`: append only after inspecting the exact merged-SHA post-deploy artifacts.

## Checks and workflow
- Run relevant workflow contract tests plus `npm run check` and `npm run build` locally before pushing.
- PR checks must be green on the exact same head: validate, GitGuardian, both builds, and live-production-qa. SKIPPED is not success.
- Post-merge Cloudflare Pages deployment remains automatic. Verify exact deployed SHA, `version.json`, bundle and HTTP 200 for home/login; inspect authenticated role evidence at 390/1440.
- Inspect role matrix JSON/PNGs and verify student/teacher/admin, both viewports, file chooser open/cancel empty, MIME accept list, no upload/storage mutation, no page/runtime errors.

## Acceptance criteria
- Exact deployed SHA and bundle match the merge SHA.
- Authenticated profile/drawer/avatar picker evidence is complete for all roles at 390 and 1440, with screenshots and per-state JSON.
- Existing social/profile evidence is catalogued by role and viewport; any gaps are called out rather than inferred.
- No file is selected; no camera permission is requested; no Supabase Storage upload, profile update, production write, or delete occurs.
- WIRD-11 remains PARTIAL until owner supplies an approved non-production upload target and approves the full upload/persist/reload test.
- 29-item map stays 20/7/2; Nusuk stays `not_signed_off`.
- No landing page, pricing, app UI, mascot behavior, schema/RLS/secrets, or production data changes. PR #200 remains untouched.

## Owner gates
- Upload/persistence proof and camera permission require owner-provided safe test target and approval.
- No live Nusuk raw in-app reference or parity sign-off is available in this batch.
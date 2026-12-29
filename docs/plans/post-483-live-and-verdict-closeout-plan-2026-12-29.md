# Plan — post-#483 live release and trusted-verdict closeout

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `af1b8d64ed47e9c742e84f315877fe4e32b1a4c6`
Branch: `docs/post483-live-and-verdict-closeout-2026-12-29`
Scope: one documentation-only Draft PR; no product or production mutation.

## Goal
Record exact-main post-#483 deployment/live proof and reconcile the oldest remaining safe evidence debt without promoting any blocked or partial map item.

## Preflight findings and selection
- PR #483 is merged; squash/main SHA is `af1b8d64ed47e9c742e84f315877fe4e32b1a4c6`. Its exact reviewed head was `1c1651985c4b773cf602d817f29e8401b6986e64`.
- Cloudflare deploy run 52489635856 is SUCCESS on the exact main SHA.
- Live read-only run 52489669446 is SUCCESS on the exact main SHA; its `live-filled-demo` job completed successfully.
- PR #483's exact-head `Boss verdict record` check is SUCCESS for external ID `wird-boss-verdict:pr:483:sha:1c1651985c4b773cf602d817f29e8401b6986e64`; bootstrap also reached SUCCESS after the owner verdict. The other trusted workflow event jobs were SKIPPED and will not be called passed.
- The previous audited 29-item map found no safe partial-item implementation under current owner exclusions. WIRD-14/28 require existing owner-managed authenticated LIVE_DEMO states; WIRD-17 requires a real owner-assigned upcoming teacher session; WIRD-18 requires a designated real postponement and explicit owner write approval; #06/#07/#11 remain owner-gated. No fixture, invented session, injected failure, or production write may substitute.
- Selection: one safe evidence debt — exact-main post-#483 deploy/live read-only and exact-head verdict-gate closeout. This is documentation only, not product progress.

## Files
- Create: `docs/evidence/post-483-live-and-verdict-closeout-2026-12-29.md` — source-linked release, live observations, exact-head verdict gate, limits and preserved map.
- Create: this plan at `docs/plans/post-483-live-and-verdict-closeout-plan-2026-12-29.md`.

## Verification / acceptance
1. Re-read the exact main SHA and PR #483 merge metadata.
2. Confirm deploy and live-readiness runs are terminal SUCCESS on the same full main SHA.
3. Inspect live job logs/artifacts for version.json, deployed bundle, Home/Login 390/1440, RTL, approved hero, dynamic catalogue values, and read-only mutation boundaries.
4. Confirm PR #483's trusted verdict check and bootstrap bind to its full reviewed head; keep SKIPPED event jobs distinct from PASS.
5. Reconcile the map and owner exclusions from the latest audited evidence. Do not promote any item.
6. Confirm only the two documentation files are changed; PR remains Draft; all required checks are green on its exact full head except any documented pre-verdict bootstrap gate failure, which is expected and not PASS.
7. Publish one exact-head evidence package and stop for Boss's independent verdict. No Ready transition, no self-merge, no push after that package.

## Global constraints
- No production writes/deletes, cleanup, authentication/session activation, Supabase mutations, schema/RLS/migration, secrets, or repository settings changes.
- No landing-page, price, UI, app-code, workflow, or configuration changes.
- Nusuk remains the ready-made UI/UX reference and `not_signed_off`; forms remain Bottom Sheets; crowded forms remain separate pages; prices remain dynamic from admin-managed records.
- Evidence map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED; WIRD-14 and WIRD-17 remain PARTIAL.
- PR #200 remains deferred and untouched.

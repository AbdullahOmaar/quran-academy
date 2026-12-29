# Plan — post-#484 live read-only release closeout

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact base/main SHA: `e9e13dbc1e10cbdabaf02fd01d8c4dc8b4aa108a`
Branch: `docs/post484-live-readonly-closeout-2026-12-29`
Scope: one documentation-only Draft PR; no product, workflow, or production mutation.

## Goal
Record the exact-main post-#484 Cloudflare deployment and live public read-only verification. Reassess the oldest remaining PARTIAL items for genuinely safe progress under owner constraints. If none is eligible, close one safe evidence debt only.

## Preflight findings and selection
- PR #484 merged into main as `e9e13dbc1e10cbdabaf02fd01d8c4dc8b4aa108a`; the main branch API resolves to this full SHA.
- Cloudflare deploy run [52501202349](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52501202349) completed SUCCESS on that exact SHA.
- Post-deploy live public read-only run [52501233943](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52501233943) completed SUCCESS; its `live-filled-demo` job ran on the same exact SHA.
- Live workflow evidence reports `expectedSha=deployedSha=e9e13dbc1e10cbdabaf02fd01d8c4dc8b4aa108a`, bundle `/assets/index-D--jf9YD.js` HTTP 200, Home and Login at 390/1440, Arabic RTL, approved hero, and admin-managed public plans read live.
- Production evidence records `authentication=none`, `productionWrites=0`, `productionDeletes=0`, and `supabaseMutations=[]`. The two POST requests are read-only `public_academy_plans` RPC reads. `strictConsoleErrors=false`; empty error arrays are not a strict-console pass.
- Main TypeScript build run [52501202352](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52501202352) was IN_PROGRESS during preflight, active in the axe-core WCAG audit. Do not claim terminal success unless re-observed before publishing the exact-head package.
- The prior audited partial gate was re-read. No partial item is eligible for genuine safe advancement: WIRD-14/WIRD-28 still require existing owner-managed natural authenticated LIVE_DEMO identities/state; WIRD-17 requires a real owner-assigned upcoming teacher session; WIRD-18 requires a designated real postponement request/session and explicit owner approval for any production write. #06/#07/#11 remain owner-gated; #438/#439 are excluded; #200 remains deferred.
- Selection: one safe evidence debt — exact-main post-#484 deploy/live read-only verification and artifact/provenance closeout. This is documentation only, not product progress or partial-item promotion.

## Files
1. Create this plan at `docs/plans/post-484-live-readonly-closeout-plan-2026-12-29.md`.
2. Create `docs/evidence/post-484-live-readonly-closeout-2026-12-29.md` with exact-main deploy/live run evidence, artifacts and digests, observed route/price/mutation boundaries, partial eligibility rationale, and preserved project state.

## Verification / acceptance
1. Confirm main still resolves to the exact full SHA above.
2. Confirm deploy and live-readiness runs are terminal SUCCESS on that exact SHA.
3. Inspect the live job log and same-run artifacts for SHA parity, bundle HTTP status, Home/Login 390/1440, RTL, approved hero, dynamic plan catalogue, and mutation boundaries.
4. Recheck the main build run status and record its exact terminal state if it completes; never mix it with deploy/live evidence.
5. Confirm only the two planned documentation files changed; one Draft PR only.
6. Wait for all required exact-head PR checks to reach terminal state, then publish one exact-head evidence package and stop for Boss's independent verdict.

## Global boundaries
- No production authentication, writes/deletes, cleanup, session/customer mutation, Supabase mutation, migrations, schema/RLS, secrets, account changes, or repository settings changes.
- No app/UI/workflow/configuration/pricing/landing changes. Landing page stays unchanged.
- Nusuk remains the ready-made UI/UX reference and `not_signed_off`; no greenfield redesign or parity claim.
- Forms remain Bottom Sheets from beneath the visible/pressable bottom bar with internal scrolling; crowded flows remain separate pages.
- Prices remain dynamic from admin-managed records; do not hardcode or alter them.
- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. WIRD-14 and WIRD-17 remain PARTIAL; no promotion.
- PR #200 remains deferred and untouched.
- Keep Draft. No Ready transition, assistant-authored PASS, self-merge, or push after the exact-head evidence package.

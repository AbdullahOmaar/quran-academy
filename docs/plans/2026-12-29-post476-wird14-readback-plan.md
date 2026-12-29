# Plan — post-#476 production readback and WIRD-14 evidence boundary

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `c323e97a6b50052ea49e7e9ec23bc5ed85d58022`
Branch: `docs/post476-wird14-readback-2026-12-29`
PR: one Draft PR only; no Ready transition, no self-PASS, no self-merge.

## Selected partial item

**WIRD-14 — natural learning-route backend error evidence (PARTIAL).**

The current 29-item ledger remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. PARTIAL items are #06, #07, #11, #14, #17, #18, #28; BLOCKED are #16 and #25. Excluding owner gates #06/#07/#11 and the explicit exclusions LIVE_DEMO and #438/#439, #14 is the oldest remaining partial. This batch is limited to #14's evidence boundary and the post-#476 public readback.

The classifier/provenance defect addressed by #474 is already fixed in main: natural backend HTTP evidence requires the exact trusted HTTPS Supabase origin and an allowed read-only request; browser transport failures remain a separate diagnostic class. Existing focused tests cover foreign/missing/insecure origins, unapproved POSTs, and blocked mutations. Do not duplicate that work.

The only outstanding acceptance evidence for #14 is a naturally observed backend HTTP failure on the authorized authenticated learning route. It cannot be produced safely here: no owner-approved authenticated test identity/credential is authorized, LIVE_DEMO is excluded, and no synthetic/intercepted failure is acceptable. Therefore #14 must remain PARTIAL.

## Pre-work inspection

- Main is `c323e97a6b50052ea49e7e9ec23bc5ed85d58022`, the squash merge of #476.
- The only open PR is deferred #200; it is untouched.
- The #476 post-merge public read-only run is `52459122885`, workflow job `162283463952`, terminal SUCCESS, with exact head SHA `c323e97a6b50052ea49e7e9ec23bc5ed85d58022`.
- Its exact production readiness record reports expectedSha=deployedSha=`c323e97a6b50052ea49e7e9ec23bc5ed85d58022`, bundle `/assets/index-DV3klCoR.js` HTTP 200, Home and /login at 390px and 1440px, viewport/document/body width parity, Arabic RTL, canonical hero, live admin-managed package values 8/$40, 12/$55, 16/$70 USD, three visible role buttons at both widths with no clicks, rawBackendError=false, authentication=none, productionWrites=0, productionDeletes=0, supabaseMutations=[], consoleErrors=[], runtimeErrors=[].
- `strictConsoleErrors=false` in that run; the empty error arrays are observations, not a strict-console gate.
- The stale-price negative fixture deliberately blocks public catalogue RPC requests and proves stale localStorage values are not rendered. Those controlled transport failures are not natural backend error evidence for WIRD-14.
- Direct container DNS was unavailable during this inspection; the authoritative live proof is the exact-SHA GitHub Actions production browser run above, not a local curl claim.

## Planned files

1. `docs/plans/2026-12-29-post476-wird14-readback-plan.md` — this plan, committed before the evidence closeout.
2. `docs/evidence/post-476-wird14-readback-2026-12-29.md` — exact live production readback, evidence classification, run/artifact references, and unchanged 29-item map.

No application code, UI/CSS, workflow, pricing, auth/session, schema/RLS/migrations/secrets, production data, landing page, Nusuk assets, or #200 changes.

## Validation and acceptance

- Confirm this branch starts at the exact base SHA and contains only the two planned documentation files.
- Re-read the exact production run/job and artifact metadata; do not infer live state from a green workflow name alone.
- Run the repository's normal PR validation/build workflows on the final exact head. Every required check must reach terminal SUCCESS on that same head. Any SKIPPED or absent check is explicitly listed and is not treated as success.
- Verify the PR remains Draft/open and that #200 remains the only other open PR.
- Publish one exact-head evidence comment only after all checks are terminal; re-read the comment and PR head.
- Keep WIRD-14 PARTIAL, WIRD-17 PARTIAL, the map 20 PROVEN / 7 PARTIAL / 2 BLOCKED, and Nusuk `parityStatus=not_signed_off`.
- No authentication, LIVE_DEMO, session creation, synthetic/intercepted errors, production writes/deletes, or cleanup.
- Stop for Boss independent judgment. No Ready transition, agent PASS, or self-merge.

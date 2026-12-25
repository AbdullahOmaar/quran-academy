# Post-merge evidence ledger — PR #379 (2026-12-25)

## Exact release and CI verdict
- PR #379 branch: `fix/wird-bottom-sheet-admin-desktop-qa-2026-12-25` (no remote branch ref remains after merge).
- PR head `b13a7e7d352a51515113870af1d690c8355e8332`; squash merge/main `8b9bfdd054c272bb3e486fbe48c28bcd4c94288a`.
- PR head tree and merge tree are identical: `77d65d37f18fe27715c0ebcf82aac6b2f937f477`.
- PR exact-head checks were green before merge. Post-merge on the exact merge SHA: build `51821506808`, deploy `51821506832`, live-filled-demo `51821530521`, post-deploy role QA `51821928888`: all SUCCESS.

## Deployment-order audit
Deploy completed 17:24:47Z; live-filled-demo completed 17:28:09Z; post-deploy role QA completed 17:36:45Z; main push build completed 17:36:57Z. Deploy is followed by live-filled-demo (which rebuilds the exact deployed commit for bundle parity), then post-deploy role QA (which pins the exact SHA/bundle). PR exact-head build checks were already green before merge and the merge tree is identical to the PR tree. The 12-second ordering difference between the post-deploy run and main push build is not a bypass; no extra serialized gate is justified.

## Live evidence
- Artifact `17862178448`: deployed SHA `8b9bfdd054c272bb3e486fbe48c28bcd4c94288a`; bundle `/assets/index-OdVIUiqZ.js` HTTP 200; home/login screenshots at 390/1440; zero runtime errors.
- Quick Access role screenshots at 390 are isolated local fixtures, not authenticated production sessions.
- Artifact `17862890615`: authenticated student/teacher/admin evidence. Admin plan editor draft was local only, restored to baseline, Save not clicked, `writeRequests=[]`.
- Live admin-managed packages at both widths: 8/40 USD, 12/55 USD, 16/70 USD.
- WIRD-14 route audit: 6 authenticated routes (3 roles × 390/1440), end-scroll and disclosure open/close/restore, zero writes/deletes and zero runtime errors. Natural inventory had no loading state and no error alert for all roles; WIRD-14 remains PARTIAL.
- Bottom Sheet matrix passed for all roles at 390/1440, with internal scrolling and visible bottom navigation. Nusuk comparison is directional only; `parityStatus=not_signed_off`.

## Partial and owner-blocked outcomes
- WIRD-14: PARTIAL; route/current empty coverage is proven, but full natural loading/empty/error matrix is not.
- WIRD-22: PARTIAL for current post-#379 revalidation because dedicated post-deploy capture was SKIPPED (branch absent from merged-batch routing). #376 proof remains historical on its own deployed SHA.
- WIRD-28: PARTIAL; dedicated post-deploy matrix was SKIPPED. Previous 36-state evidence used client-side read-only fault injection for empty/error, not natural backend states.
- WIRD-17: PARTIAL/BLOCKED-OWNER; no legitimate assigned student/teacher session was visible. No session/class/link was created.
- P-3A-12 artifact `17862506626`: BLOCKED-OWNER, missing `LIVE_DEMO_ALLOW_PRODUCTION_WRITES` and `LIVE_DEMO_POSTPONEMENT_SESSION_ID`; no write attempted.
- No production writes/deletes, migrations, schema/RLS/RPC changes, secret changes, account/session creation, price edits, or cleanup.

## Screenshot SHA256 manifest (artifact 17862178448)
| Screenshot | SHA-256 |
|---|---|
| `live-production-readiness/home-390.png` | `3fb971a181650a282ffe4ec68a3247d29d434cbf511fc97a6fa91bae63eca219` |
| `live-production-readiness/login-390.png` | `b6ac207eaf4d44a7b3303231e8d3ed3f3a7620f8e704be1974352156228ccd12` |
| `live-production-readiness/home-1440.png` | `9987a9eae0f72bc4a861752b9095705a25bf0d960c920b7c6eae19230705deb3` |
| `live-production-readiness/login-1440.png` | `826efac473b25c624d8e61359ea38b4ac8c9582288d020788262be4f11c4021b` |
| `live-production-readiness/quick-access-admin-390.png` | `9983d83a830264eff964742d1dfbae23c93299f1b7facbed2432737f3a1ce599` |
| `live-production-readiness/quick-access-teacher-390.png` | `25c116d7838436bc1e28fa80e6f16e6f0ffb18ac48ba9dce7ea018dcf5f50427` |
| `live-production-readiness/quick-access-student-390.png` | `41404dc62071eb504bf60c17fb389a68f889acb6d1c2eb732062a07735dfa78e` |
| `role-bottom-sheet-matrix/admin-plan-editor-sheet-mobile-390.png` | `a02da889d09139d9dda14550b7f77f5d7df0ff77ceb8ef1b8b91c131fcd3162d` |
| `role-bottom-sheet-matrix/admin-plan-editor-sheet-desktop-1440.png` | `604c87d0bae4df521edbf21735111bfbbb95df2c053442bb66c1bba1fe58a5bd` |

## Historical failure ledger
### #376 old head `34f00850b43a853c95262a2624770ef23e9cfcdf`
- live-production-qa run `51794310494` failed with shell parse error: `unexpected EOF while looking for matching `"`` at generated shell line 68; it also failed closed because WIRD-22/WIRD-28 post-deploy flags were not enabled.
- Validate `51794310583` and build runs `51794310485` / `51794304960` failed stale source-contract assertions: post-deploy read-only classification after merge, and WIRD-26 classification when production-write opt-in was enabled.
- Root cause: workflow shell syntax plus stale contracts, not production DB/schema. GitGuardian passed.
### #378 old head `18dbbda6e2bfed0843c9c33e52f700c50a339492`
- Validate `51804433670` and build runs `51804433749` / `51804425230` failed assertion `teacher waiting capture is read-only and records the owner blocker` in the UI/UX-only contract (expected=true, actual=false).
- Live-production-qa run `51804433717` completed SUCCESS. This was a source-level assertion mismatch, not a live production failure.

## #377 closeout
- Merged as `4b085e7e854a583e7476b33259ab602f99b1c827`; post-deploy live QA run `51802546737` SUCCESS on that exact SHA.
- Artifacts: `17855700800` role/route evidence, `17855316889` Nusuk official comparison, `17854798236` diagnostics.
- New proof: sanitized student/teacher customer-visible lesson-title assertions prevent UUID suffix leakage; proof-only, no runtime change.
- WIRD-10 was the only promotion in that batch; map total became 19 proven / 7 partial / 3 blocked. #14/#28 remained partial; #17 partial/owner-blocked; Nusuk not_signed_off.

## P-3A-12 canonical record
Connected Linear and Notion searches for `P-3A-12` did not identify a canonical Ous record. No unrelated record was edited as a substitute; this repository record is durable evidence pending owner identification of the canonical record.

## Product constraints preserved
Official Nusuk remains the ready UI/UX reference; no redesign from zero. Forms remain Bottom Sheets below the bottom bar with internal scrolling and visible/pressable navigation. Prices remain dynamic from admin-managed records; no price edit/save. Dormant features keep “قريبًا” instead of raw technical errors. Landing untouched; #200 untouched.


## Post-#380 correction — 2026-12-25

- PR #380 merged as `8c081c6a5f5fef0231ea14f59a982351cfea5107`; post-deploy role/Mushaf run `51828579440` succeeded on the exact merge SHA.
- The exact post-deploy WIRD-22 proof now exists (artifact `17865645564`): authenticated teacher linkage, four natural `teacher_availability` GET 200 responses, local draft/remount baseline at 390/1440, zero writes/errors. This closes the prior missing post-deploy proof and promotes #22 to PROVEN.
- WIRD-14 remains PARTIAL (six authenticated route captures, natural empty messages, no natural loading/error evidence). WIRD-28 remains PARTIAL (36 captures, but empty/error use client-side read-only fault injection).
- Updated map: **20 proven / 6 partial / 3 blocked**; #17/#18 remain owner-blocked within PARTIAL; Nusuk `not_signed_off`.
- Full artifact IDs, hashes, release screenshots, package evidence, Bottom Sheet evidence, and no-write boundaries are recorded in `docs/evidence/post-380-readback-2026-12-25.md`.

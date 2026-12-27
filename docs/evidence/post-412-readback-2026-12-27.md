# Post-#412 live evidence readback — 2026-12-27

## Verdict

PR #412 is merged and its post-deploy live QA is complete. This readback records only evidence observed on the named SHA/run. It does not promote any 29-item status without satisfying that item's full acceptance criteria.

## Exact revision and checks

- PR: [#412](https://github.com/AbdullahOmaar/quran-academy/pull/412)
- PR head: `e32d8f989b593eed05a8f2db0702308bc69b9220`
- Merge commit / `main` / deployed SHA: `1a29ede4423299f9e01fb5c468f9312341e6668f`
- PR live QA: [run 52034974055](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52034974055) — SUCCESS.
- Post-deploy live QA: [run 52037973693](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52037973693) — SUCCESS on the merge SHA.
- The five required PR check runs all completed SUCCESS on the exact PR head: `validate`, `GitGuardian Security Checks`, `build` (both independent runs), and `live-production-qa`. No required check was SKIPPED.

## Live deployment proof

From `live-production-readiness/summary.json` in artifact 17947427249:

- Origin: `https://wirdacademy.pages.dev`.
- `expectedSha=deployedSha=1a29ede4423299f9e01fb5c468f9312341e6668f`.
- `/version.json`, index, and bundle returned HTTP 200.
- Bundle: `/assets/index-C3EThIAR.js`.
- Home and Login capture step passed at 390 and 1440.
- Authenticated student, teacher, and admin role matrix passed at 390 and 1440; visible routes and learning routes passed with `runtimeErrors=[]`.
- Bottom Sheets passed across student/teacher/admin at 390 and 1440.
- 390px bottom-navigation end-scroll passed for all three roles.
- Public admin-managed plans passed at 390 and 1440, including cache fallback. No price was edited or saved.

## Student/teacher assignment and readiness

Post-deploy artifact [17947103288](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52037973693/artifacts/17947103288), digest `sha256:d42fe07e93243aa5198152b193cb01c0a24159f761e1c9080229a8c28edc64e4`, contains 12 JSON/PNG captures:

- Student: home, classes/postponement, and calendar at 390×844 and 1440×1000.
- Teacher: home and calendar at 390×844 and 1440×1000.
- All captures are pinned to the exact deployed SHA and bundle above.
- No upcoming assigned student or teacher class was present; the UI showed the corresponding waiting states. No meeting link was fabricated, no postponement form was exposed without a real planned class, no raw backend text or horizontal overflow was recorded.
- Mobile bottom navigation remained visible at 390; desktop layout was 1440.
- `productionWrites=0`, `productionDeletes=0`, `runtimeErrors=[]`, and `blockedMutations=[]`.

This proves correct empty/readiness presentation, not a real assigned lesson or completed lesson lifecycle.

## WIRD-14 / WIRD-28 natural-state observation

PR QA artifact [17946860764](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52034974055/artifacts/17946860764), digest `sha256:155f96a725631b42eb170606ad1022708756b5512d810890e327c9b8ca51f60c`, contains six authenticated role/viewport JSON records and screenshots for student/teacher/admin at 390 and 1440.

- This natural observation is pinned to the then-live pre-merge SHA `751790d4220beb3cebf69c5573f228fcedb5db7f` and bundle `/assets/index-C3EThIAR.js`; it is not misrepresented as a capture on the later merge SHA.
- Natural loading and empty states were observed.
- Natural backend error was `not_observed` in all six role/viewport records.
- No response interception or injected error was used.
- `runtimeErrors=[]`, `rawBackendLeaks=[]`, `blockedMutations=[]`, `productionWrites=0`, and `productionDeletes=0`.
- The post-deploy run's outcome classified the natural WIRD-14/28 audit as `not_required` for this UI/UX-only deployment; it did not silently count a skipped post-deploy natural audit as proof.

Therefore WIRD-14 and WIRD-28 remain PARTIAL.

## Explicitly not proven / owner-gated

The post-deploy outcome artifact [17947427249](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52037973693/artifacts/17947427249), digest `sha256:da47f89307894166853d978c290656a050ef90e1bb25ecf058153f0a89bbfbeb`, reports:

- Real class lifecycle: `not_run_by_owner_ui_ux_order`.
- Live lesson/assessment and Mushaf sync: owner-blocked by missing `LIVE_DEMO_MUSHAF_SESSION_ID`.
- Postponement persistence: owner-blocked by missing `LIVE_DEMO_POSTPONEMENT_SESSION_ID` and explicit production-write authorization.
- No real class/session was created or reused; attendance, assessment, homework, postponement, and two-account word sync were not executed.
- Admin pricing edit remained owner-blocked; no price change was saved.

The WIRD-17/18 read-only waiting-state audit succeeded, but the absence of owner-assigned real sessions means #17 and #18 remain PARTIAL. A successful empty-state audit is not a lifecycle proof.

## #411 preservation and branch closure

- #411 remains closed unmerged; its branch search returns no branch.
- The unique workflow-routing behavior and teacher-waiting contract assertions were carried forward into the merged #412 tree under the canonical #412 branch identifier.
- The original plan is preserved at `docs/plans/2026-12-27-wird-17-18-post409-readonly-plan.md`.
- #412 is merged and its branch search returns no branch.
- No unique #411 file content was discarded. No tag was created because the source plan and carried-forward code/test changes are present in `main`.

## Artifact retention

Artifacts referenced above are GitHub Actions artifacts, not permanent Git blobs. Their listed expiration dates are 2027-01-26 (or 2027-01-10 for official Nusuk comparison/diagnostic artifacts). This readback preserves the exact artifact IDs and digests so the source can be verified while retained; it does not claim that PNG/JSON ZIP payloads have been copied into the Git tree.

## 29-item disposition after #412

- **20 PROVEN / 7 PARTIAL / 2 BLOCKED** — unchanged.
- Partial: #06, #07, #11, #14, #17, #18, #28.
- Blocked: #16, #25.
- #06 requires a raw in-app Nusuk 390 reference from the owner; #07 requires an owner-approved internal token source; #11 requires an approved non-production writable media target.
- #14/#28 still lack a natural backend error observation.
- #17 requires an owner-assigned real teacher session; #18 requires an owner-designated postponement session and explicit write authorization.
- #16 still requires the owner-approved Mushaf session and two authorized accounts; #25 requires an owner decision on admin messaging permission.
- `parityStatus=not_signed_off`. Official store assets are directional comparisons, not raw in-app Nusuk screens.

No production writes/deletes, sessions, account changes, pricing changes, schema/RLS/secrets changes, cleanup, or landing-page changes occurred. PR #200 remains untouched and deferred.

# Post-#414 deployment and evidence readback — 2026-12-27

## Verdict

PR #414 is merged, its branch is deleted, Cloudflare Pages deployed the merge SHA, and the post-deploy live role verification completed SUCCESS. This record preserves the exact evidence and explicitly distinguishes completed checks from SKIPPED owner-gated or out-of-scope steps. It does not promote any item in the 29-item map.

## Exact revision and required PR checks

- PR: [#414](https://github.com/AbdullahOmaar/quran-academy/pull/414)
- PR head: `7d926310341abf59040d6861c342115fbc130bbf`
- Merge commit / `main` / deployed SHA: `c0619973de24d686fd167c2a46d101803248ada1`
- All five required PR checks completed SUCCESS on the exact PR head: `validate`, `GitGuardian Security Checks`, both independent `build` runs, and `live-production-qa`.
- PR live QA run [52042095313](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52042095313): SUCCESS.
- PR natural WIRD-14/28 artifact [17949308956](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52042095313/artifacts/17949308956), SHA-256 of downloaded ZIP: `9cecfe011e100200caa7dd91aee3e6bbde61375ef19fd39d0ad162a05c1a7b84`.

## Merge, branch closure, and automatic deployment

- PR #414 is closed with `merged=true`; merge SHA is `c0619973de24d686fd167c2a46d101803248ada1`.
- `main` points to that exact SHA.
- The branch `qa/wird-14-28-natural-post413-live-audit-2026-12-27` returns GitHub 404 (deleted after merge).
- Cloudflare Pages deploy run [52044489553](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52044489553): SUCCESS on the exact merge SHA.
- Post-merge TypeScript build run [52044489547](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52044489547): SUCCESS on the exact merge SHA.
- Live filled-demo run [52044509850](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52044509850): SUCCESS on the exact merge SHA.
- Post-deploy live role verification [52044892986](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52044892986): SUCCESS on the exact merge SHA.

## Post-deploy visual and authenticated evidence

Artifact [17950770001](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52044892986/artifacts/17950770001), downloaded ZIP SHA-256 `f974db8b4be519ad1e5979c84068445dca319f110945e6804ce73a9091886a62`:

- `live-production-readiness/summary.json`: expected SHA = deployed SHA = `c0619973de24d686fd167c2a46d101803248ada1`; live bundle `/assets/index-C3EThIAR.js`, HTTP 200.
- Home and Login were captured at both 390×844 and 1440×1000. Their document/body widths matched the viewport; Arabic RTL was recorded.
- Public package catalogue showed three live admin-managed plans: 8 sessions / 40 USD, 12 sessions / 55 USD, 16 sessions / 70 USD. No prices were edited or saved.
- `live-role-screen-matrix/summary.json`: `authenticated_supabase`, 94 route records across student/teacher/admin at 390 and 1440, SUCCESS, `runtimeErrors=[]`.
- The authenticated matrix includes avatar-picker open/cancel evidence only; it does not establish upload/save/reload. WIRD-11 remains PARTIAL.
- The public landing shows the approved static Quran-book artwork; no animated mascot was introduced on the landing page.
- Official Nusuk comparison artifact [17950307410](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52044892986/artifacts/17950307410) is store-asset directional comparison only, not a raw in-app 390 reference. `parityStatus=not_signed_off`.

## WIRD-14/28 natural-state evidence

PR artifact `17949308956` contains six authenticated JSON captures (student/teacher/admin × 390/1440) and 24 screenshots, pinned to the then-live SHA `59f0749fa29ae736e78b11fde949cdeef5e38e24` and its exact bundle.

- Natural loading and empty states were observed.
- Natural backend error was `not_observed`.
- `productionWrites=0`, `productionDeletes=0`, `blockedMutations=[]`, `runtimeErrors=[]`, `rawBackendLeaks=[]`, and `failures=[]`.
- WIRD-14 and WIRD-28 remain PARTIAL. A successful natural audit does not mean the error state was observed.

## Explicit post-deploy SKIPPED steps — not proof

The post-deploy role verification run [52044892986](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52044892986) completed SUCCESS overall, but the dedicated WIRD-14/28 natural audit and WIRD-17/18 schedule-readiness steps were SKIPPED because #414 was missing from the merged-PR selectors. They are not counted as post-deploy evidence. Production class/session lifecycle, attendance, evaluation, homework, postponement, and two-account Mushaf synchronization were also SKIPPED under the read-only/owner-controlled scope; they are not PASS.

This next batch adds explicit post-deploy selectors and makes the required read-only WIRD-14/28 and WIRD-17/18 evidence part of the UI/UX-only evaluator. It does not enable production writes or synthetic error injection.

## 29-item disposition and owner blockers

The map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**, unchanged.

- PARTIAL: #06, #07, #11, #14, #17, #18, #28.
- BLOCKED: #16, #25.
- #06 requires an owner-supplied raw in-app Nusuk 390 screenshot for a like-for-like comparison.
- #07 requires an owner-approved internal token source or explicitly approved values.
- #11 requires an approved non-production writable media target for upload/save/reload proof.
- #14/#28 still require a natural backend error observation; none was observed in #414.
- #17 requires an owner-assigned real upcoming teacher session.
- #18 requires an owner-designated postponement session and explicit production-write authorization.
- #16 requires the owner-approved Mushaf session and two authorized accounts; #25 requires the owner decision on admin messaging permission.
- Nusuk remains `parityStatus=not_signed_off`.

No production writes/deletes, class/session creation, account changes, pricing edits, schema/RLS/secrets changes, cleanup, or landing-page changes occurred. PR #200 remains deferred and untouched.

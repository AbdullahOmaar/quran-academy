# Post-#483 exact-main live verification and trusted-verdict closeout

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact production/main SHA: `af1b8d64ed47e9c742e84f315877fe4e32b1a4c6`
Merged PR: [#483](https://github.com/AbdullahOmaar/quran-academy/pull/483)
Reviewed PR #483 head: `1c1651985c4b773cf602d817f29e8401b6986e64`
This record is read-only evidence. It does not claim product completion or map promotion.

## 1. Merge and deployment (GitHub-observed)
- PR #483 merged at 2026-12-29T09:18:14Z; squash/main SHA is `af1b8d64ed47e9c742e84f315877fe4e32b1a4c6`.
- Main branch API resolves to that exact full SHA.
- Cloudflare Pages deploy run [52489635856](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52489635856): terminal SUCCESS; job `deploy` SUCCESS on the exact main SHA.
- Post-deploy live read-only run [52489669446](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52489669446): terminal SUCCESS; job `live-filled-demo` SUCCESS, workflow head SHA exactly equals main.
- Local container DNS could not resolve `wirdacademy.pages.dev`; therefore this live observation is attributed to the production Playwright workflow and its artifacts/logs, not to local curl.

## 2. Live production read-only observations (workflow evidence)
Source: successful `live-filled-demo` job log for run 52489669446 and artifacts from the same run.

- Origin: `https://wirdacademy.pages.dev`.
- `version.json`: version `2.0.0`; `expectedSha=deployedSha=af1b8d64ed47e9c742e84f315877fe4e32b1a4c6`.
- Served JS bundle: `/assets/index-D--jf9YD.js`, HTTP 200.
- Bundle parity: expected/live bundle path matches; local and live SHA-256 both `c04a224aca5606fa0747a9c1d668984c71dc0e79aa6f61cc515305bd56f70528`.
- Home `/` and `/login` captured at 390px and 1440px. Each reports viewport/document/body widths equal to the target width; root metadata is `lang=ar`, `dir=rtl`.
- Approved Home hero remains `رحلتك مع القرآن تبدأ بوِرد`; public Home mascot count is zero.
- Public Home/Login captures report `rawBackendError=false`.
- Three admin-managed public plans were read live at both widths: 8 sessions / 40 USD, 12 / 55 USD, and 16 / 70 USD. The featured plan remains 12 / 55 USD. These are observations of the canonical live catalogue; no price, plan, or activation was changed.
- Admin/teacher/student quick-access buttons are visible at 390px and 1440px. This is visibility-only: no button was clicked, no authentication or role activation occurred.
- Readiness summary: `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`, `consoleErrors=[]`, `runtimeErrors=[]`.
- The observed POST requests are read-only `/rest/v1/rpc/public_academy_plans` reads. They are not production mutations.
- Important limit: `strictConsoleErrors=false`; empty error arrays are not a strict-console pass.
- The separate price-freshness test intentionally seeded stale values in browser-local storage and blocked browser-local RPC requests to test fail-closed behavior. Its induced `net::ERR_FAILED` events are fixture/test interceptions, not a claim of natural public-route failures.

Artifacts from run 52489669446:
- `live-public-readiness-390-1440`: ID `18132150430`, SHA-256 `5fab4b3f108f2252bb05f83e5f4d8960df8542232bbaa66ee901736bccb2d9c2`.
- `live-public-price-freshness-390-1440`: ID `18131252877`, SHA-256 `79d46ca61773e0a60d62b59d45420f29a0803e634c4c3c78a7618c0b36c3cfba`.
- `live-bundle-parity`: ID `18131926320`, SHA-256 `5f2c8f3945e76a57529b7e7ffd7745e940fd1ae88b846aeb40ec31c50d70718b`.
- `live-home-390`: ID `18131736118`.
- `live-home-desktop-english`: ID `18132295235`.

## 3. PR #483 trusted verdict record (separate exact-head evidence)
Reviewed PR head: `1c1651985c4b773cf602d817f29e8401b6986e64`.

- Owner PASS comment: [8180662760](https://github.com/AbdullahOmaar/quran-academy/pull/483#issuecomment-8180662760), containing the full exact-head verdict.
- Trusted exact-head check `Boss verdict record`: SUCCESS, external ID `wird-boss-verdict:pr:483:sha:1c1651985c4b773cf602d817f29e8401b6986e64`; [check details](https://github.com/AbdullahOmaar/quran-academy/runs/162382969427).
- PR-head bootstrap `Boss verdict record (bootstrap)`: SUCCESS on the same exact SHA; [run 52489625579](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52489625579).
- Exact-head build×2, validate×2, GitGuardian, preview-eligibility, and live-production-qa all report SUCCESS on that reviewed PR head.
- The two other event jobs (`Publish trusted exact-head verdict check and draft guard`, `Refresh trusted verdict check after comment or manual dispatch`) are SKIPPED in bootstrap run 52489625579; SKIPPED is not counted as PASS.
- PR #483 is closed/merged and its feature branch is no longer the active work branch. No additional action was taken on it in this batch.

## 4. Partial-item eligibility and selected safe evidence debt
The prior audited record `docs/evidence/post-478-live-readonly-and-partial-gate-2026-12-29.md` was re-read from main. It found no partial item eligible for safe product progress under current owner constraints:

- WIRD-14 / WIRD-28: natural authenticated production state requires existing owner-managed LIVE_DEMO identities; fixtures/public-only checks cannot substitute.
- WIRD-17: requires a real owner-assigned upcoming teacher session; none may be invented or created.
- WIRD-18: requires a designated real postponement request/session and explicit owner production-write approval; no request may be created, approved, rejected, or persisted.
- #06 / #07 / #11 remain owner-gated; #438 / #439 remain excluded.
- #200 remains deferred and untouched.

Selection for this batch: one safe evidence debt — post-#483 exact-main deploy/live read-only verification and exact-head trusted-verdict closeout. This is a documentary evidence update only, not a product feature or partial-item promotion.

## 5. Main TypeScript build status at capture
Main TypeScript build run [52489635828](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52489635828) was still IN_PROGRESS at the time of this evidence capture. Its active step was the axe-core WCAG 2.1 A/AA and 12px text audit. No terminal SUCCESS is claimed here; this is separate from the already-terminal deploy and live-readiness runs. Update this record only if a later terminal result is observed before the PR evidence package is published.

## 6. Preserved project boundaries
- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.
- WIRD-14 and WIRD-17 remain PARTIAL; WIRD-28 and WIRD-18 remain PARTIAL.
- Nusuk remains `not_signed_off`; it remains the ready-made UI/UX reference, not a from-zero redesign.
- Existing forms remain Bottom Sheets; crowded flows remain separate pages.
- Pricing remains dynamic from admin-managed records; no price or plan changes.
- Landing page remains unchanged; public mascot count remains zero.
- No production authentication, writes/deletes, session/customer mutation, cleanup, Supabase mutation, migrations, schema/RLS, secrets, account changes, or repository settings changes.
- PR #200 remains deferred and untouched.

## 7. Review boundary
This PR is documentation-only. Keep it Draft, publish one exact-head evidence package after its checks are terminal, and stop for Boss's independent verdict. No Ready transition, assistant-authored PASS, self-merge, or push after the exact-head package.

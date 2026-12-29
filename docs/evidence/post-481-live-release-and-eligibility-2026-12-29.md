# Post-#481 live release verification and partial-item eligibility

Date: 2026-12-29 (EET)
Repository: AbdullahOmaar/quran-academy
Main / production SHA: 83642cc387b395e0ca816a022934e6870df25360
Merged PR: #481
Branch: docs/post481-live-release-evidence-2026-12-29
Status: evidence-only record; no product completion or map promotion is claimed.

## 1. #481 verdict, merge, and deployment

- Boss posted exact-head PASS for PR #481 in top-level comment [8179419287](https://github.com/AbdullahOmaar/quran-academy/pull/481#issuecomment-8179419287), naming exact head `fa88b74a635416aea21c68af72a09d9ae52a1823`.
- PR #481 is closed/merged; GitHub reports merged_at=2026-12-29T08:27:11Z and merge commit `83642cc387b395e0ca816a022934e6870df25360`.
- Main merge commit message is `docs(evidence): verify post-#480 live release and trusted verdict gate (#481)`; it is a squash merge.
- Automatic Cloudflare Pages trigger: run [52481641493](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52481641493), job `deploy`, terminal SUCCESS. The job's deployment-hook request completed successfully.
- Post-deploy public read-only readiness: run [52481677673](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52481677673), job `live-filled-demo`, terminal SUCCESS, checked out the exact merge SHA above.
- Live readiness artifact `live-public-readiness-390-1440`: ID `18128465657`, SHA-256 `14d4e57e37e17f7b41a1b9b1e64199b18fe75f0af9af52ac6142ea2ceab412c4`.
- Supporting artifacts from the same exact-main run:
  - `live-bundle-parity`: ID `18127497609`, SHA-256 `4f940cbee30a8d8f2e0c479fbf947c7ac9ea95b2bdbc63f06931b7167653a754`.
  - `live-public-price-freshness-390-1440`: ID `18126928600`, SHA-256 `0fcc89b0c45740fc6c70b42149fa020b8de522cb9d0e0a84a2e33aef492874dc`.
  - `live-home-390`: ID `18127362844`.
  - `live-home-desktop-english`: ID `18126828771`.
  - `g3-live-desktop-english`: ID `18128465702`.

## 2. Exact live version, Home/Login, plans, and public errors

Source: terminal job logs from run `52481677673`, including `LIVE PRODUCTION EXACT-COMMIT READINESS PASS` and `LIVE ADMIN-MANAGED PRICE FRESHNESS PASS`.

- Exact version proof: `expectedSha=deployedSha=83642cc387b395e0ca816a022934e6870df25360`; `version.json` reports version `2.0.0` and the same SHA.
- Served JavaScript entry: `/assets/index-D--jf9YD.js`, HTTP 200; exact live bundle parity check passed against the exact deployed commit.
- Home and `/login` were directly captured at 390px and 1440px. For all four captures, viewport/document/body widths matched exactly; root was Arabic RTL.
- Approved Home hero was visible: `رحلتك مع القرآن تبدأ بوِرد`.
- Canonical active admin-managed plans were read from the live public catalogue at 390px and 1440px:
  - 8 sessions / 40 USD.
  - 12 sessions / 55 USD.
  - 16 sessions / 70 USD.
  All three cards contained their descriptions/features; the 12-session plan alone was featured.
- The live price-freshness proof repeated catalogue reads at 375px, 390px, and 1440px. It seeded stale browser-local cached values and blocked one browser-local RPC request to prove stale values are not rendered; the live canonical prices remained stable. These are browser-test conditions, not production data changes.
- Three quick-access buttons (admin, teacher, student) were visible at both 390px and 1440px. They were observed only: `quickAccessButtonClicks=0`; no authentication, session injection, or role activation.
- All four public route/viewport captures reported `rawBackendError=false`; `consoleErrors=[]`; `runtimeErrors=[]`; public Home mascot count was zero.
- Strict-console limitation: `strictConsoleErrors=false`. This record does not claim strict-console enforcement passed.
- Read-only boundary: `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`. The two observed POSTs were read-only `public_academy_plans` RPC reads.
- The local execution container could not resolve `wirdacademy.pages.dev`; the production observation is therefore attributed to the successful GitHub Actions browser run and its artifacts/logs, not to a separate local curl.

## 3. Authenticated roles and owner-controlled flows — not claimed

The live workflow's final summary explicitly records:
- Authenticated role matrix: BLOCKED-OWNER.
- Admin Bottom Sheet: BLOCKED-OWNER.
- Mushaf two-account sync: BLOCKED-OWNER.
- Postponement lifecycle: BLOCKED-OWNER.
- Real production authentication: none.
- No role button was activated and no demo session was created.
- No production write/delete or Supabase mutation occurred.

Visibility of the three login buttons is not evidence of successful role login or authenticated role-route functionality.

## 4. Partial-item eligibility and safe fallback

The latest prior main eligibility audit, `docs/evidence/post-478-live-readonly-and-partial-gate-2026-12-29.md`, remains the controlling audited disposition. Rechecked against current exclusions:
- WIRD-14/WIRD-28: natural authenticated production state requires existing owner-managed `LIVE_DEMO_*` credentials. Local/seeded fixtures or public-only routes cannot substitute.
- WIRD-17: requires a real owner-assigned upcoming teacher session; none may be invented or created.
- WIRD-18: requires a designated real postponement request/session and explicit owner production-write approval; no request may be created, approved, rejected, or persisted here.
- #06/#07/#11 remain owner-gated; #438/#439 remain excluded; #200 remains deferred and untouched.

Eligibility conclusion: no remaining partial item is safely eligible for measurable product implementation under the present owner boundaries. This is an eligibility finding, not a completion claim.

Fallback evidence debt: exact post-#481 production release proof on the new main SHA. #481 established the trusted verdict workflow on a real subsequent PR; its squash merge changed main, so the new main SHA required a fresh deployment and live proof. This record closes that post-merge evidence debt without changing product behavior.

## 5. Build/CI separation and pending status at evidence capture

- Automatic deployment and post-deploy live read-only readiness are terminal SUCCESS as listed above.
- Main TypeScript build run [52481641546](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52481641546) was still IN_PROGRESS at the time this record was first prepared. Build, CI, deployment, and live observations are separate claims; no main-build SUCCESS is inferred from the successful deployment/live run.
- The subsequent PR must run its own required checks on one exact PR head. SKIPPED is never PASS. The expected `Boss verdict record` FAILURE while awaiting the owner's exact-head verdict is not a passing check.

## 6. Preserved boundaries

- WIRD-14/WIRD-17 remain PARTIAL; evidence map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- Nusuk remains `not_signed_off`; it remains the UI/UX reference, not a from-zero redesign.
- Existing forms remain Bottom Sheets above persistent navigation; crowded flows remain separate pages.
- Pricing remains canonical and dynamic from admin-managed records; no plan, price, activation, or commercial setting changed.
- Landing page unchanged; no public mascot; dormant features must not expose raw errors.
- #200, #06/#07/#11, #438/#439 remain out of scope.
- No production writes/deletes, authentication, customer/session mutation, cleanup, Supabase mutation, migration, schema/RLS, secrets, account, or repository-setting change.

## 7. Review boundary

This PR is evidence-only because no partial product item is safely eligible under the current owner exclusions. Keep it Draft and stop for Boss judgment. No Ready transition, assistant-authored PASS, self-merge, or push after the exact-head evidence package.

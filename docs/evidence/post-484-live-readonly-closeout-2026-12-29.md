# Post-#484 exact-main live read-only verification

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact production/main SHA: `e9e13dbc1e10cbdabaf02fd01d8c4dc8b4aa108a`
Merged PR: [#484](https://github.com/AbdullahOmaar/quran-academy/pull/484)
Branch/plan: `docs/post484-live-readonly-closeout-2026-12-29` / [plan](../plans/post-484-live-readonly-closeout-plan-2026-12-29.md)

This is a documentation-only read-only evidence record. It does not claim authenticated role completion, product completion, or evidence-map promotion.

## 1. Merge and deployment (GitHub-observed)
- Main branch API resolves to `e9e13dbc1e10cbdabaf02fd01d8c4dc8b4aa108a`.
- Commit `e9e13dbc` is the merge commit for PR #484; its parent is `af1b8d64ed47e9c742e84f315877fe4e32b1a4c6`.
- Cloudflare Pages deploy run [52501202349](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52501202349): terminal SUCCESS; `deploy` job SUCCESS on exact main SHA `e9e13dbc1e10cbdabaf02fd01d8c4dc8b4aa108a`.
- Post-deploy live read-only run [52501233943](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52501233943): terminal SUCCESS; `live-filled-demo` job SUCCESS on the same exact main SHA.
- These are distinct evidence classes: deploy success proves the deploy workflow completed; live-readiness success and its artifacts provide the public route observations below.

## 2. Live public read-only observations
Source: `live-filled-demo` job log, job ID `162423415519`, in run `52501233943`.

- Origin: `https://wirdacademy.pages.dev`.
- Workflow readiness record: `expectedSha=deployedSha=e9e13dbc1e10cbdabaf02fd01d8c4dc8b4aa108a`.
- Served bundle: `/assets/index-D--jf9YD.js`, HTTP 200.
- Public routes `/` and `/login` were captured at 390px and 1440px. Reported viewport/document/body widths equal the requested width; Arabic route metadata is `lang=ar`, `dir=rtl`.
- Approved public Home hero was observed: `رحلتك مع القرآن تبدأ بوِرد`. Public Home mascot count is zero.
- Home and Login public route checks at both widths reported `rawBackendError=false`.
- Three live admin-managed public plans were read (not changed): 8 sessions / 40 USD, 12 sessions / 55 USD, and 16 sessions / 70 USD. The 12-session plan is featured.
- Admin/teacher/student quick-access buttons were visible at both widths. This was visibility-only; no buttons were clicked, no authentication or role activation occurred. The workflow explicitly reports authenticated role routes as OWNER-BLOCKED.
- Readiness summary: `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`, `consoleErrors=[]`, `runtimeErrors=[]`.
- The two observed POST requests are read-only `/rest/v1/rpc/public_academy_plans` reads, not production mutations.
- Important limit: `strictConsoleErrors=false`; empty console/runtime arrays are not a strict-console pass.
- This run does not prove authenticated student, teacher, or admin journeys; does not prove live Bottom Sheet behavior; and does not provide Nusuk parity sign-off.

## 3. Artifacts from exact-main live run
All artifacts below belong to run `52501233943`, whose head SHA is the exact main SHA above. GitHub artifact digests are ZIP SHA-256 values.

| Artifact | ID | ZIP SHA-256 |
|---|---:|---|
| `live-public-readiness-390-1440` | `18135978319` | `67f98b483ab6c005be56be4287e3984da023681b7bee8dbcf1d41c1523e9561b` |
| `live-bundle-parity` | `18134674896` | `babec07b30391c143abef020590c5af520c8a4a40e2aad9525ffa74d9960185a` |
| `live-public-price-freshness-390-1440` | `18137225151` | `4b9cfb2d6788a26ab352d32311cfe839bded0e84a85aed2a8e6f54f758520429` |
| `live-home-390` | `18136720889` | `19d2914ac295f42dbddc082a366d8d07b35037f2d7a7f91e4bbed03df04a25d7` |
| `live-home-desktop-english` | `18136646503` | `726971d95e72b3f6ee54338d68c6a0640c17133c7d188e890bdafb93c2a9a301` |
| `live-filled-demo-390` | `18137120342` | `2dc143a6ac3327b5575b08eb5a293df546599d95c4f8221b3a578eaa3a8f5af4` |
| `live-mushaf-390` | `18136002345` | `38513266822accb29c23ed245a2436655212400fd059f0e3978831f39df67118` |
| `live-postponement-390` | `18137000243` | `40c3c9c2a741dcda1c0ab758dbf25e5d270dec7b207ad8a6a6625252bb2e347c` |
| `g3-live-desktop-english` | `18136506853` | `5d2ddc3fc5c138d27244ac918a352582d78b1ff6a869f26e87b78c7e1c84c79c` |

Artifact links are available from the [run's artifact list](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52501233943).

## 4. Partial-item eligibility recheck
The latest prior audit and the #484 closeout were reviewed. No remaining PARTIAL item is eligible for genuine safe advancement under the current owner constraints:

- WIRD-14 / WIRD-28: natural authenticated state requires existing owner-managed LIVE_DEMO identities and naturally occurring route state. Public captures, local fixtures, or injected failures cannot substitute.
- WIRD-17: requires a real owner-assigned upcoming teacher session; none may be invented, created, or assumed.
- WIRD-18: requires a designated real postponement request/session and explicit owner approval for production writes. No request may be created, approved, rejected, or persisted.
- #06 / #07 / #11 remain owner-gated; #438 / #439 remain excluded.
- #200 remains deferred and untouched.

Selection for this batch: one safe evidence debt — exact-main post-#484 deploy/live read-only verification and artifact provenance. This record does not promote any PARTIAL item.

## 5. Main TypeScript build at evidence capture
Main TypeScript build run [52501202352](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52501202352) was still IN_PROGRESS at the latest pre-PR check, with its active job in the responsive profile screenshot/shell-geometry audit. No terminal SUCCESS is claimed in this record. This build is separate from the successful deploy and live-readiness runs; update only if its terminal result is observed before the PR evidence package is published.

## 6. Preserved project boundaries
- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**; WIRD-14 and WIRD-17 remain PARTIAL. No promotion.
- Nusuk remains `not_signed_off` and remains the ready-made UI/UX reference, not a greenfield design source.
- Forms remain Bottom Sheets from beneath the visible/pressable bottom bar with internal scrolling; crowded flows remain separate pages.
- Prices remain dynamic from admin-managed records; no hardcoded or changed prices.
- Landing page remains unchanged; public mascot count remains zero.
- No production authentication, writes/deletes, session/customer mutation, cleanup, Supabase mutation, migrations, schema/RLS, secrets, account changes, or repository settings changes.
- PR #200 remains deferred and untouched.

## 7. Review boundary
This PR contains only this evidence record and its written plan. Keep it Draft, publish one exact-head evidence package after required PR checks are terminal, and stop for Boss's independent verdict. No Ready transition, assistant-authored PASS, self-merge, or push after the package.

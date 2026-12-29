# Post-#485 exact-main live read-only verification and partial gate

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact production/main SHA: `048e328d490229d7a236fab9852696ba5e59705e`
Merged PR: [#485](https://github.com/AbdullahOmaar/quran-academy/pull/485)
Plan: [post-#485 verification plan](../plans/post-485-live-readonly-evidence-plan-2026-12-29.md)

This is a documentation-only evidence record. It does not claim authenticated role completion, product completion, or evidence-map promotion.

## 1. Merge and deployment — GitHub-observed

- GitHub main branch API resolves to exact SHA `048e328d490229d7a236fab9852696ba5e59705e`.
- Commit `048e328d` is the squash merge for PR #485; its parent is `e9e13dbc1e10cbdabaf02fd01d8c4dc8b4aa108a`.
- Automatic Cloudflare Pages deploy run [52505066792](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52505066792): terminal SUCCESS; `deploy` job SUCCESS on exact SHA `048e328d490229d7a236fab9852696ba5e59705e`.
- Post-deploy public read-only readiness run [52505110550](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52505110550): terminal SUCCESS; `live-filled-demo` job ID `162436617201` checked out the same exact SHA.
- These are distinct evidence classes: deploy success proves the deployment workflow completed; the live Playwright job log and its same-run artifacts support the public observations below.

## 2. Live public read-only observations — workflow-seen

Source: completed `live-filled-demo` job log, job ID `162436617201`, in run `52505110550`.

- Origin: `https://wirdacademy.pages.dev`.
- `version.json`: version `2.0.0`; `expectedSha=deployedSha=048e328d490229d7a236fab9852696ba5e59705e`.
- Served bundle: `/assets/index-D--jf9YD.js`, HTTP 200.
- Bundle parity check passed: expected/live path matches; local and live SHA-256 both `c04a224aca5606fa0747a9c1d668984c71dc0e79aa6f61cc515305bd56f70528`.
- Public routes `/` and `/login` were captured at 390px and 1440px. For all four captures, viewport/document/body widths matched the requested width; route metadata was `lang=ar`, `dir=rtl`.
- Approved public Home hero was observed: `رحلتك مع القرآن تبدأ بوِرد`. Public Home mascot count was zero.
- All four Home/Login public route checks reported `rawBackendError=false`.
- Three live admin-managed public plans were read at both widths (not changed): 8 sessions / 40 USD, 12 sessions / 55 USD, and 16 sessions / 70 USD. The 12-session plan was featured.
- Admin/teacher/student quick-access buttons were visible at both widths. Visibility only: `quickAccessButtonClicks=0`; no authentication or role activation occurred.
- Readiness summary: `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`, `consoleErrors=[]`, `runtimeErrors=[]`.
- The observed POST requests were read-only `/rest/v1/rpc/public_academy_plans` catalogue reads, not production mutations.
- Important limitation: `strictConsoleErrors=false`; empty console/runtime arrays are not a strict-console pass.
- Authenticated role routes, admin Bottom Sheet, Mushaf two-account sync, and postponement lifecycle were explicitly recorded as `BLOCKED-OWNER`. No demo session was created, no LIVE_DEMO credentials were used, and no production flag was changed.
- The separate price-freshness test intentionally seeded stale browser-local values and blocked browser-local RPC calls to test stale-price rejection. Its induced `net::ERR_FAILED` entries belong to that controlled test; they are not natural public-route backend errors.

## 3. Same-run artifacts and provenance

All listed artifacts belong to live readiness run `52505110550`, whose head SHA is the exact main SHA above. Digests are GitHub artifact ZIP SHA-256 values.

| Artifact | ID | ZIP SHA-256 |
|---|---:|---|
| `live-public-readiness-390-1440` | `18138715977` | `8df109d954eaeaa57acee9da8e5df17252ae42db9c9e22ae486ecb64a43845f3` |
| `live-mushaf-390` | `18138631341` | `0521a8c6cca55c5c0683c8afcc43645fcccac495bf69d6baa3656145913dff53` |
| `live-public-price-freshness-390-1440` | `18138416068` | `dbc361763211bbea005eaff750b8a810362dee3881890b9e64876999350e3dfa` |
| `live-postponement-390` | `18138211484` | `cc8c2d2294ea09187f938a41df8b66c1577835f243c5ab6b26358acf99271d96` |
| `live-home-390` | `18138171633` | `b705fe04fb1f1cb18eae5ceddff20b4cdda6268f13e5483bfb5babce485349a2` |
| `live-filled-demo-390` | `18137568838` | `49c3dbe1d64c60369457009d562daa011e1979929024e1fbf6aeecce007ca7d4` |
| `g3-live-desktop-english` | `18137442907` | `aed7834e20061b15ba58386e37bd3ecc1c433d425ae6c8a3c20ea85672fb8095` |
| `live-bundle-parity` | `18137184919` | `31fde70580f8204bccbd5bb7e68cf1c3a608d2c9cebd9aed07ac410d45210c43` |
| `live-home-desktop-english` | `18136654415` | `7358b8379e96b3032316b949eff24e1da22105d31bc5f06dc1e1b8810e85a799` |

Artifact list: [run 52505110550](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52505110550).

## 4. Main TypeScript build — separate CI evidence

- Exact-main TypeScript build run [52505066763](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52505066763) targets the same SHA `048e328d490229d7a236fab9852696ba5e59705e`.
- Re-polled to terminal SUCCESS: job `build` completed **50/50 steps**, with no failed or skipped steps. `npm run build`, `npm run check`, evidence/archive guards, axe-core, Bottom Sheet checks, role journeys, and visual evidence steps all concluded SUCCESS.
- The full student/teacher/admin journey was `scenario-flow.mjs` on local `127.0.0.1:4173` only; the script rejects non-local origins and blocks non-GET/HEAD/OPTIONS Supabase requests. The desktop role visual tour explicitly states `PRODUCTION DEMO MODE; AUTHENTICATED DATA NOT CLAIMED`. This main build is CI/local-preview evidence, not authenticated production-role evidence.
- Main-build artifacts:
  - `responsive-profile-visual-proof`: ID `18138409181`, ZIP SHA-256 `93a47c9ffea4a62d70c672fba01a10c5d1302e173771d94f3a921728dfb5ece0`.
  - `wird17-teacher-waiting-dark`: ID `18137249607`, ZIP SHA-256 `3412a0d588bf8fa65b129c27870b1ea6bcec5fa176294487cf96aa6ddcb94be7`.
  - `wird14-learning-matrix`: ID `18136958634`, ZIP SHA-256 `1dd8bda5525401f1b9b60e30258fe1999f42aebadd3e7407e94045e42457134e`.
- Build, deployment, and live-readiness remain separate evidence classes; the successful build does not upgrade authenticated live-route or partial-item claims.

## 5. Partial-item eligibility recheck

The controlling audited disposition `docs/evidence/post-478-live-readonly-and-partial-gate-2026-12-29.md` was re-read from main. WIRD-14 and WIRD-17 are excluded from candidate selection as directed; neither is promoted.

- **#06 — card density/alignment:** requires an owner-supplied raw Nusuk in-app screen for a like-for-like role/screen/state comparison. Official store artwork is promotional, not a raw in-app capture. Owner-gated.
- **#07 — colors/type/tokens:** requires an owner-approved raw Nusuk token/source-of-truth source with provenance. Promotional assets do not establish internal font/color/radius/spacing tokens. Owner-gated.
- **#11 — avatar/photo flow:** source contracts and affordance do not prove picker/camera permission, selection, upload, save, and reload. Requires an owner-authorized test account and a safe non-production media target. Owner-gated.
- **WIRD-18 — postponement badge/count:** requires an identified existing authorized non-zero request/session for read-only observation; persistence proof additionally requires explicit owner production-write approval. No request may be created, approved, rejected, or persisted here.
- **WIRD-28 — mascot loading/empty/error:** source contracts and local deterministic fixtures are not natural authenticated production states. Remaining natural state proof requires owner-managed authenticated identities and naturally occurring route/backend states. Public Home-only evidence, local fixtures, or injected failures cannot substitute.
- **WIRD-14 / WIRD-17:** deliberately excluded from candidate selection and remain PARTIAL; WIRD-14's natural error state and WIRD-17's real owner-assigned upcoming teacher session remain unproven.
- #438/#439 remain excluded. Deferred #200 remains the only open PR and is untouched.

**Eligibility result:** no non-excluded PARTIAL item is safely eligible for genuine product progress under current owner boundaries. Selection is one safe evidence debt only: post-#485 exact-main deployment/live verification and artifact provenance. This does not advance a product item or change the evidence map.

## 6. Preserved project boundaries

- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**; no promotion.
- WIRD-14 and WIRD-17 remain PARTIAL.
- Nusuk remains `not_signed_off` and the ready-made UI/UX reference; no greenfield redesign or parity claim.
- Forms remain Bottom Sheets from beneath the visible/pressable bottom bar with internal scrolling; crowded flows remain separate pages.
- Prices remain dynamic from admin-managed records; no hardcoded or changed prices.
- Landing page remains unchanged; no public mascot.
- No production authentication, writes/deletes, session/customer mutation, cleanup, Supabase mutation, migrations, schema/RLS, secrets, account changes, price edits, or repository settings changes.
- PR #200 remains deferred and untouched.

## 7. Review boundary

This is an evidence-only PR. Keep it Draft, publish one exact-head evidence package only after every required check is terminal on the same unchanged head, and stop for Boss's independent verdict. No Ready transition, assistant-authored PASS, self-merge, or push after the exact-head package.

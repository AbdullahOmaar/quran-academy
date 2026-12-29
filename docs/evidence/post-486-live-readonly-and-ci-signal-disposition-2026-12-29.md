# Post-#486 live read-only verification and CI-signal disposition

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Verified main/deployed SHA: `48c897f5b168809685faf707cfd58ae5d33e955b`
Plan: `docs/plans/post-486-live-readonly-evidence-plan-2026-12-29.md`
Scope: read-only production observations and documentation only.

## 1. Merge, main, and deployment identity

- PR #486 is closed and merged. Its squash merge is `48c897f5b168809685faf707cfd58ae5d33e955b`; parent is `048e328d490229d7a236fab9852696ba5e59705e`.
- GitHub main branch re-read resolves to `48c897f5b168809685faf707cfd58ae5d33e955b`.
- The only open PR at preflight was deferred #200 (`docs(wird): Arabic client presentation and product report`). It remains open and was not modified.
- Cloudflare Pages deploy run [52510927092](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52510927092): terminal SUCCESS, event push, exact main SHA `48c897f5b168809685faf707cfd58ae5d33e955b`.
- Public production read-only run [52510963981](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52510963981): terminal SUCCESS. Its `live-filled-demo` job [162456371955](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52510963981) checked out and verified the same exact SHA.
- Separate main TypeScript build [52510926952](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52510926952): terminal SUCCESS, 50/50 steps, no failed or skipped steps.

## 2. Production live verification — READ-ONLY / OBSERVED

The production job emitted `LIVE PRODUCTION EXACT-COMMIT READINESS PASS`:
- Origin: `https://wirdacademy.pages.dev`.
- `expectedSha` and `deployedSha` both equal `48c897f5b168809685faf707cfd58ae5d33e955b`.
- `version.json` independently reported `version: 2.0.0` and `sha: 48c897f5b168809685faf707cfd58ae5d33e955b` in the live public price-freshness check.
- Live index/bundle: `/assets/index-D--jf9YD.js`, HTTP 200. Local and live SHA-256 both `c04a224aca5606fa0747a9c1d668984c71dc0e79aa6f61cc515305bd56f70528`; content parity true.
- Four public screenshots were captured: Home `/` and Login `/login`, each at 390px and 1440px. All reported document/body widths equal viewport, `lang=ar`, `dir=rtl`, title `وِرد أكاديمي`.
- Home hero observed at both widths: `رحلتك مع القرآن تبدأ بوِرد`.
- Home public plan evidence was `live_admin_managed_prices`, count 3, at both widths:
  - `باقة الأساس`: 8 sessions / 40 USD.
  - `باقة التقدم`: 12 sessions / 55 USD.
  - `باقة الإتقان`: 16 sessions / 70 USD.
- Repeated/cold price-freshness verification also returned `version.json` 2.0.0 and the same exact SHA. It seeded deliberately stale browser local-storage values (80/150/240 USD and SAR values) and blocked one RPC attempt; displayed plans remained live admin-managed values. This was browser-local test setup, not a production write.
- Login quick-access admin/teacher/student controls were visible at 390px and 1440px; the evidence explicitly records `visibility-observed-no-auth-no-clicks`. No role control was clicked and no production account was authenticated.
- Public readiness recorded `rawBackendError=false`, `consoleErrors=[]`, `runtimeErrors=[]`, and zero public mascot count on Home. However `strictConsoleErrors=false`; this is not a strict-console pass.
- A public assessment Bottom Sheet check at 390px also completed successfully within the live job.
- Exact job summary: `authentication: none`, `productionWrites: 0`, `productionDeletes: 0`, `supabaseMutations: []`. The two `public_academy_plans` RPC calls were read-only catalogue reads. No production state was changed.

### Artifact provenance

All artifacts below belong to exact main SHA `48c897f5b168809685faf707cfd58ae5d33e955b`:

| Artifact | ID | ZIP SHA-256 |
|---|---:|---|
| `live-public-readiness-390-1440` | 18139687477 | `b05aa6f36ba4a9dc5355ac949e9d813a295c67f7474247e4cd24da81a54ab2c9` |
| `live-public-price-freshness-390-1440` | 18140840777 | `0fb1105e78005cb75d65a1d2bc4883d9ed48d8ecbc4f220a7f423cccaacc4d81` |
| `live-bundle-parity` | 18139639681 | `1cb32a7bb26701f11bcab7b49e6d0f165e6c842a45335bfe8a996b9914630390` |
| `live-home-390` | 18140860977 | `f4b52451e83bdde504a4e1958ec0802010f3943955c10b9728db2465bbf8417c` |
| `live-home-desktop-english` | 18140436865 | `05eac10a1f2b514b876977d8fdc3547537999fb0545ace85aa8ab793506274c5` |
| `responsive-profile-visual-proof` | 18139714636 | `e73a08cf004f0e269b6c574f200f125c0c334dbafde98c03b196fd3de79ff530` |
| `wird14-learning-matrix` | 18139847786 | `2214517a2bd3a3915c8bb73c7e321cf3ffde3a2e2da5c1a091973dae733323af` |
| `wird17-teacher-waiting-dark` | 18141135852 | `560d0fce078e4077c24c53827564f6c6d441f1538f3d3773dd3734de3277cf0c` |

The WIRD-14 and WIRD-17 artifacts are supporting/local evidence only; neither changes their PARTIAL status.

## 3. PARTIAL eligibility re-evaluation

Re-read the controlling partial eligibility audit and current owner constraints. No non-excluded PARTIAL is safely eligible for genuine product or evidence advancement in this batch:
- #06/#07: require owner-supplied raw Nusuk reference/screen and token provenance. No source supplied.
- #11: requires owner-authorized test identity and a safe non-production media target. Neither is authorized/provided.
- LIVE_DEMO: remains owner-gated; no natural authenticated production demo or owner-approved activation.
- WIRD-18: requires a real designated postponement request/session and explicit owner approval for writes. No write authorized.
- WIRD-28: requires natural authenticated states from owner-managed identities; none were accessed.
- WIRD-14 and WIRD-17 are excluded by instruction and remain PARTIAL.

Therefore no partial was promoted. Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. Nusuk remains `not_signed_off`. No fixture or local test artifact is reclassified as natural authenticated production evidence.

## 4. New CI-signal debt observed after #486

The exact-head PR #486 SHA was `e76c4b65cbe4f632424c1d369b5459205c2787a5`. Re-reading its signals:
- `pull_request_target` run [52507518388](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52507518388) reached terminal `startup_failure`; the Actions API returned no jobs. This records the workflow startup outcome only; no root cause is inferred.
- Vercel, Semaphore CI/CD, and Greptile check suites on that exact SHA remain `queued` with no terminal conclusion. They are unresolved, not passed.
- Attempt to read `main` branch-protection settings returned HTTP 403 `Resource not accessible by integration`. Consequently this evidence cannot establish whether those external suites are required branch-protection checks. Do not claim they are optional or required.
- These are CI integration/observability gaps, not demonstrated product defects. No reruns, workflow edits, assertion changes, app changes, or settings changes were made in this batch.

## 5. Preserved boundaries

- Evidence map: **20 PROVEN / 7 PARTIAL / 2 BLOCKED**; no promotion.
- WIRD-14/WIRD-17 remain PARTIAL. #06/#07/#11, LIVE_DEMO, WIRD-18, and WIRD-28 remain owner-gated.
- Nusuk remains `not_signed_off` and remains the ready-made UI/UX reference, not a greenfield target.
- Forms remain Bottom Sheets beneath the visible/pressable bottom bar with internal scrolling; crowded flows remain separate pages.
- Prices remain dynamic from admin-managed records. No price hardcoding or edits.
- Public landing page unchanged; no public mascot.
- No production authentication, writes/deletes, session/request creation, Supabase mutation, cleanup, migration, schema/RLS, secrets, account changes, price edits, or repository settings changes.
- Deferred PR #200 was not touched.

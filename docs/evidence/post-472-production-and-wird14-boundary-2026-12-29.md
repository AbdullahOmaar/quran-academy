# Evidence — post-#472 production readback and WIRD-14 boundary

Date: 2026-12-29
Repository: `AbdullahOmaar/quran-academy`
Merged PR: [#472](https://github.com/AbdullahOmaar/quran-academy/pull/472)
Exact merge/main SHA: `d3a0c5bb3635d2bcbe3bf987a798bec58beee545`
Production origin: `https://wirdacademy.pages.dev`

## 1. Deployment and exact live release identity

- Deploy workflow: [run 52445093874](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52445093874) — SUCCESS on exact SHA `d3a0c5bb3635d2bcbe3bf987a798bec58beee545`.
- Post-deploy public read-only readiness: [run 52445120941](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52445120941) — SUCCESS, job `162237422661`.
- The run's `summary.json` records `status=passed`, `expectedSha=deployedSha=d3a0c5bb3635d2bcbe3bf987a798bec58beee545`, version `2.0.0`, and served bundle `/assets/index-DV3klCoR.js` with HTTP 200.
- The exact deployed bundle parity step reports the same asset path in the local build and live index, HTTP 200, and equal SHA-256 `86cba9bd034527626d710b8176200114a61bbc48b7ab06ede55107460f0fd7ce` (see run 52445120941 logs and artifact [live-bundle-parity](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52445120941/artifacts/18113590424)).
- This is GitHub Actions evidence captured against the production origin. It is not a claim that this maintainer independently opened the production website outside the workflow.

## 2. Home/Login at 390px and 1440px

Artifact: [live-public-readiness-390-1440](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52445120941/artifacts/18112439605).

| Route | Viewport | Document/body width | Result |
|---|---:|---:|---|
| Home `/` | 390px | 390 / 390 | PASS |
| Login `/login` | 390px | 390 / 390 | PASS |
| Home `/` | 1440px | 1440 / 1440 | PASS |
| Login `/login` | 1440px | 1440 / 1440 | PASS |

- The exact observed public H1 is `رحلتك مع القرآن تبدأ بوِرد` at both Home viewports.
- Public mascot count is zero at both Home viewports.
- Raw backend error detection is false on all four route/viewport captures.
- `consoleErrors=[]` and `runtimeErrors=[]` in the public-readiness artifact. Important qualification: the artifact records `strictConsoleErrors=false`; therefore the console result is an observed empty list, not a strict-console gate.
- Authentication mode is `none`. The three quick-access role controls were visibility-checked at 390px and 1440px only; none was clicked and no role was authenticated.

## 3. Dynamic admin-managed package values and repeated fingerprint

Artifact: [live-public-price-freshness-390-1440](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52445120941/artifacts/18112403102).

The workflow's `summary.json` reports three repeated reads at each of 375px, 390px and 1440px. Each viewport has exactly three identical full fingerprints across all three samples:

| Sessions | Live admin-managed price | Featured |
|---:|---:|---|
| 8 | 40 USD | No |
| 12 | 55 USD | Yes |
| 16 | 70 USD | No |

The hero remains `رحلتك مع القرآن تبدأ بوِرد` in all samples. Each viewport's document and body width equals its viewport width. Names, details, price, and featured state are included in the compared fingerprint; no static price fallback is accepted as live data.

### Controlled negative-path distinction

The same artifact deliberately seeds stale browser-local prices and blocks some catalogue RPC requests in the test browser. It verifies that the unavailable state renders instead of stale cached prices. The artifact records `rpcTransport.blocked=10`, `productionWrites=0`, `productionDeletes=0`, and `productionMutations=[]`. These are controlled test-harness network failures, not naturally occurring backend responses. They are **not** WIRD-14 natural-error evidence and must not be counted as such. The separate public-readiness artifact records no page errors or console errors for its normal live read.

## 4. Production mutation boundary

From the exact post-#472 public readiness artifact:

- `authentication=none`
- `productionWrites=0`
- `productionDeletes=0`
- `supabaseMutations=[]`
- Only the explicitly read-only public catalogue RPC was called (two reads in the public-readiness capture).
- No sign-in, session creation, admin action, pricing edit, cleanup, or database mutation occurred.

The price-freshness negative-path test is also explicitly marked `productionWrites=0`, `productionDeletes=0`, and `productionMutations=[]`; it uses test-browser request blocking and localStorage fixtures only.

## 5. WIRD-14 — oldest remaining partial after owner-excluded #06/#07/#11

### Source read

At the exact merge SHA, `apps/web/src/LearningModulesPage.tsx` uses `Promise.allSettled` across six independent reads: contests, contest entries, audio, homework, reports, and audio catalogue options. It passes the settled results to `collectLearningLoadFailures`, updates each fulfilled section independently, and shows a generic retryable partial-load message rather than exposing backend exception text.

### Existing regression tests

- `apps/web/scripts/learning-modules-resilient-load.test.mjs` exercises each of the six independent source rejections, mixed results, all-source rejection, missing settled results, real `Promise.allSettled` outcomes, unexpected future sources, generic retry UX, and no backend-reason leakage.
- `apps/web/scripts/student-learning-insights-load-state.test.mjs` covers ready/partial/unavailable mapping, first-load failure, retry continuity for the same identity, independent source availability, and identity-safe state.
- `apps/web/scripts/natural-live-error-evidence.test.mjs` explicitly rejects transport failures, disallowed writes, successful responses, and unapproved POSTs as natural backend-error evidence. Only actual failed read responses (or the exact approved read-only RPC) can count.
- The merged #470 change adds retry continuity for already successful insight sources for the same student identity. Its exact-head evidence says the focused suite passed 10/10 and correctly leaves WIRD-14 PARTIAL.

### Why no promotion is justified

The natural audit script `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs` requires existing owner-managed student/teacher/admin credentials, exact deployed commit and bundle, then authenticates on the real learning routes while recording actual backend responses. Its preflight fails closed when the required `LIVE_DEMO_*` credentials are absent. No owner-approved authenticated identity or writable non-production test target is available for this batch.

The post-#472 public workflow did not authenticate any role. The price-freshness RPC failures were deliberately induced by browser request blocking and cannot satisfy the natural-error requirement. Local fixtures, source tests, transport failures, and public anonymous reads are not substitutes for a natural authenticated backend error.

**Disposition: WIRD-14 remains PARTIAL.** This is an evidence-backed boundary, not a code defect finding. No evidence-map item is promoted.

## 6. Evidence ledger and exclusions

- Current map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.
- PARTIAL: #06, #07, #11, #14, #17, #18, #28.
- BLOCKED: #16, #25.
- Nusuk remains `parityStatus=not_signed_off`.
- #06/#07/#11, LIVE_DEMO, #438/#439, and deferred #200 remain outside this batch.
- No landing-page redesign, mascot changes, pricing edits, Bottom Sheet redesign, secrets, schema/RLS/migrations, production writes/deletes, or production cleanup.

## 7. Post-merge build status qualification

At the time of this evidence capture, the main push TypeScript build run [52445093849](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52445093849) was still `in_progress` at the student-teacher-admin journey step (36/47 steps complete, no failure reported). This status is not represented as a completed pass. The deployment and public-readiness runs above are independently completed SUCCESS.
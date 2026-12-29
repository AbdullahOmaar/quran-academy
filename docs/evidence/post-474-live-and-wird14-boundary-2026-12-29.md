# Evidence — post-#474 production readback and WIRD-14 boundary

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
PR: [#475](https://github.com/AbdullahOmaar/quran-academy/pull/475) (Draft)
Production target SHA: `9f1515afba6745dd3d6aa97893cb58c403d71223`
Production origin: `https://wirdacademy.pages.dev`

## 1. Exact deployed release — live-seen by GitHub Actions

- Post-merge deployment trigger: [run 52453596116](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52453596116), job `deploy` SUCCESS. Cloudflare accepted build trigger `d1c7e3dd-ed9f-4761-b976-1af04cbedb4c`.
- Exact production read-only QA: [run 52453619836](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52453619836), job `live-filled-demo` SUCCESS.
- The live job checked out the exact deployed SHA and reported:
  - `status=passed`
  - `expectedSha=deployedSha=9f1515afba6745dd3d6aa97893cb58c403d71223`
  - origin `https://wirdacademy.pages.dev`
  - bundle `/assets/index-DV3klCoR.js`, HTTP 200.
- The direct curl attempt from this execution container failed DNS resolution. The production evidence below is therefore attributed to the successful GitHub Actions browser run, not to an independent local browser session.

## 2. Home and Login at both viewports

Artifact: [live-public-readiness-390-1440](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52453619836/artifacts/18116642263).

| Route | Viewport | Document/body | Result |
|---|---:|---:|---|
| Home `/` | 390px | 390 / 390 | SUCCESS |
| Login `/login` | 390px | 390 / 390 | SUCCESS |
| Home `/` | 1440px | 1440 / 1440 | SUCCESS |
| Login `/login` | 1440px | 1440 / 1440 | SUCCESS |

- The observed Arabic Home H1 at both widths is `رحلتك مع القرآن تبدأ بوِرد`.
- Arabic direction/language: `lang=ar`, `dir=rtl`.
- Raw backend/runtime error detector: false for all four route/viewport captures.
- Public mascot count: zero on both Home captures.
- The 390px Login capture also records the three role quick-access buttons visible, not activated.

## 3. Dynamic public package values

The same readiness artifact records three live admin-managed plan cards at both 390px and 1440px:

| Package | Monthly sessions | Price | Featured |
|---|---:|---:|---|
| باقة الأساس | 8 | 40 USD | No |
| باقة التقدم | 12 | 55 USD | Yes |
| باقة الإتقان | 16 | 70 USD | No |

Artifact: [live-public-price-freshness-390-1440](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52453619836/artifacts/18117350122).

The separate freshness artifact checks repeated reads and stale-cache rejection. Its deliberately blocked catalogue RPC requests are controlled browser-test failures only; they are not natural backend-error observations and are not WIRD-14 evidence.

## 4. Login quick access — visibility only

The live readiness summary records at 390px and 1440px:
- `visible=true`
- `roleButtons=3`
- roles: admin, teacher, student
- `mode=visibility-observed-no-auth-no-clicks`

No button was clicked. `authentication=none`.

## 5. Production mutation boundary

The exact live readiness summary records:
- `productionWrites=0`
- `productionDeletes=0`
- `supabaseMutations=[]`
- exactly two POST requests to the explicitly read-only `/rest/v1/rpc/public_academy_plans` endpoint
- `consoleErrors=[]`
- `runtimeErrors=[]`
- `strictConsoleErrors=false` — therefore the empty console list is observed, not a strict-console gate.

No sign-in, authenticated role entry, session creation, admin action, pricing edit, cleanup, or database mutation occurred.

## 6. Evidence artifacts

- [Public readiness 390/1440](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52453619836/artifacts/18116642263)
- [Price freshness 390/1440](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52453619836/artifacts/18117350122)
- [Bundle parity](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52453619836/artifacts/18117076095)
- [Live Home 390](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52453619836/artifacts/18115284171)
- [Live Home desktop English](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52453619836/artifacts/18117215830)

## 7. WIRD-14 / map item #14 — remains PARTIAL

### Read / tested

- The natural evidence classifier now accepts only an HTTPS origin with no credentials, path, query, or fragment. Missing, malformed, HTTP, loopback, and non-origin configuration fails closed.
- It still requires an exact origin match and a `/rest/v1/` path.
- Only failed GET/HEAD responses or explicitly allowlisted read-only RPC POST responses can be classified as backend HTTP evidence.
- Transport failures remain diagnostic only; disallowed writes, successful responses, invalid statuses, and foreign origins cannot establish a natural backend failure.
- Focused tests add explicit HTTP Supabase-host, localhost, loopback, URL path/query, and credential-bearing configuration rejection cases. CI must establish the final test result on the final PR head.

### Why it is not promoted

No natural failed backend HTTP response was observed on an authenticated production learning route in this batch. The public Home/Login QA is unauthenticated and cannot satisfy that acceptance criterion. No `LIVE_DEMO_*` credentials, role authentication, session creation, synthetic fault, response interception, or production mutation was used.

**Disposition: WIRD-14 remains PARTIAL.** This batch hardens provenance classification only; it does not manufacture a natural failure or upgrade the map.

## 8. Exclusions and unchanged project status

- Map: **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.
- Nusuk: `parityStatus=not_signed_off`.
- #06/#07/#11, #438/#439, and LIVE_DEMO are outside this batch.
- Deferred #200 remains untouched.
- No landing/UI/CSS changes, schema/RLS/migration/secrets changes, production writes/deletes, Supabase mutations, pricing changes, or cleanup.

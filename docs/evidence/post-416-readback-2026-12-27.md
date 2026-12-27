# Post-#416 live evidence readback — 2026-12-27

## Verdict

PR #416 is merged and the post-deploy live QA completed successfully. This readback records only evidence observed on the exact merge/deployed SHA. It does not promote any 29-item status without that item's acceptance evidence.

## Exact revision and PR checks

- PR: [#416](https://github.com/AbdullahOmaar/quran-academy/pull/416)
- PR head: `27b70613224073a851dc82808f03b538d8a3a336`
- Merge commit / `main` / deployed SHA: `19976a2dfd1f34b7aed9b90301cab386626305bf`
- All five required checks completed SUCCESS on the exact PR head: `validate`, `GitGuardian Security Checks`, both independent `build` runs, and `live-production-qa`.
- Automatic deploy run [52055105681](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52055105681): SUCCESS.
- Post-deploy live filled demo [52055127894](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52055127894): SUCCESS.
- Post-deploy authenticated role/Mushaf QA [52055474907](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52055474907): SUCCESS.
- The #416 branch was deleted after the merge was confirmed. #200 remains deferred and untouched.

## Live deployment proof

From `live-production-readiness/summary.json` in artifact [17953973255](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52055474907/artifacts/17953973255):

- Origin: `https://wirdacademy.pages.dev`.
- `expectedSha=deployedSha=19976a2dfd1f34b7aed9b90301cab386626305bf`.
- `/version.json` HTTP 200; bundle `/assets/index-D4p3kvzX.js` HTTP 200.
- Home and Login captured at 390 and 1440. The four PNGs were visually inspected: no horizontal overflow, raw backend error, or animated mascot on the public landing page.
- `runtimeErrors=[]`.
- The public Home retains its static Quran-book hero art; the animated Wird mascot is not present on the landing page.

The live-readiness runner also recorded the 390px and 1440px role entrypoints. The separate authenticated role matrix and filled-demo checks below provide the stronger role evidence; local quick-access fixture entrypoints are not represented as authenticated production evidence.

## Authenticated role and Bottom Sheet evidence

Artifact [17953973255](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52055474907/artifacts/17953973255) records:

- Authenticated student, teacher and admin sessions.
- Role matrix success at 390 and 1440; learning-route audit success.
- Bottom Sheet matrix success. On 390px, the bottom navigation remains visible and the sheet scrolls internally; crowded long-form routes remain pages.
- Bottom-navigation end-scroll success.
- No runtime errors in the live route matrix.

The authenticated learning-route subreport contains six captures (three roles × 390/1440), all pinned to deployed SHA `19976a2d...`; home/version/bundle returned HTTP 200, each role's document/body width matched the viewport, the bottom navigation remained visible at 390, and mutating requests/runtime errors were empty. The report is read-only production evidence.

## Dynamic admin-managed plans

Live public plans and the admin plan editor hydration were inspected at 390 and 1440:

- 8 sessions / 30 days — 40 USD.
- 12 sessions / 30 days — 55 USD.
- 16 sessions / 30 days — 70 USD.

The source is the live admin-managed `public_academy_plans` data. Repeated loads and cache fallback passed. The admin editor preview accepted local draft/invalid-currency previews and restored the current value; `saveClicked=false`, `writes=none`, and `writeRequests=[]`. No price, plan, subscription, or production record was changed.

## WIRD-14 / WIRD-28: honest state, no fabricated backend failure

The live authenticated learning-route audit recorded six role/viewport captures for student/teacher/admin at 390/1440. It observed the real empty states, no runtime errors, and no mutating data requests. It did not naturally observe a backend error.

The build's WIRD-14/WIRD-28 loading/error matrix is a local fixture/contract check, not a naturally observed production backend failure. No production response was intercepted or altered. Therefore #14 and #28 remain PARTIAL. Do not relabel fixture error states as production evidence and do not manufacture a production error merely to close a map item.

## Nusuk reference and mascot boundary

The official comparison artifact [17954074664](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52055474907/artifacts/17954074664) contains four 390px comparisons (student/teacher × light/dark), sourced only from official Apple App Store / Google Play listing assets. The artifact explicitly classifies those as promotional/listing assets, not raw in-app screens, and keeps `parityStatus=not_signed_off`.

- #06 still requires the owner's raw in-app Nusuk 390px reference.
- #07 still requires the owner's approved token source.
- #11 still requires an approved non-production writable media environment.
- No new palette, spacing, density, or component styling was invented from store promo images.
- No landing-page files or public hero behavior were changed. No new mascot animation claim is made by this readback; the public Home capture visibly contains no animated mascot.

## 29-item disposition after #416

- **20 PROVEN / 7 PARTIAL / 2 BLOCKED** — unchanged.
- Partial: #06, #07, #11, #14, #17, #18, #28.
- Blocked: #16, #25.
- #14/#28 remain PARTIAL because natural backend error was not observed.
- #17/#18 remain PARTIAL/owner-gated without owner-designated real sessions and explicit authorization.
- #16/#25 remain BLOCKED.
- `parityStatus=not_signed_off`.

No production writes/deletes, new sessions, account changes, price changes, schema/RLS/secrets changes, cleanup, or landing-page changes occurred. #200 remains untouched.

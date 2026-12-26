# WIRD-14 / WIRD-28 natural live-state observation — PR #388

Date: 2026-12-26
Pre-merge production base SHA: `57b88181d2015a93fb432ad52754f81c71bba72b`
Production bundle: `/assets/index-BKbtH8mn.js`
Workflow: [live-production-qa run 51881718886](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51881718886)
Artifact: [17885864927 — 24 natural screenshots + JSON + SHA256SUMS](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51881718886/artifacts/17885864927)
Artifact digest: `sha256:24bbd0147e010357c4d61044bcd5a3c24fba9022a657541aaed680411837e6c6`

## Method

- Authenticated existing student, teacher and admin accounts.
- Captured dashboard and `/[role]/learning` at 390×844 and 1440×1000.
- Pinned `version.json` to the exact production SHA and verified the exact JS bundle (HTTP 200).
- Used real browser network throttling only. No response fulfillment, rewriting, client-side fault injection, fixtures or synthetic errors.
- Allowed authentication plus the two designated read-only RPCs; blocked other Supabase mutations.

## Observed results

| State | Dashboard | Learning route |
|---|---|---|
| Loading | Observed in all six role/viewport captures | Observed in all six; approved loading mascot visible |
| Empty | Natural empty messages observed; dashboard empty mascot visible in the student capture | Natural empty messages observed, but empty mascot not visible in all six captures |
| Error | Not observed | Not observed; no natural backend failure |

Summary JSON: `status=passed`, `captures=6`, `visualCaptures=24`, `observedStates=[loading,empty]`, `notObservedStates=[error]`, `learningRouteObservedStates=[loading,empty]`, `learningRouteNotObservedStates=[error]`.

## Safety and diagnostics

- `productionWrites=0`, `productionDeletes=0`
- `blockedMutations=[]`
- `runtimeErrors=[]`
- `rawBackendLeaks=[]`
- `failures=[]`
- Version, index and bundle each returned HTTP 200 and the deployed SHA matched the expected SHA.

## Classification

- **#14 remains PARTIAL:** natural loading and empty content are present, but no genuine backend error was observed and the learning-route empty mascot was missing. The current PR corrects the empty presentation, but does not manufacture an error.
- **#28 remains PARTIAL:** natural loading is proven; natural empty mascot was missing from the learning route; no natural backend error was observed. The current PR corrects empty/error presentation but cannot prove a natural backend failure without one occurring.
- The fixture matrices in the two build runs are local candidate-preview tests only and are not natural production evidence.
- The canonical 29-item map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED** until exact post-deploy evidence justifies a change.

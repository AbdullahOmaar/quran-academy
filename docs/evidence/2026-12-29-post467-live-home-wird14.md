# Post-#467 live Home/Login and WIRD-14 evidence

Date: 2026-12-29
Base/main SHA: `e54ac48d991f1bdf87d3ebb14ce502cc7dbc99aa`
Branch: `fix/wird-14-learning-catalog-options-resilience-2026-12-27`

## Status before the exact-head run

- PR/branch head and CI run IDs will be recorded after the Draft PR is opened.
- Post-#467 production Home/Login capture: **PENDING**.
- Production `version.json` and served bundle exact-SHA match: **PENDING**.
- 390px/1440px screenshots, hero, dynamic prices, quick-access visibility, console/runtime errors, and write/delete counters: **PENDING**.
- Do not treat candidate preview evidence as production evidence.

## 29-item disposition

The current ledger remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**:
- PARTIAL: #06, #07, #11, #14, #17, #18, #28.
- BLOCKED: #16, #25.
- Nusuk: `parityStatus=not_signed_off`.

After excluding owner-bound #06/#07/#11, #14 is the oldest partial. Current main already includes six-source `Promise.allSettled` aggregation and a mapper that reports failures generically; its regression suite covers each independent source, mixed success/failure, all-source failure, and unexpected future sources. The previous hypothesis that audio-catalog-options failures were omitted is stale and is not a current product defect.

#14 still requires naturally observed backend HTTP failure evidence on the authorized authenticated learning-route matrix. No owner-approved authenticated identities or safe non-production target are available for this batch. No `LIVE_DEMO_*`, authentication, session creation, response interception, injected error, or production mutation will be used. Consequently #14 remains PARTIAL; no item is promoted.

## Strengthening included in this batch

The existing public exact-SHA readiness proof will now also capture browser console errors and, under an explicit strict flag, fail if any console error appears. This makes the public Home/Login evidence measurable beyond page-level exceptions and raw error text. It does not substitute for authenticated WIRD-14 natural-state evidence.

## Production evidence — fill from the final exact-head artifact only

- Origin: `https://wirdacademy.pages.dev`
- Expected SHA: `e54ac48d991f1bdf87d3ebb14ce502cc7dbc99aa`
- Observed `version.json.sha`: **PENDING**
- Served bundle + HTTP status: **PENDING**
- Home/Login 390px and 1440px screenshots: **PENDING**
- Hero phrase: **PENDING**
- Dynamic packages: **PENDING**
- Quick-access role buttons: **PENDING** (visibility-only; no click)
- Console/page runtime errors: **PENDING**
- Authentication: none
- Production writes/deletes/Supabase mutations: **PENDING**
- Candidate preview: separately classified; never counted as production evidence.

## Changes and checks

- `live-production-readiness.mjs`: strict optional console-error capture.
- `live-production-role-mushaf.yml`: branch-scoped production proof pinned to trusted PR base SHA.
- `live-production-readiness-public-contract.test.mjs`: regression coverage for strict console measurement and exact-SHA/no-auth workflow contract.
- Full required checks and exact final SHA: **PENDING**.

No production data, sessions, accounts, prices, schema, RLS, migrations, secrets, landing UI, or Bottom Sheets were changed. #200 remains untouched.

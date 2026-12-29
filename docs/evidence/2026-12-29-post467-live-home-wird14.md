# Post-#467 live Home/Login and WIRD-14 evidence

Date: 2026-12-29
Repository: `AbdullahOmaar/quran-academy`
Production origin: `https://wirdacademy.pages.dev`
Expected production/base SHA: `e54ac48d991f1bdf87d3ebb14ce502cc7dbc99aa`

## Exact production deployment proof

The workflow waited for the production deployment and verified:

- `version.json.sha`: `e54ac48d991f1bdf87d3ebb14ce502cc7dbc99aa`
- Expected SHA: `e54ac48d991f1bdf87d3ebb14ce502cc7dbc99aa`
- Served JavaScript bundle: `/assets/index-DvD1jqkV.js`
- Bundle HTTP status: `200`
- Overall public readiness status: `passed`

## Home and Login — production screenshots

The exact production script captured all four pages:

| Route | Viewport | Document/body width | Language/direction |
|---|---:|---:|---|
| Home `/` | 390px | 390 / 390 | ar / rtl |
| Login `/login` | 390px | 390 / 390 | ar / rtl |
| Home `/` | 1440px | 1440 / 1440 | ar / rtl |
| Login `/login` | 1440px | 1440 / 1440 | ar / rtl |

- Approved hero observed at both Home viewports: **«رحلتك مع القرآن تبدأ بوِرد»**.
- Public mascot count: zero at both Home viewports.
- Raw backend/runtime error in Home/Login body: false for all four route/viewport combinations.
- No horizontal overflow at any captured viewport.

## Dynamic admin-managed packages

The public page returned three live admin-managed package cards at both 390px and 1440px, with identical data:

| Sessions | Monthly price | Featured |
|---:|---:|---|
| 8 | 40 USD | No |
| 12 | 55 USD | Yes |
| 16 | 70 USD | No |

Each card identifies an individual 45-minute class and includes its features. No fallback/static stale price values were used.

## Quick-access visibility and error measurement

- Exactly three role buttons were visible at 390px and 1440px: admin, teacher, student.
- Mode: `visibility-only-no-auth-no-clicks`.
- No role button was activated; authentication: `none`.
- Strict console audit: enabled.
- Browser console errors: `[]`.
- Runtime/page errors: `[]`.

## Production write boundary

- Production writes: **0**
- Production deletes: **0**
- Supabase mutations: **[]**
- Public package RPC: two `POST /rest/v1/rpc/public_academy_plans` calls. This is the explicitly allowlisted read-only catalogue RPC; it is recorded separately and is not counted as a mutation.
- No sign-in, session creation, admin action, pricing edit, database write, or cleanup was performed.

## WIRD-14 / 29-item ledger disposition

Current ledger remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**:
- PARTIAL: #06, #07, #11, #14, #17, #18, #28.
- BLOCKED: #16, #25.
- Nusuk remains `parityStatus=not_signed_off`.

After excluding owner-gated #06/#07/#11, #14 remains the oldest partial candidate. Current main already aggregates all six independent learning reads through `Promise.allSettled` and `collectLearningLoadFailures`; its regression suite covers each source failure, mixed outcomes, all-source failure, missing results, and unexpected future sources. The old proposal that audio-catalog-options was omitted is stale and is not a current defect.

#14 still requires naturally observed backend-error evidence on the authorized authenticated learning route. No owner-approved authenticated identity or writable non-production test target is available for this batch. No `LIVE_DEMO_*`, sign-in, session creation, response interception, or injected failure was used. Therefore #14 stays PARTIAL. The local visual error-state fixture is not presented as natural production evidence.

## Exact-head CI

The production proof is branch-scoped and pins `CF_PAGES_COMMIT_SHA` to the trusted PR base SHA above. The final PR-head run is the source of truth for the `post467-live-home-login-<exact-head>` artifact and all required CI statuses. Candidate-preview artifacts remain separate from production evidence.

No production data, sessions, accounts, prices, schema, RLS, migrations, secrets, landing UI, public mascot, or Bottom Sheets were changed. #200 remains untouched.

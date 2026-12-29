# Post-#492 live readback and WIRD-18 timestamp guard

Date: 2026-12-29 (EET)
Production commit: `151db3aa268748e03f5efae507d56a012371bb9d`
Live QA: [run 52561115827](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52561115827)
Artifact set: `live-public-readiness-390-1440` (artifact 18162575387), plus dedicated Home/Login, bundle-parity, public-price-freshness artifacts.

## Production readback — SHOWN LIVE

The repository Playwright workflow completed SUCCESS on the exact deployed SHA:
- `expectedSha=deployedSha=151db3aa268748e03f5efae507d56a012371bb9d`.
- Release metadata version `2.0.0`; live bundle `/assets/index-BaMok3s7.js`, HTTP 200.
- Home and `/login` captured at 390px and 1440px. Arabic root `lang=ar`, `dir=rtl`; document/body widths matched the viewport in all four captures.
- Hero: `رحلتك مع القرآن تبدأ بوِرد`.
- Admin-managed package data was read dynamically: 8 sessions / 40 USD, 12 / 55 USD, 16 / 70 USD. No hardcoded price fallback is claimed.
- Three quick-access role affordances were visibility-only; no click and no authentication.
- `rawBackendError=false`; `consoleErrors=[]`; `runtimeErrors=[]`; `authentication=none`; `productionWrites=0`; `productionDeletes=0`; `supabaseMutations=[]`.
- `strictConsoleErrors=false`; this is not a strict-console PASS.
- Public landing was inspected only; no landing changes were made.

## One map slice — WIRD-18 timestamp metadata guard

Inspection found that the existing timezone-explicit timestamp syntax check still delegated calendar validity to `Date.parse`. Node normalizes impossible values such as `2026-02-30T10:00:00.000Z` and `2026-04-31T10:00:00+02:00` into later dates rather than rejecting them.

The branch adds explicit Gregorian date, clock-field, and numeric-offset validation before parsing. Invalid metadata remains in the invalid tail of its status group with stable input order; valid explicit-Z/offset timestamps retain chronological ordering. Regression tests cover impossible month-days, invalid hour/minute/second/offset, leap-day acceptance/rejection, year zero, and valid offset behavior.

A direct isolated Node probe verified the new guard's behavior for the representative cases. Full project test/build and exact-head CI results are intentionally pending until the PR workflow completes; no result is inferred from the isolated probe.

## Evidence boundary and remaining limits

- WIRD-18 remains **PARTIAL**. No real non-zero postponement request or persisted request/decision lifecycle was owner-authorized or observed. No request was created, reused, changed, approved, rejected, or deleted.
- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.
- WIRD-14 remains PARTIAL; candidate-preview evidence is not authenticated natural backend-state evidence.
- Nusuk remains `not_signed_off`.
- No production auth, LIVE_DEMO, writes/deletes, Supabase mutations, schema/RLS/migrations/secrets, or cleanup.
- #200 remains deferred and untouched.
- Dynamic admin packages, public landing, and existing Bottom Sheet policy remain unchanged.

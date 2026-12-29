# Post-#476 production readback and WIRD-14 evidence boundary

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Verified production/main SHA: `c323e97a6b50052ea49e7e9ec23bc5ed85d58022`
Production: `https://wirdacademy.pages.dev`

## Exact live proof — observed

GitHub Actions run [52459122885](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52459122885) completed **SUCCESS**. Its live browser job is `162283463952` and checked out the exact SHA above.

The job's final readiness record states:

- `expectedSha=deployedSha=c323e97a6b50052ea49e7e9ec23bc5ed85d58022`.
- `/version.json` reports version `2.0.0` and the exact deployed SHA.
- Served bundle `/assets/index-DV3klCoR.js` returned HTTP 200.
- Bundle parity run reports the locally built and live bundle SHA-256 both equal `86cba9bd034527626d710b8176200114a61bbc48b7ab06ede55107460f0fd7ce`.
- Home `/` and `/login` were captured at 390px and 1440px. Document/body widths matched each viewport (390/390 and 1440/1440); Arabic RTL was observed.
- Canonical Home hero observed: «رحلتك مع القرآن تبدأ بوِرد».
- Three live admin-managed package cards were read at both widths:
  - 8 sessions — 40 USD
  - 12 sessions — 55 USD
  - 16 sessions — 70 USD
  The public catalogue is read-only; no package or price was edited.
- Admin, teacher, and student quick-access buttons were visible at both 390px and 1440px. They were visibility-only: zero clicks, zero role activation, no login.
- Raw backend error detector: false on all four Home/Login route/viewport combinations.
- `authentication=none`; `productionWrites=0`; `productionDeletes=0`; `supabaseMutations=[]`.
- Browser `consoleErrors=[]` and `runtimeErrors=[]`. Important qualification: `strictConsoleErrors=false`; the empty arrays are observations, not a strict-console gate.

The local container had no DNS resolution for the production host during this task. The live claims above are based on the successful exact-SHA GitHub Actions browser run, not on a local curl claim.

## Artifacts

All artifacts below belong to run `52459122885` and exact SHA `c323e97a6b50052ea49e7e9ec23bc5ed85d58022`:

- [Live public readiness 390/1440 — artifact 18118682165](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52459122885/artifacts/18118682165)
- [Live Home 390 — artifact 18117953949](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52459122885/artifacts/18117953949)
- [Live desktop English Home — artifact 18119375888](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52459122885/artifacts/18119375888)
- [Live bundle parity — artifact 18118788088](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52459122885/artifacts/18118788088)
- [Live public price freshness 390/1440 — artifact 18119845042](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52459122885/artifacts/18119845042)

The price-freshness artifact includes a deliberately controlled negative test: stale localStorage-only values were seeded in the browser fixture and the public catalogue RPC was blocked to confirm stale values are not rendered. The fixture's blocked requests are not naturally occurring backend HTTP failures and are not WIRD-14 evidence.

## WIRD-14 — remains PARTIAL

The oldest remaining eligible partial after the explicit owner exclusions is WIRD-14. The #474 trusted-origin correction is already present in main:

- Backend HTTP failure evidence counts only for the exact trusted HTTPS Supabase origin and permitted read-only GET/HEAD or exact allowlisted read-only RPC POST.
- Foreign/missing/insecure origins fail closed.
- Browser transport failures remain diagnostic and are not reclassified as backend HTTP responses.
- Focused tests cover the origin boundary, disallowed methods, and transport-vs-HTTP separation.

No new natural WIRD-14 authenticated learning-route error was observed in the post-#476 public-only run. No owner-approved authenticated identity/credentials were available or authorized; LIVE_DEMO is excluded. No authentication, response interception, synthetic backend failure, local injected fault, or production write was used. The real natural authenticated observation remains outstanding, so **WIRD-14 remains PARTIAL**.

## Evidence map and exclusions

- **20 PROVEN / 7 PARTIAL / 2 BLOCKED** — unchanged.
- PARTIAL: #06, #07, #11, #14, #17, #18, #28.
- BLOCKED: #16, #25.
- WIRD-17 remains PARTIAL; the local dark waiting fixture from #476 is not a real owner-assigned production teacher session.
- Nusuk remains `parityStatus=not_signed_off`; no raw authenticated 390px in-app comparison or owner sign-off is claimed.
- #06/#07/#11, LIVE_DEMO, #438/#439, and #200 were not touched. #200 remains deferred.

## Change and safety boundary

This PR adds only this evidence record and its preceding plan. No application code, UI/CSS, workflow, landing page, prices, credentials, sessions, schema/RLS/migrations, secrets, production data, Nusuk assets, or cleanup were changed. No production login, writes, or deletes occurred.

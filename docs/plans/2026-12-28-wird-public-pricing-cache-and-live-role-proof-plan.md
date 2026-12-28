# Plan — public pricing freshness and exact-release role proof

Date: 2026-12-28
Base/main SHA: `99af6e913214be2eb7806f6513ba1dd497698e6f`
Branch: `fix/wird-public-pricing-stale-cache-and-live-role-proof-2026-12-28`
Scope: product reliability + post-deploy evidence on the existing public landing and existing quick-access role fixtures. No public landing redesign.

## Inspection findings (read-only, before implementation)

### Hero
- `apps/web/src/App.tsx` `HomePage()` renders the Arabic headline as fixed JSX: `رحلتك مع القرآن` + `تبدأ بوِرد`. It has no variant list, random selection, timer, carousel, or A/B branch.
- The English branch is selected only by the existing language state.
- Repository code search on this base found neither `حفظٌ متقن` nor `أكاديمية قرآنية تليق بوقتك`.
- The post-#460 live exact-release run verifies the approved phrase and records zero public mascots. Historical alternate-copy observations cannot be attributed to a particular old capture/source from the current repository evidence.
- Decision: preserve the existing public hero and layout exactly; add source/live contract assertions only.

### Plans and price source
- Public `PublicPlans` calls `loadAcademyPlans(true)`; SQL `quran_academy.public_academy_plans('wird-academy')` returns active admin-managed rows. No public hardcoded price list exists.
- Read-only query against Supabase project `xcgyepborwglivrmyyto` found exactly three active rows:
  - 8 sessions / 30 days — USD 40 — not featured.
  - 12 sessions / 30 days — USD 55 — featured.
  - 16 sessions / 30 days — USD 70 — not featured.
- All three current row descriptions/features say individual live classes of 45 minutes.
- `apps/web/src/lib/sync-public.ts` currently keeps a 24-hour localStorage cache and returns it when the public RPC fails. This is a concrete stale-price path: a browser can continue displaying previously cached amounts during an RPC outage even after the admin-managed source changes.
- The database read confirms today's approved values, but does not provide historical price audit records; therefore it cannot attribute the earlier 80/150/240 observations to a particular admin edit or cache snapshot.
- Decision: fail closed for public monetary data. On failed public catalogue RPC, do not render cached price rows; let the existing designed “Plans are being updated” state and retry action appear. Keep the admin-managed RPC and admin editor dynamic; do not hardcode prices or write to production.

### Exact live release evidence already available
- Current `main` and deployed `/version.json`: `99af6e913214be2eb7806f6513ba1dd497698e6f`.
- Cloudflare Deploy run `52361693021`: SUCCESS.
- Exact-head PR live QA run `52367966415`: SUCCESS on candidate SHA `70e8ecdedf8c70db5553a15196fcd1269428081c`. It verified the deployed main release `99af6e913214be2eb7806f6513ba1dd497698e6f` and separately built/read the candidate preview at the exact PR SHA.
- Deployed main bundle: `/assets/index-Cku53TQb.js`, HTTP 200. Candidate preview bundle: `/assets/index-DQbzco76.js`, HTTP 200.
- Deployed main Home/Login captures exist at 390 and 1440. The live main hero and prices are correct (40/55/70; only 12-session plan featured), with zero runtime errors, zero raw backend errors, zero public mascots, zero Supabase mutations, zero production writes and deletes. The exact production summary records all three quick-access role buttons (admin/teacher/student) visible at both widths (`mode=observed-baseline`); the screenshots independently show the three rows. Authentication remained `none`; no button was clicked and no session was created.
- Candidate preview captures Home/Login at 390 and 1440 and independently proves the same three role buttons are visible at both widths with `VERIFY_LIVE_QUICK_ACCESS_VISIBILITY=true`, visibility-only/no-auth/no-clicks mode, and zero production writes.
- Quick-access **visibility is PROVEN on deployed main and candidate preview**. Authenticated role-route screenshots remain BLOCKED-OWNER because no approved non-production authenticated identities were supplied. No `LIVE_DEMO_*` credentials or live `demo-access` activation were used.

### WIRD-14 / WIRD-28 boundary
- The natural audit `wird-14-28-natural-live-state-audit.mjs` requires existing authenticated student/teacher/admin credentials supplied through `LIVE_DEMO_*`, plus exact deployed SHA/bundle. User explicitly prohibits using `LIVE_DEMO_*` and `demo-access` in this batch.
- The natural-error helper already separates failed HTTP read responses from browser transport failures; transport failures alone do not count as backend errors.
- Existing local WIRD-14/28 fixture matrices are controlled presentation fixtures, not natural backend failures. The latest read-only post-deploy record did not observe a natural backend error.
- No approved non-production authenticated dataset/account is evidenced in this repository/context. A local fixture or network interception cannot honestly close the natural-backend-error criterion.
- Decision: preserve #14/#28 as PARTIAL and the map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED. Document the exact missing safe account/environment evidence; do not manufacture a failure or promote either item. Nusuk remains `not_signed_off`.

## Implementation plan

1. `apps/web/src/lib/sync-public.ts`
   - Remove only the 24-hour cached public-plan read/write fallback.
   - Preserve the bounded retry policy for the exact read-only public catalogue RPC.
   - Propagate failure so existing `PublicPlans` displays its designed unavailable state and retry; never display stale monetary values.
   - Leave authenticated admin plan reads/saves unchanged.
2. `apps/web/scripts/live-public-plans-390-1440.mjs`
   - Replace the old “cached price rows remain visible when RPC is blocked” expectation.
   - Prime from the live read-only RPC, then seed only browser-local storage with deliberately stale 80/150/240 fixture rows and block subsequent RPC calls.
   - Assert that no stale cards/prices render and the designed unavailable state appears at 390 and 1440; record zero production writes/deletes.
3. `apps/web/scripts/live-production-readiness.mjs`
   - Record the observed hero phrase, package descriptions/features, and featured marker in the exact-SHA summary.
   - Assert the 45-minute individual-class description and only the 12-session package is featured.
   - Keep production public readiness observation-only: record whether the deployed login actually exposes the role buttons and classify zero buttons as BLOCKED-OWNER. Keep the candidate preview assertion strict: all three role buttons must appear at 390 and 1440 without activation. Do not use the local quick-access/demo activation path; mark authenticated role-route screenshots BLOCKED-OWNER.
4. `.github/workflows/live-filled-demo-390.yml`
   - Keep `VERIFY_LIVE_QUICK_ACCESS=false`, `VERIFY_LIVE_QUICK_ACCESS_VISIBILITY=false`, and `OBSERVE_LIVE_QUICK_ACCESS_VISIBILITY=true` for deployed main; candidate preview retains `VERIFY_LIVE_QUICK_ACCESS_VISIBILITY=true`. Neither path activates a role or creates a session.
   - Add the read-only stale-price-cache fallback check.
   - Keep real authenticated production role proof explicitly OWNER-BLOCKED; no real login or production write is attempted.
5. Focused contracts:
   - Update `live-production-readiness-public-contract.test.mjs` for the new quick-access mode and recorded evidence.
   - Update `wird-identity-contract.test.mjs` to pin the exact public hero and reject the two observed unapproved variants in the public-home source.
   - Update/add the narrow public-plan freshness contract to assert that active public prices never use the stale localStorage snapshot.
   - Register any new test in `apps/web/package.json` `npm run check`.
6. Add a concise exact-head evidence note for the price-source diagnosis and the #14/#28 blocker. Do not change the canonical map status.

## Validation and acceptance

- Focused Node tests pass without weakening existing assertions.
- Full `npm run check`, TypeScript build, both independent build jobs, validate, GitGuardian and live-production QA must be SUCCESS on one immutable PR head. SKIPPED is not PASS. Bundle ceiling remains exactly 210000 bytes.
- Post-merge exact-SHA workflow must prove:
  - Arabic Home hero and live prices at 390/1440.
  - Home and `/login` screenshots at 390/1440.
  - Deployed main and candidate preview: three quick-access role buttons visible at 390/1440, no activation; production screenshots and JSON summary are from the exact deployed main SHA. Authentication and role-route sessions remain unattempted; do not activate buttons. Authenticated role-route screenshots remain BLOCKED-OWNER until an approved non-production identity environment exists.
  - 45-minute individual class descriptions and featured 12-session plan.
  - stale 80/150/240 local cache is not shown when the RPC fails; designed unavailable state appears.
  - no raw errors, no public mascot, zero production writes/deletes.
- No production database writes, price edits, account/session changes, migrations, schema/RLS/secrets changes, or cleanup.
- No public landing CSS/layout/artwork/copy changes; no Nusuk sign-off; no #200 changes.
- Stop at independent Boss review: Draft only, no Ready, no self-merge, no branch deletion.

## Explicit exclusions

- No new CI-only PR or standalone gate PR.
- No `LIVE_DEMO_*` credentials, no live/production `demo-access` activation or production authentication; no production writes. Existing local-only quick-access fixture smoke remains isolated from production and has `VITE_ACADEMY_DEMO_ACCESS=false`.
- No controlled/injected backend error counted as natural WIRD-14/28 evidence.

# Live public plans and post-deploy QA recovery — 2026-12-20

## Goal
Restore a reliable post-deploy QA path for the Nusuk internal batch and harden the public admin-managed plan catalogue against transient PostgREST statement timeouts, without changing the approved homepage design, package rows/prices, Supabase schema, or deployment controls.

## Inspected state
- Base: `main` at `0074ac5283b3823d2945c722a4e2ae5d6270a5a3` (merged #306).
- Cloudflare Pages production deployment `d38881dd-b719-4d19-a231-e82dc9eb632c` completed successfully for that exact commit.
- The post-deploy QA workflow run failed before a job was created. The workflow source contains a duplicated `VISUAL_DEMO_ONLY` key in the `role_bottom_sheet_matrix` environment map.
- Supabase logs include intermittent PostgREST 500 / SQLSTATE 57014 timeout responses, followed by HTTP 200 responses.
- Read-only DB inspection confirms the three active admin-managed plans (8/$40, 12/$55, 16/$70), existing lookup/order indexes, and a fast query plan; no DB write or migration is justified.
- Production browser automation is currently blocked by exhausted external browser credits; no screenshots will be fabricated.

## Planned files
1. `.github/workflows/live-production-role-mushaf.yml`
   - Remove duplicate environment key.
   - Add this follow-up branch to the PR pre-deploy allowlist so the exact PR preview runs the full demo-only role/Bottom Sheet matrix.
   - Preserve post-deploy authenticated checks and the owner-managed credential blocker semantics.
2. `apps/web/src/lib/sync-public.ts`
   - Add at most three bounded attempts for transient public plans RPC timeout (SQLSTATE 57014 / HTTP 500 gateway failure) only; preserve the same RPC and admin-managed source.
3. `apps/web/src/PublicSiteSections.tsx`
   - Keep the approved homepage markup/design and dynamic cards.
   - Make the loading-to-unavailable timeout explicit and resilient while a bounded retry is in progress; never hardcode prices or hide the admin source.
4. `apps/web/scripts/admin-pricing-mushaf-contract.test.mjs`
   - Add contracts for bounded transient retry, dynamic plan source, and workflow YAML guard against duplicate demo-only environment entries.
5. This plan document.

## Checks
- `npm run check`
- `npm run build` (including existing CSS gzip budget)
- Workflow syntax validation and PR live-production-qa on this exact branch/head.
- After merge: Cloudflare Pages deployment commit parity, live-production-qa post-deploy, then actual 390px/1440px browser screenshots and dynamic plan card verification.

## Acceptance
- PR pre-deploy live-production-qa is green on exact head.
- Production post-deploy live-production-qa is green on deployed main commit.
- Public plans continue to be fetched from `quran_academy.public_academy_plans('wird-academy')`, with no hardcoded package/price fallback.
- All three admin-managed plans render from live RPC data.
- No Supabase migration, table grant, package write, environment change, or deployment-control change.
- PR #305 remains open and unmerged pending owner decision; PR #200 remains untouched.


## Exact-head bundle recovery plan — 2026-12-20
The latest exact-head build failed the existing initial JavaScript gzip budget by 199 bytes (`210199` vs `210000`). The public plans loader already owns the short-lived admin-managed cache and returns those cached rows after transient RPC failure. The homepage component redundantly hydrates and rechecks the same cache before and after the loader, adding avoidable code to the initial entry.
1. Remove only the duplicate render-level cache hydration/stale-state branch from `PublicPlans`; retain the 45-second deliberate loading/unavailable state and retry action.
2. Keep the cache, one bounded retry of the same admin-managed `public_academy_plans` RPC, and fallback to confirmed cached rows inside `loadAcademyPlans(true)`.
3. Keep the strict 210000-byte budget unchanged; do not raise or bypass it.
4. Update the contract test to assert loader-owned cache fallback and the public loading/retry state.
5. Re-run exact-head build, validate and live production QA; review the 390/1440 role/Nusuk/Bottom Sheet artifacts and repeated live package proof before merge.


## Admin-only public service split — bundle-budget recovery
The duplicate homepage cache hydration removal reduced the candidate bundle only slightly. Source tracing showed `loadPublicInquiries`, `reviewPublicInquiry`, and `loadPublicHomeEvents` are used only by lazy-loaded admin panels, but were exported through the shared `sync` facade and carried in the public entry graph. Move those three admin-only readers/reviewers and their types into `sync-public-admin.ts`; update only `PlacementRequestsAdmin` and `HomeFunnelAdmin` to import that module directly. Keep `submitPublicInquiry`, `recordPublicHomeEvent`, and dynamic `loadAcademyPlans` in the public module. Update the source contracts. Do not change route behavior, public landing, admin data semantics, Supabase schema, or the 210000-byte budget. Re-run check/build/validate and full visual/live QA on the resulting exact HEAD.


## Final bundle-byte adjustment
The latest exact-head build measured 210008 gzip bytes, eight bytes above the unchanged 210000-byte budget. Consolidate the RPC rejection and transient-cache fallback into one `try/catch` in `loadAcademyPlans(true)`, preserving the same RPC, retry, and cached admin-managed rows. Keep the strict budget unchanged and rerun the exact-head build/validate/live QA.


## Exact-head live recovery — 2026-12-20, 3426095
The exact production readiness artifact confirms a real intermittent first-load miss: at 390px the production home captured `temporarily_unavailable` with zero plan cards, while the 1440px capture returned all three live admin-managed USD plans. The same artifact confirms the exact values remain 8/$40, 12/$55, and 16/$70 when the RPC succeeds. The preview cache proof's failure was a test-only mismatch: it waited for `.public-plans-stale-note`, which the current loader does not render; the visible cards were present after the deliberately aborted refresh. Replace that stale-note requirement with a direct three-card persistence assertion.

The Nusuk route matrix captured the specific contrast defect on the student home: the `الأوراد` caption rendered as `rgb(89,99,92)` on `rgb(42,47,51)` (2.16:1). Add a highest-specificity dark-theme rule for the compact-stat caption using the measured light graphite text `#c8cbcc`.

Increase the same public admin-managed RPC's bounded retry from two total attempts to three total attempts for SQLSTATE 57014 and transient HTTP 500/502/503/504 only, with short 500ms/1000ms backoff. Preserve the one RPC, admin-managed source, cache age, and fallback. No package rows/prices, schema, grants, env values, or deployment controls change. Keep the 210000-byte gzip budget unchanged and re-run validate/build/live QA plus screenshot artifacts.


## Bundle budget regression from expanded retry loop
The first retry implementation compiled but exact `npm run build` reported initial JavaScript gzip `210040` against the unchanged `210000` byte budget (40 bytes over). This is a real budget failure, not a test failure. Compact the retry loop while preserving three total attempts, the same admin-managed RPC, 500ms then 1000ms backoff, SQLSTATE 57014, and HTTP 5xx handling. Keep the budget unchanged.


## Final retry-loop byte reduction
The compact retry still measured 210027 gzip bytes, 27 bytes over the unchanged 210000-byte budget. Reuse a local `rpc` closure for both initial and retry calls to avoid duplicating the RPC expression in the entry bundle. Preserve all retry semantics and re-run exact-head build.


## Initial-bundle service ownership split
The exact build log after the retry compaction measured 210036 gzip bytes, 36 bytes over the unchanged budget. Code search confirms `saveAcademyPlan`, `assignAcademyPlan`, `consumeAcademySession`, and `loadAcademySubscriptions` are referenced only by the lazy-loaded `PlansAdmin` component. Move these admin-only plan CRUD/subscription functions from `sync-public.ts` to `sync-public-admin.ts`; keep the `AcademyPlan` type and public `loadAcademyPlans` in the public module. Import the admin actions directly in `PlansAdmin`, and import the public reader/type directly from `sync-public`. Do not re-export the admin actions through the shared sync facade. This removes admin-only code from the public initial bundle without changing route behavior or database semantics. Re-run the unchanged gzip budget and all CI/visual/live proofs.


## Exact CI failure diagnosis and correction — 2026-12-20
- `TypeScript build` checked out merge candidate `8066320` (PR head `e36fd087`) and failed the unchanged initial-JS gzip cap: `210036` bytes versus `210000` (36 bytes over). The public plans RPC helper was performing up to two retries and retrying generic HTTP 5xx responses. Narrow it to exactly one retry for SQLSTATE `57014`, as specified in the PR contract; retain the same RPC, cached admin-managed fallback, and strict 210000-byte budget.
- `validate` failed two source-contract assertions because they expected the removed `result.error` and `attempt<3` implementation. Align the assertions with the actual single bounded retry and explicitly reject generic 5xx retries.
- The role/theme matrix measured the dark `الأوراد` caption at `2.166:1` (`#59635c` over `#2a2f33`). Add a highest-specificity dark-only rule for all text nodes inside compact-stat articles, retaining the Nusuk graphite surfaces and leaving light mode untouched.
- The live plan matrix confirmed all three admin-managed plans at both 390px and 1440px; cache continuity needs its separate transient-failure check. No public landing layout, hardcoded prices, Supabase schema/data/permissions, env vars, deployment controls, #305, or #200 are changed.


## Admin-reader import correction
The next exact build exposed one TypeScript reference left in `loadAcademyPlans(false)`: `waitForAcademyAuthSession` remains required for the admin-authenticated plan reader. Restore that import while keeping the four admin-only CRUD/subscription functions in `sync-public-admin.ts` and the public plan reader in `sync-public.ts`.


## Follow-up validate diagnosis — 2026-12-20
- The narrowed retry change brought the initial JavaScript bundle below the existing gzip cap; CI advanced to `npm run check`.
- The next exact-head failure was `bottom-sheet-contract.test.mjs:93`: the test still searched for canonical admin plan table reads/writes in `sync-public.ts`. Those admin-only methods had already been correctly extracted into `sync-public-admin.ts`; update the contract to inspect that module. This is a stale source-path assertion, not a data/schema failure.


## Live production package outage diagnosis — 2026-12-20
- On PR head `2caab065`, the exact-production readiness capture showed `temporarily_unavailable` and zero plan cards at both 390px and 1440px. The dedicated live-plan step then timed out after 75 seconds. Its evidence contained exactly one `public_academy_plans` request, no response and no request-failure event; the page remained in `الباقات قيد التحديث`. This proves the request hung rather than returning a handled SQLSTATE or HTTP response.
- Add a bounded 10-second timeout around the RPC, retry once after 500ms on a rejected/hung fetch, and retain one retry for SQLSTATE `57014`/HTTP 5xx. If both attempts fail, the existing short-lived admin-managed cache remains the fallback; no static package values are introduced.
- Extend the Playwright live-plan proof to abort the very first RPC before any cache exists, then require the automatic retry to render all three admin-managed cards. Keep subsequent blocked-refresh checks to prove the cached cards persist. Run the proof against the production origin as well as the PR preview.


## Abortable live plans retry — 2026-12-20
The live production probe confirmed the first `public_academy_plans` request could remain pending without an HTTP response. A `Promise.race` timeout alone leaves the underlying fetch running and only permits one retry. Replace it with an `AbortController` attached through Supabase PostgREST's `abortSignal`, a 10-second per-request cap, and at most two retries with 500ms/1000ms backoff for statement timeout, HTTP 5xx, or AbortError. This bounds the cold first load to approximately 31.5 seconds, within the existing 45-second UI loading state, and prevents abandoned requests from continuing after timeout. Preserve admin-managed data, cache fallback, and the strict bundle cap.


## Retry contract updated to match bounded abortable RPC
The latest CI log shows the public-plan resilience test still asserted the removed `Promise.race` timeout. The implementation now uses Supabase `abortSignal` with an AbortController, a 10-second per-attempt timeout, and at most three attempts for SQLSTATE 57014, HTTP 5xx, or AbortError, with bounded 500/1000ms backoff. Update the source contract to assert those actual safety properties instead of the old Promise.race implementation.


## Cold retry simulation root cause — 2026-12-20
The latest live-production log proved the real admin-managed plans request succeeds on production at both widths with exactly three cards (8/$40, 12/$55, 16/$70), but the dedicated cold-start failure simulation aborted its first preview request with `net::ERR_FAILED`. The code's catch converted that thrown fetch failure into an error object with only `name`, while the retry predicate recognized SQLSTATE 57014, HTTP 5xx, and AbortError only. Add an explicit `FETCH_ERROR` marker in the catch and treat it as retryable, retaining the 10-second abort, maximum three total calls, and 500ms/1000ms backoff. The production plan values were verified; this fix specifically closes the cold transient failure path.


## Exact-head PR gate root cause — 2026-12-20
- On head `700db2a25871b653e567ab7a7ccb6a3167f04812`, the `live-production-qa` log showed the pre-existing production `public_academy_plans` RPC request remained pending: one POST, no response, no browser request-failure event, and the live-plan probe timed out after 75 seconds.
- Because the production-plan probe failed before the PR preview build, GitHub's default `success()` condition skipped the candidate preview and both responsive demo captures. The later role/theme/Bottom Sheet jobs then attempted `127.0.0.1:4173` without a preview server and failed with `net::ERR_CONNECTION_REFUSED`. These were downstream workflow-gating failures, not evidence of a visual regression.
- Correct the event split: the production-origin package probe runs only for the post-deploy `workflow_run`; the PR path builds its own candidate preview and runs the cold-retry/cache proof against that preview. All role, theme, reference and Bottom Sheet captures explicitly require the appropriate server (post-deploy live origin or successful PR preview) and use `always()` so unrelated earlier probe failures do not suppress evidence collection.
- Keep the production probe required after deployment, preserve the candidate preview retry proof and exact USD plan assertions, and do not weaken any visual or contrast assertion. No Supabase schema/data/permissions, environment values, deployment controls, public landing design, #305 or #200 changes.


## Cold RPC retry root cause — 2026-12-20
- The post-preview failure summary showed exactly one request to `/rest/v1/rpc/public_academy_plans`, one `net::ERR_FAILED`, no response, and the public page fell back to its designed “packages updating” state. No retry request occurred after the simulated first transport failure.
- The browser/Supabase client returned the network failure as a result object's `error`, not as a thrown exception. The existing retry predicate covered SQLSTATE 57014, HTTP 5xx, AbortError and a thrown FETCH_ERROR marker, but missed the returned transport error (status 0 / FetchError / “Failed to fetch”).
- Extend retry classification to status-0 transport failures, FetchError and explicit fetch/network failure messages while preserving the 10-second abort, three total attempts and 500ms/1000ms backoff. Keep cached admin-managed data as fallback only after a failed refresh; never fabricate plan data.
- Strengthen the live cold-start proof: after the deliberately aborted first RPC, require at least one real successful RPC response before allowing repeated blocked refreshes to prove cached continuity. Require the failure event, successful response and expected blocked refresh count in the artifact. Exact expected packages remain 8/40, 12/55 and 16/70 USD.


## Public plans retry contract alignment — 2026-12-20
- Exact `npm run check` logs found two stale contract assertions still looking for nested `r.error.code/status/name` after `plansRpc` had correctly normalized those fields into local `code/status/name` variables. Updated only the test expectations to match the normalized predicate; retry behavior and the 10s timeout / 3 attempts / 500ms-1000ms backoff are unchanged.


## Deterministic live-Supabase cache seed — 2026-12-20
### Exact failure evidence
- The strict PR preview cache test on `b3a20043eb3f4aff46f6c4adcd38bb5dc9ac115c` made the deliberate first cold-RPC abort, then both application retries ended with `net::ERR_ABORTED`; no HTTP response was observed and the page showed the designed `الباقات قيد التحديث` state. The script waited 75 seconds for three cards and timed out before a successful response could seed local cache.
- This was not a package-value mismatch or an RLS/data error. A read-only query against the exact project `xcgyepborwglivrmyyto` and the existing `public_academy_plans('wird-academy')` RPC returned the three current admin-managed rows: 8 / 40 USD, 12 / 55 USD, 16 / 70 USD. The workflow's existing public publishable key matches the project's active publishable key.
### One-shot correction
- Keep the deliberate first browser RPC failure. Before launching the browser test, make one read-only Node fetch to the same Supabase RPC using only the project's public publishable key in the `apikey` header and the existing `quran_academy` schema headers.
- Feed that exact live RPC response to the browser's first retry once, via Playwright route fulfillment; this lets the app's real cache writer persist actual admin-managed rows. Then abort all subsequent browser RPC refreshes and require the three cards to remain visible on repeated 390px and 1440px loads.
- Assert the seed came from the live RPC (HTTP 200 and three returned rows); do not hardcode package names, prices, or row data into the browser fixture. No database write, schema change, key rotation, env URL change, or migration. Keep the 10-second app RPC timeout and retry/backoff unchanged.
- Re-run validate, build, live-production-qa, all strict visual matrices, and the exact-head package cache proof before merge.

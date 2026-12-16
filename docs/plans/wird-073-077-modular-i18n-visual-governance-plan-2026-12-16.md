# WIRD-073..077 — Modularization, i18n, visual regression, docs and release governance

Date: 2026-12-16
Base: `main` at `89d13ed709e52d52f11662c1d3515d685be16dcd`
Branch: `feat/wird-073-077-modular-i18n-visual-governance-2026-12-16`
Scope: one PR for WIRD-073..077. No changes to PR #200.

## Preflight — inspected before implementation

- PR #204 is merged and closed; `main` points to its squash commit.
- The automatic Cloudflare Pages build request completed successfully.
- Post-deploy live 390px checks passed for Arabic/English homepage, login and role shortcuts; exact-main bundle publication was confirmed by the live admin Bottom Sheet check. The full main push workflow is still finishing its remaining student/teacher/admin journey checks at the time of this plan.
- Source inventory on `main`:
  - `apps/web/src/App.tsx`: 295,970 bytes / 1,247 lines.
  - `apps/web/src/styles.css`: 136,789 bytes / 1,200 lines.
  - `apps/web/src/lib/sync.tsx`: 125,924 bytes / 1,520 lines.
  - `apps/web/src/i18n.ts`: 17,763 bytes; current public locale contract is Arabic/English.
- Existing test assets inspected: `localization-matrix.mjs`, `visual-layout.mjs`, `live-home-390.mjs`, `verify-live-bundle.mjs`, `teacher-calendar-metadata.mjs`, `bundle-budget.mjs`, and the current accessibility/Bottom Sheet journeys.
- Existing Nusuk-inspired shell, typography, colors, app-bar, drawer, Bottom Sheet and mobile navigation are the approved reference. This batch is structural and test-focused: no redesign and no replacement UI kit.
- Existing dynamic admin-managed plans/prices remain the source of truth; no hardcoded price table, billing change or Supabase data/schema change is in scope.

## Execution order and file plan

### WIRD-073 — split large source files without changing behavior

1. Establish a source-size/module inventory and add characterization checks before moving code.
2. Extract App.tsx shared components and route/role components into focused modules, preserving props, route behavior, exports and current DOM contracts. Keep App.tsx as the composition/route entry, not a rewrite.
3. Split `lib/sync.tsx` into domain services (auth, notifications/chat, Quran position, outbox, finance, learning/homework, public inquiries/plans, profile/social, certificates/ledger). Keep `sync.tsx` as a compatibility facade that re-exports the same public API; do not change data semantics or touch database schema/RLS/migrations.
4. Split `styles.css` into ordered, domain-scoped style modules while preserving source order/cascade. Update source-based CSS checks to read the complete ordered style entry.
5. Run build, type-check, unit/contract tests and role-route characterization after each extraction commit. Compare 390px role screenshots and ensure initial JS/CSS budgets do not increase.

### WIRD-074 — key-based localization

1. Preserve Arabic and English as supported production locales; move UI copy gradually to typed keys and locale dictionaries.
2. Add a CI key-parity validator that fails for missing and extra keys in any shipped dictionary.
3. Add a pseudo third locale (`qps`) only to the test build/fixture. It must be selectable by test storage/config without editing role components; never expose it as a production language option.
4. Add shared `Intl` formatters for date, number and currency and migrate existing user-facing formatting in small, characterized slices.
5. Test missing-key failure, Arabic/English RTL/LTR consistency, pseudo-locale rendering, and stable locale switching.

### WIRD-075 — responsive and visual regression matrix

1. Extend Playwright coverage for public home, login and all three role overviews/routes at 360, 390, 768 and 1440 CSS pixels.
2. Capture Arabic/English, light/dark screenshots; record geometry, horizontal overflow, touch-target minimums and axe contrast/accessibility findings.
3. Keep deterministic demo fixtures separate from live checks. A fixture screenshot is never labelled as authenticated live evidence.
4. Add an explicit regression-guard test proving that a deliberate 1px overflow at 390px fails the same assertion used by the browser matrix.
5. Upload the full screenshot matrix and machine-readable results as CI artifacts tied to the exact commit.

### WIRD-076 — accurate developer documentation

1. Add/update the root and app README with correct setup, environment variables, routes, checks, build and automatic Cloudflare Pages deployment.
2. Remove demo passwords and old demo-account details from public documentation; do not move credentials into another document.
3. Replace stale claims such as “no backend”, “no database”, “no plans/prices” or “Draft-only” when contradicted by the inspected code/runtime. Describe demo/local fallback separately from Supabase-backed operations and clearly label anything not live.
4. Add a source-of-truth map: routes, role modules, sync services, localization, tests, deployment and current WIRD/OS status.

### WIRD-077 — batch release gate and evidence ledger

1. Add a reusable release-record template containing: changes, data/permissions, exact CI, commit SHA, bundle name/size, screenshots, live readback, owner blockers, and OS reference.
2. Add the WIRD-073..077 evidence ledger. Each criterion has separate IMPLEMENTED / TESTED / MERGED / DEPLOYED / LIVE_VERIFIED / ACCEPTED states.
3. A criterion is not closed by merge alone; missing live evidence remains OPEN with its exact reason.
4. Attach CI artifact names/links and exact commit/bundle references after the PR deploys.

## Acceptance gates

- No intended behavior change; no wholesale rewrite.
- App.tsx, styles.css and sync.tsx are materially smaller because code is in real, focused modules; source-size report proves the before/after reduction.
- TypeScript/build and existing journey tests remain green; no increase over the current initial JS/CSS gzip budgets.
- Arabic/English are consistent; missing or extra translation keys fail CI; test-only third locale renders without component edits; date/number/currency use Intl.
- Playwright matrix covers 360/390/768/1440, all roles plus public home/login, Arabic/English and light/dark, with screenshots and geometry/a11y results. Deliberate 390px overflow test fails.
- Public docs contain no old demo password/account strings and no contradictory product-state claims.
- Latest deployed batch has an evidence record linking PR, exact main SHA, deployed bundle, CI artifacts, screenshots, live checks and OS reference. Anything not proven remains open.

## Owner blockers — continue safe work; do not invent decisions or secrets

- `BLOCKED-OWNER: LIVE_DEMO_*` — six live demo secrets needed for authenticated live role verification.
- `BLOCKED-OWNER: OS207_WORKER_SECRET` — worker secret; no secret creation or database change in this batch.
- `BLOCKED-OWNER: WIRD-071 monitoring provider` — provider, event destination, retention and budget remain owner choices; this batch does not select a paid provider.
- `BLOCKED-OWNER: local Arabic font license/source` — do not copy or self-host a font without approved license/source.
- `BLOCKED-OWNER: Supabase read-only health verification` — no schema, migration, RLS, auth, storage or data writes. Only narrow Allow once card operations on project `xcgyepborwglivrmyyto` are permitted if explicitly required.
- `BLOCKED-OWNER: WIRD-061 payment gateway` and `WIRD-062 certificate text/signature` remain inherited decisions; do not invent gateway details, certificate wording or signatures.
- `BLOCKED-OWNER: OS P-3A-12 canonical record URL` — lookup in the connected Linear/Notion workspace did not resolve this exact identifier. Do not substitute the unrelated PGOS project P-3A-4; record the supplied identifier and attach its canonical URL only after it is confirmed.

## Execution constraints

- One active branch/PR only; one writer.
- Inspect before each logical step and append any plan correction here before editing.
- No new projects, repositories or duplicate links.
- Do not modify PR #200.
- Do not disable automatic deployment.
- No raw errors for unavailable features; show the designed “قريبًا” state.
- No UI redesign; preserve the Nusuk reference and existing Bottom Sheet contract.
- The current runtime cannot resolve github.com from a local shell, so local checkout/tests are unavailable here. GitHub Actions on the exact branch head is the executable validation path; report this limitation rather than claiming local tests ran.


## Post-plan verification correction — 2026-12-16

- Main push build run `49880007947` completed SUCCESS, including build, type-check, full student/teacher/admin journey, accessibility, 390px role matrix, 1440px desktop matrix, PWA, audio queue and private profile/video checks.
- Automatic deploy hook run `49880007958` completed SUCCESS and Cloudflare accepted the trigger.
- The separate live-filled-demo workflow's first attempt `49880050394` checked too early (19:06Z): it saw the previous `index-DqNA542f.js` instead of the new expected bundle and failed at parity before its later visual/authenticated steps could run.
- The main build's later live artifact `responsive-profile-visual-proof` (run `49880007947`) records `live-390/live-home-390.json` at 19:12Z: HTTP 200, expected bundle `/assets/index-B7HBXtYG.js`, observed bundle `/assets/index-B7HBXtYG.js`, Arabic and English at 390px with no horizontal overflow, login 200, all three role shortcuts navigable.
- That same artifact records the 390px admin Bottom Sheet as `passed_demo_fixture_visual_only_not_authenticated_production`: overlay top 102.04px, bottom 777.23px; form scrollHeight 830/clientHeight 627/maxScrollTop 203; nav visible and received hit after scroll. This is a real live visual check against the exact published bundle, but not an authenticated owner-account session.
- The first live-filled-demo failure is therefore a deployment-timing race, not a persistent stale deployment. The failed workflow has been re-run after the correct bundle appeared; its final attempt must still be inspected.
- Authenticated live role checks remain `BLOCKED-OWNER` until the six `LIVE_DEMO_*` secrets are provided. Do not equate fixture evidence with authenticated production evidence.


## CI correction plan — 2026-12-16 (before code change)

- Exact-head CI at `f4d777150a8f7f90a6ca92b0f35bac4ba03bd552` failed in both TypeScript build and OS-213..215 validation because the existing WIRD-068..072 contract still read only `src/styles.css` as raw text and therefore could not see CSS moved into imported modules.
- Root cause is a stale source-inspection test, not missing production CSS: the profile sheet animation remains in the extracted ordered stylesheet modules.
- Minimal behavior-preserving fix: update that test to use the same ordered-source reader already added for the other CSS contracts; assert the imported aggregate contains the existing selector. Do not re-add CSS or duplicate rules.
- Then rerun exact-head CI. If the next failures expose other source readers that assume a monolithic CSS file, update those contracts to use the ordered aggregate rather than changing runtime styling.


## Additional implementation sequence — WIRD-074 / WIRD-077 (before code changes)

- Current `i18n.ts` already has a typed `TranslationKey` union and `Record<Language, Record<TranslationKey,string>>`; preserve that source-of-truth design.
- Add an explicit CI parity validator that compares the key union against every shipped locale object, plus negative tests proving missing and extra keys fail. Keep test-only pseudo-locale data out of production dictionaries and visible language selectors.
- Add a batch release-record template and a WIRD-073..077 evidence ledger with separate IMPLEMENTED / TESTED / MERGED / DEPLOYED / LIVE_VERIFIED / ACCEPTED states and OS P-3A-12 reference placeholder. Never close a row from merge alone.
- The app README correction removes public demo passwords/accounts and contradictory blanket claims about no backend; root README is added as the canonical developer entry point. Keep Supabase integration described as partial/staged where applicable.
- WIRD-075 must reuse the existing Playwright and live verification harnesses; expand only where a concrete missing viewport/theme/locale coverage is verified. Do not label fixtures as live sessions.


## Reinspection after interrupted Working turn — 2026-12-16

- Reused the existing branch and PR #205; no duplicate branch/PR was created. PR #200 remains untouched.
- Current branch head at reinspection: `3ddf6914fe9b6f9861d8a1dc724d0f7a6b282720`. The earlier CSS modularization is present: six ordered CSS modules, a 7-line import entry, and source-contract tests now read the ordered aggregate.
- Exact current comparison against `main`: `App.tsx` is byte-identical (274,846 bytes / 1,247 lines) and `lib/sync.tsx` is byte-identical (121,218 bytes / 1,520 lines). Therefore the CSS work is real, but WIRD-073 is not yet complete: the two other named giant files have not been split. Do not mark WIRD-073 accepted on CSS alone.
- `i18n.ts` currently exposes only `ar | en`; there is no test-only pseudo locale, no missing/extra key parity gate, and no shared Intl date/number/currency migration gate evidenced yet. WIRD-074 remains open.
- Existing `localization-matrix.mjs` already covers the three role route sets at 390px and Arabic/English + light/dark on the current demo fixture; extend it rather than replacing it. The requested 360/768/1440 matrix and explicit 390px deliberate-overflow negative test still need implementation/evidence.
- Current exact-head checks at `3ddf6914...`: GitGuardian SUCCESS, validate SUCCESS, build IN_PROGRESS. The main build has passed npm build and npm check and is executing the existing browser visual matrix. No further code change is made until this exact-head run completes.
- Next code plan, after current CI completes: split the independent learning-service block from `sync.tsx` behind a compatibility re-export facade (preserving exports and shared client/config semantics); extract low-coupling pure UI/domain helpers and one presentational component group from `App.tsx` into role/shared modules without changing DOM or props; add typed locale dictionary parity + test-only `qps` locale + Intl wrappers; extend existing Playwright scripts with viewport/theme/language coverage and an intentional overflow negative assertion; then correct docs and release ledger. After each logical extraction, run the narrow contracts and full npm build/check on the exact head.
- No Supabase, secrets, auth, storage, schema, RLS, or payment data changes are authorized by this plan.


## CI correction — i18n validator parser boundary

- Exact-head build run `49884620618` passed all prior contracts including the CSS modularization contract (9/9 in WIRD-068..072) but failed at the new key-parity script before comparing locales.
- Root cause: the parser required an exact blank-line delimiter between the `TranslationKey` union and `translations` export; this is brittle to source formatting. The typed declarations themselves are intact.
- Corrective change: parse from the union declaration up to the next `export const translations` token without requiring a particular number of blank lines, then retain strict missing/extra/duplicate checks. Rerun on the new exact head.


## Follow-up parser inspection — 2026-12-16

- The first correction changed the union terminator to tolerate a formatting gap, but inspection of the actual committed source shows the regex literals still contain doubled backslashes. In JavaScript regex literals those match a literal backslash, not whitespace; the parser therefore remains defective.
- Corrective action: replace only regex-literal `\\s` / `\\s\\S` sequences with the intended single-backslash regex escapes; retain the correctly escaped strings passed to `new RegExp`. Add an assertion that the real source yields the expected key set and that actual dictionaries are parsed, then rerun exact-head CI.


- Follow-up parser review found the first CI failure was caused by over-escaped regex literals in the generated script (the validator searched for literal backslash sequences). A direct source-parser check confirmed the actual dictionaries are exactly aligned: 102 keys in Arabic and 102 in English, with no missing, extra or duplicate keys. Correct the regex escaping in the validator before relying on it.


## WIRD-073 next extraction — App session/meeting helpers (before code change)

- Extract the contiguous pure session/meeting helper block from `App.tsx` into `lib/session-utils.ts`; keep all existing types/API at the App boundary and preserve each function's exact behavior.
- Keep React components, hooks, state, JSX, and route wiring in App.tsx. No rewrite and no UI change.
- The extracted module may depend only on the existing sync timezone converter, existing formatter utilities and language source; it must not add a new runtime dependency.
- Re-run TypeScript build and all session/meeting/role contracts on the exact new head. If import or behavior parity fails, revert this extraction on the same branch rather than papering over it.


## WIRD-073 next extraction — timezone conversion service (before code change)

- Move the pure `academyLocalDateTimeToUtc` implementation out of the 1,520-line sync facade into `lib/timezone.ts`.
- Keep the exact exported function name and signature available from `lib/sync.tsx` as a compatibility re-export, so all current callers remain unchanged.
- Use the extracted module directly from `session-utils.ts` to avoid a new session-utils → sync-facade dependency.
- Preserve the current Intl-based DST validation and user-facing error messages exactly; no database or behavior change intended.


## App helper extraction CI correction — 2026-12-16

- Build run `49885295022` failed at TypeScript noUnused checks after extracting the session/meeting helper block.
- Exact diagnostics: unused `isValidZoomUrl`, `isValidMeetUrl`, and `sessionEndEpoch` imports in `App.tsx`; unused `AcademyPerson` type in `lib/session-utils.ts`.
- The extraction itself is behavior-preserving; the correction is limited to removing unused import/type declarations, with no function or runtime changes. Re-run build/check and the browser matrix on the new exact head.
- The sync timezone conversion has also been moved into `lib/timezone.ts` with a compatibility re-export from `sync.tsx`; `App.tsx` now imports the shared converter directly. This reduces the sync facade by ~2 KB while preserving the old public API.


## WIRD-076 documentation privacy correction (before code change)

- Repository-wide code search found a historical public evidence document containing a demo password and named demo email accounts, plus obsolete browser-wallet/PR-freeze instructions.
- Preserve the useful historical evidence but remove literal passwords and account identifiers; retain only role-level account counts and the six required Actions secret *names*. Replace the stale browser-wallet workaround with the current owner-secret blocker. No secrets are moved elsewhere.


## CI correction — App utility extraction unused symbols

- TypeScript build on the extraction head found only unused-symbol errors: `isValidZoomUrl`, `isValidMeetUrl`, and `sessionEndEpoch` were imported into App but have no remaining direct App callers; `AcademyPerson` was copied into the new helper module but not used there.
- Remove those unused imports/type declarations only. Keep the exported module functions intact for actual consumers and do not alter behavior.


## CI correction — App session helper source ownership

- The latest build passed TypeScript after removing unused imports, and bundle budgets passed (initial JS gzip 191.83 KB / 210 KB; CSS gzip 37.17 KB / 40 KB).
- `npm run check` then failed at the existing smoke assertion because it still expected Zoom/Meet helper declarations inside `App.tsx`. Those functions were intentionally moved unchanged into `lib/session-utils.ts`.
- Update only that source-based contract to inspect the extracted helper module for the existing provider validation/state labels, while continuing to inspect App for the actual route/component call sites. Keep the behavioral acceptance unchanged.


## WIRD-075 viewport coverage extension (before code change)

- Existing CI already captures 390px Arabic/English + light/dark across role routes, and a 1440px English role matrix; existing visual-layout only adds geometry screenshots for student/teacher at 390 and 1440, with admin at 390.
- Extend the existing visual-layout run (same Playwright browser, same demo fixture login) to capture geometry/overflow screenshots for all three roles at 360, 390, 768 and 1440. Keep the existing 390 locale/theme checks and full localization matrix separate; no fixture is labelled as authenticated live proof.
- Preserve the existing geometry assertions, and make sure the admin shell is hydrated before measuring.


- A second smoke assertion also referenced the moved `hasScheduleConflict` declaration in App.tsx. Keep its user-facing scheduling validation assertions against App, but check the overlap predicate in the extracted `session-utils.ts` source aggregate. This is another source-location-only test correction; runtime behavior remains unchanged.


- The next smoke assertion also checks the three moved session-window helpers by declaration text in App.tsx. Point only that declaration check at the combined App + session-utils source; keep lifecycle handler/control checks on App unchanged.


- Contract inventory found three remaining source-location assertions for `canJoinSession` and the safe session text/time/day formatters. These functions are now in `session-utils.ts`; update only their declaration-presence checks to use the combined source aggregate, leaving App call-site and rendered-copy assertions intact.


## WIRD-075 intentional overflow regression gate (before code change)

- Extract the document-width assertion into a tiny pure geometry helper used by the Playwright matrix.
- Add a negative unit test proving a 391px document at a 390px viewport throws, while an exact-width document passes. This test exercises the same assertion used by the browser screenshots; it is not a screenshot fixture or live proof.
- Keep element-edge tolerance separate from the document scrollWidth gate; the deliberate overflow test must not be hidden by the existing 2px layout-edge tolerance.


- The remaining smoke contract for stable teacher/student ID conflict matching also pointed at App.tsx after its helper moved. Redirect only that implementation predicate assertion to App + session-utils; keep roster selector assertions against App.


## Execution plan — continued modular extraction (2026-12-16)

- Keep the existing PR #205 branch and its current behavior; no new branch or PR.
- Extract the public marketing sections (plans, inquiry, FAQ) from App.tsx into a focused component module with the same props, markup, sync calls, and text. Keep HomePage and routing in App.tsx.
- Extract the existing learning service domain block from sync.tsx into sync-learning.ts; preserve every exported type/function and keep sync.tsx as the compatibility facade. The extracted module imports only the existing timezone utility and shared sync primitives; no schema/RLS/data changes.
- Extend the existing responsive visual-layout harness rather than replacing it; capture 360/390/768/1440 for all three roles and assert a deliberate 1px overflow fails the exact document-width guard.
- Keep Arabic/English as production languages. Any pseudo-locale is test-only and must not appear in production selectors. Preserve the existing key-parity gate and add explicit Intl formatter tests before migrating further UI copy.
- Update the evidence ledger only for code/tests actually present on this head. Keep authenticated live sessions and canonical OS URL as BLOCKED-OWNER.
- Acceptance: exact-head build/check and all browser steps complete with no Skipped required gate; then automatic deployment and live 390px readback.


- A final lower-file smoke section still bound `appSource=app` and asserted `isValidMeetUrl`, `isValidMeetingUrl`, `meetingStateLabel`, `meetingJoinLabel` and `canJoinSession` declarations in App. Point those declaration checks at the App + session-utils aggregate; retain App-only type, component, and command-call assertions.


## CI correction — restore neighboring sync service declarations

- TypeScript build exposed that the timezone extraction range accidentally removed adjacent `LearningContest` / homework/report type declarations and `getLearningContext`, and left the tail of `loadAcademyReports` truncated.
- Restore the complete `loadAcademyReports` return tail, learning-domain exported types, and `getLearningContext` from the exact main baseline; keep the timezone implementation out of sync and retain only its import/re-export facade.
- No business logic or query behavior is to be changed. Re-run TypeScript build and full check immediately after restoration.


## Existing responsive gates confirmed on branch

- visual-layout.mjs already iterates all three roles at 360/390/768/1440 and captures screenshots; responsive-geometry.mjs is the shared width assertion and responsive-geometry.test.mjs already proves 391px fails at 390px. These are retained rather than duplicated.
- The admin Bottom Sheet check was skipped on PRs because it was wired only to push main. The correction runs the same 390px check against the deterministic PR preview, and against the deployed site on main. The fixture result is explicitly not labelled production-live.
- Added shared Intl date/number/currency formatters and locale assertions. Added a qps test-only translation helper; Language remains strictly ar | en, so qps cannot appear in the production selector.


## CI correction — restore public pricing and inquiry sections

- After the sync type restoration, source inspection found `PublicPlans`, `PublicInquirySection`, `PublicFaq`, and `languageLocale` were absent from App.tsx even though `HomePage` still renders them. This would break the public plans/inquiry experience and violates dynamic admin-managed pricing.
- Restore those exact components/helpers from the current main baseline immediately before `HomePage`; keep the admin-loaded plan catalogue and existing inquiry service. Do not replace with hardcoded prices or static content.


## Correction to public-section restoration

- The PR branch's intended baseline already extracts `PublicPlans`, `PublicInquirySection`, and `PublicFaq` into `PublicSiteSections.tsx` and imports them at App.tsx line 13. The previous restoration from main duplicated those components and caused import conflicts.
- Remove only the duplicate in-App component block; retain the existing `PublicSiteSections` import and module unchanged. This preserves the dynamic admin-managed plan catalogue and public inquiry behavior while keeping App smaller.


## WIRD-075 locale/theme coverage across all viewports (before code change)

- The all-role visual-layout loop now covers 360/390/768/1440 geometry, but its locale/theme interaction block still runs only at 390.
- Run the same Arabic → English, light → dark profile/drawer assertions at each of the four viewports, with viewport-specific artifact names. Keep the exhaustive route-by-route localization matrix at 390 and the desktop English matrix; this adds language/theme first-screen evidence without multiplying the full route matrix fourfold.


## CI correction — lesson detail contract follows extracted meeting helper

- `npm run build` now passes. The contract suite reaches `lesson-detail-contract.test.mjs` and fails because it still expects `meetingJoinLabel` to be declared in App.tsx.
- Update this test's source aggregate to include `lib/session-utils.ts`, preserving the same role-aware copy and server-eligibility assertions. Do not move the function back or change runtime behavior.


- The lesson-detail contract concatenates App and session-utils, but its helper declaration assertions still bind to the wrong source range in the test's route slice. Assert the exported helper declarations directly against the separate `sessionUtils` source variable; keep lesson page call-site checks scoped to the route component.


## CI correction — Bottom Sheet contract follows public section module

- `npm run build` and the lesson-detail helper contract now pass. The next failure is a stale Bottom Sheet contract that still expects dynamic public plans in App.tsx.
- Public plans and inquiry components are correctly in the existing `PublicSiteSections.tsx` module. Extend the contract's source aggregate to include that module, preserving the same assertion that prices come from active admin-managed plans and no hardcoded pricing is introduced.


- The contract already reads `PublicSiteSections.tsx`, but the exact string assertion is brittle across the component's generic typing and import placement. Assert the module calls `loadAcademyPlans(true)` and App imports/renders `PublicPlans` from that module; retain the canonical `plans` table read/write assertions.


## CI correction — export persisted-state hook

- TypeScript build now reaches App.tsx and finds `useStoredState` imported from `lib/persisted-state.ts` but the function is not exported. The resulting implicit-any errors are downstream of that missing export.
- Export the existing hook without changing its implementation; its typed tuple signature already declares `Dispatch<SetStateAction<T>>`. This completes the module boundary expected by the existing App import.


## CI correction — smoke contract follows persisted-state module

- TypeScript build now passes. `npm run check` reaches the smoke test and fails because the local-storage persistence hook is already extracted into `lib/persisted-state.ts`; the contract still searches App.tsx for the storage write and device-cache comment.
- Read that module explicitly in smoke-check and assert the exact same device-cache-only/no-whole-state-sync invariant there. Keep the App-level assertion that it does not enqueue whole snapshots.


- The next smoke failure is another source-location assumption: cross-tab `storage` and no-echo `skipPersist` listeners now live in `lib/persisted-state.ts`, not App.tsx. Redirect that implementation assertion to the already loaded `persistedState` source; leave App's persisted-record usage checks unchanged.


## CI correction — UI sweep public component wiring assertion

- The smoke suite now passes past persisted-state contracts. The UI sweep fails at a stale combined declaration/JSX assertion for the public homepage sections after their extraction.
- Assert that the public module contains the plan/inquiry components and dynamic `loadAcademyPlans` call, App imports that module and renders both components, and App retains/renders the four-service section. This tests the intended module boundary without requiring a specific declaration formatting string.

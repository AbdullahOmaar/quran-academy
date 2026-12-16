# WIRD-068..072 — Performance, assets, PWA and release operations

Date: 2026-12-16
Repository: `AbdullahOmaar/quran-academy`
Branch: `feat/wird-068-072-performance-pwa-ops-2026-12-16`
Base: `6722b1550df62c9cf9f9ddd4ae8d18dc378d8020` (WIRD-063..067 merged as #203)

## Pre-work inspection (before implementation)

- PR #203 is merged. Main is `6722b1550df62c9cf9f9ddd4ae8d18dc378d8020`.
- Exact-main push workflow run `49867191108` is running the post-merge build and live checks. Its live 390px homepage Arabic/English check and deployed admin Bottom Sheet check have passed; remaining full role journey and supplementary evidence are still in progress at plan authoring time.
- `apps/web/src/App.tsx` is 296,484 bytes and eagerly imports `LearningModulesPage`, `PlansAdmin`, `PlacementRequestsAdmin`, `HomeFunnelAdmin`, and `AdminOperationsCenter`. These are candidates for route/role-level dynamic imports; do not split blindly or change role authorization.
- `apps/web/index.html` loads Alexandria, Amiri, and Noto Naskh Arabic from Google Fonts on the critical path. No `@font-face`, manifest, service worker, `registerSW`, or PWA plugin was found in the app source/public tree.
- Current share metadata references `/og-share-v5.jpg`, generated from `og-share-v5.svg` by `scripts/prepare-og-image.mjs`. The public directory also contains older OG files (`og-image.jpg`, `og-image-v2.jpg`, `og-share.jpg`, `og-share-v2.jpg`, `og-share-v3.jpg`). Their references must be exhaustively checked before deletion/archive; no approved share identity may be changed.
- Nine profile avatar JPEGs are present in `public/avatars`; current references and real visual usage must be audited before conversion/replacement.
- `public/_headers` disables caching for the root and index, and gives immutable one-year caching to `/assets/*`. Preserve safe HTML revalidation and immutable hashed assets.
- Existing Supabase Edge Functions are `admin-create-member` and `process-offline-operations`; existing migrations include the OS-207 queue. This batch must not mutate hosted DB, migrations, queue semantics, secrets, auth, or storage.
- Existing OG verification checks 1200x630 JPEG and <250KB. Preserve the approved SVG design and the current public URL unless the owner explicitly approves otherwise.

## Written execution plan

### WIRD-068 — Split bundles and load by role/route
1. Record a reproducible production baseline: entry JS/CSS raw and gzip sizes, total emitted assets, initial network requests and route-specific chunks.
2. Use Vite/React dynamic imports for heavy modules and role-only/admin-only screens so the public home/login stays lean and student/teacher/admin load their heavy feature chunks only when their route needs them.
3. Preserve the current router, role guards, and Nusuk/Wird UI components. Add a stable Suspense fallback that uses the existing branded loading treatment; never show a raw import error.
4. Audit CSS output and remove only demonstrably unused/duplicate rules after selector and screenshot checks. Do not remove shared design tokens or role styles based only on textual search.
5. Add CI budgets for initial JS/CSS and a recorded before/after report. Acceptance target: at least 20% lower initial JS gzip versus the measured baseline, without increasing critical CSS or breaking any role route. If the architecture makes this target unsafe, document measured results rather than hiding the regression.
6. Add tests for lazy route loading, chunk presence, and role-route correctness. Build output must show separate chunks and no unexpected eager loading of admin-only modules on home/login.

### WIRD-069 — Optimized self-hosted assets and fonts
1. Inventory every public image/font reference, network request, and generated artifact; record byte sizes and dimensions.
2. Keep the currently approved `og-share-v5` design and URL. Verify the generated 1200x630 JPEG is served with HTTP 200 and stays under 250KB. Do not replace the approved share image without owner approval.
3. Convert/resize avatar and public raster assets to modern formats and responsive variants only after visual comparison at 390px and desktop. Retain compatible fallbacks and avoid changing identity/crop without owner approval.
4. Delete/archive old assets only when zero live code, HTML, manifest, CSS, and external metadata references are proven. If public URLs may already be shared, prefer retaining a compatibility alias.
5. Replace blocking third-party font CSS with locally bundled, subsetted Arabic/Latin fonts where licensing and package provenance are clear; otherwise use a system-font fallback without layout shift. Do not download or package unknown font binaries.
6. Add an asset report with before/after bytes, dimensions, formats, and request counts. Ensure no old OG/profile image is requested by the homepage.

### WIRD-070 — PWA install and honest offline shell
1. Add a valid web manifest, stable app icons derived from the existing approved brand asset, theme/background colors, and mobile start/display settings.
2. Add a versioned service worker that caches only the app shell, hashed static JS/CSS, manifest, and safe public assets. Never cache Supabase API/auth responses, personal profiles, messages, attendance, invoices, payment proofs, or any sensitive/private data.
3. On offline navigation, return the cached app shell and display a designed Arabic/English offline state. Add online/offline UI state to the existing shell.
4. Do not claim offline write sync. Do not enqueue writes while offline, replay mutations, or alter OS-207/WIRD-036 semantics. Reading is limited to static shell/assets; private data is unavailable offline.
5. Verify installability, manifest/icons, first open, offline navigation and return-online behavior on mobile emulation and a real browser workflow. Verify no sensitive response is stored in Cache Storage.

### WIRD-071 — Privacy-safe monitoring foundation (owner decision)
1. Add a provider-neutral, redacted event contract with release, route, role, event kind, and timestamp.
2. Strip query/hash strings, emails, names, auth tokens, request/response bodies, form values, and stack-local values. Never emit secrets or personal data.
3. Capture client render errors, unhandled rejections, and deploy/health outcomes through a small adapter. Do not add a paid SDK, remote endpoint, external provider, persistent queue, or transmission destination in this batch.
4. Clearly mark monitoring-provider selection, retention, budget, and remote ingestion as owner decisions. The safe local foundation must work without any provider configured.

### WIRD-072 — Visible release, health checks and rollback runbook
1. Inject a build release identifier (version + exact Git SHA) from CI; show it in the existing admin/system diagnostics surface and expose a small static `/version.json` artifact.
2. Add non-mutating health checks for static app, Supabase Auth health, read-only REST availability, and configured Edge Function availability. Report each component independently; no health probe may create records, invoke payment/member operations, or expose secrets.
3. Do not modify hosted schema or function secrets. If a component cannot be safely probed without owner credentials, mark it as owner-gated instead of faking green.
4. Add a rollback runbook for returning Cloudflare Pages to the last known-good deployment and verifying its exact SHA. Database rollback is explicitly out of scope and requires a separately approved recovery procedure.
5. Verify the visible release SHA matches main and the deployed bundle; verify each health component's state and document owner-gated items.

## Non-negotiable constraints
- One branch, one writer, one PR for this batch through merge and deployment.
- Reuse existing Nusuk/Wird components; do not rebuild the UI.
- Bottom Sheets remain above (never cover) the bottom navigation, internally scrollable; crowded forms stay full pages.
- Prices/packages remain dynamically admin-managed.
- Unreleased features show designed “قريبًا / Coming soon”, not raw errors.
- Preserve the quick three-role demo access.
- No PR #200 changes.
- No public-web reading, Browser Use, or TinyFish.
- Automatic Cloudflare Pages deployment must remain enabled.
- No hosted DB/migration/auth/storage/secrets mutation. Supabase is limited to the previously authorized narrow card operations on project `xcgyepborwglivrmyyto`, and none are currently required.
- Owner gates: monitoring provider/cost/retention, any brand/share identity change, production secrets, and any database rollback remain explicit owner decisions.
- Skipped checks are not Passed. A passing local preview is not live deployment evidence.

## Validation and acceptance gates
1. Focused contracts and reproducible bundle/asset reports.
2. Production build, TypeScript, full `npm run check`, and all existing regression tests.
3. CI initial-bundle budgets and role/route chunk assertions.
4. Playwright network request captures at 390px for home/login and all three roles; demonstrate role chunks load only when needed and no visual/layout regression.
5. Lighthouse mobile comparison against the recorded baseline; improve performance without regressions in accessibility, best practices, or SEO.
6. Image/font network inventory, OG HTTP 200, font layout-shift check, and no old-asset requests.
7. PWA manifest/install/offline/online checks and Cache Storage privacy audit.
8. Redaction unit tests for monitoring events.
9. Release SHA and component health proof; manual rollback runbook reviewed.
10. Push once after local validation, require all checks green on the exact PR head, merge, verify automatic deployment, then run live 390px checks and match `/version.json` to main.

## Implementation status before PR validation

- WIRD-068: the baseline already had route-level React lazy imports for learning modules and selected admin-only screens. Those existing splits are now guarded by a contract test; the existing Vite manifest-based initial JS/CSS budget remains part of the build. The full 390px network/Lighthouse comparison is still pending CI evidence; no reduction percentage is claimed before measurement.
- WIRD-069: build now generates 320px-max WebP variants for all nine bundled profile avatars at quality 82, and the app requests those variants while retaining original JPEG URLs as compatibility assets. The approved OG artwork remains unchanged; its 1200×630 JPEG is generated and verified below 250KB in the build. Google Fonts uses display=optional to avoid invisible text and late font swaps. BLOCKED-OWNER: a licensed self-hosted Arabic font source still needs owner approval. Legacy OG files remain because old public URLs may already be shared.
- WIRD-070: added install manifest, scalable icon, service worker, designed offline fallback, and a bilingual offline status banner. Cache policy is restricted to app shell and same-origin hashed static assets; auth, REST, storage, functions, realtime and other private API paths are excluded. No offline write queue or sensitive-data cache is introduced. A 390px Playwright test now covers manifest/icon, shell cache privacy, offline fallback and network recovery.
- WIRD-071: added a provider-neutral in-memory event contract for client errors, unhandled rejections and health checks. Events contain only allowlisted kind/release/route/role/time; unknown route segments become :id, and query/hash, names, emails, payloads and stack traces are not sent or persisted. No external provider, paid SDK, endpoint or retention store is configured. BLOCKED-OWNER: provider, retention, ingestion and cost decision.
- WIRD-072: build emits /version.json and /health.json; admin sees a compact version/SHA indicator. Static app is reported separately; Supabase and Edge Functions remain BLOCKED-OWNER because no owner-approved read-only health endpoints/credentials are available. Added a Cloudflare Pages frontend rollback runbook; database rollback is expressly excluded.
- PR #200 remains untouched. No hosted Supabase DB, migration, auth, storage, queue, or secret changes were made.

### Remaining proof gates (do not mark Passed before CI/live evidence)

1. Exact-head TypeScript/build/full checks and all existing role journeys.
2. Exact-head PWA offline/online 390px browser test and responsive/axe/Bottom Sheet suites.
3. Build-generated WebP report and actual byte savings; 390px visual parity for avatar rendering.
4. Lighthouse mobile before/after and production network request comparison for initial vs role chunks. Existing route-level splits are preserved; no numeric performance gain is claimed until measured.
5. After merge, automatic Cloudflare Pages deployment, /version.json SHA parity, /health.json, OG image HTTP 200, and live 390px home/login/menu/sheet checks.
6. Authenticated role-specific live journeys remain BLOCKED-OWNER until the six LIVE_DEMO_* secrets are provided. Monitoring provider/cost/retention and licensed local fonts remain BLOCKED-OWNER.

## CI failure analysis and correction plan — 2026-12-16 18:22 UTC

Exact PR head `41fb078d2a66145ac9625d248f1146f7417570c2`, workflow run `49870674766`, job `153679723722`:
- `npm install` succeeded.
- OG JPEG verification succeeded: 1200×630, 107,962 bytes.
- Avatar optimizer succeeded: 9 images, 206,863 → 109,546 bytes (47.0% smaller).
- TypeScript and Vite compilation succeeded (2,034 modules).
- Build then failed in the new bundle-budget script because it assumed the Vite manifest entry key ends in `/main.tsx`; the actual build is HTML-entry based. The emitted initial JS was 837,020 bytes / 239.84 KiB gzip and initial CSS 211.50 KB / 38.27 KiB gzip. Rollup also warned that the main chunk exceeds 500 KB minified.

Correction plan before edits:
1. Retrieve/inspect the actual Vite manifest or build artifacts and use the actual HTML entry graph rather than guessing a TSX key.
2. Map the large initial chunk to concrete eager imports in App.tsx and lazy-load only modules whose routes are not required on the home/login first paint. Do not merely raise the budget or silence Rollup warnings.
3. Set the budget to a measured, defensible target based on a successful pre/post graph and keep a hard CI failure gate.
4. Re-run build and full CI on the new exact head; use the actual axe/PWA/role/sheet failures to make any further corrections.
5. No deployment or live pass until full exact-head CI is green.

## Follow-up CI finding — stale lazy-route assertion

At exact head `e78b1a6abad6c847d5d71b6054108c95fa3130ca`, build succeeded after removing the eager Framer Motion runtime and using CSS transitions. The next `npm run check` failure is a stale assertion in `scripts/smoke-check.mjs`: it requires a static import of `LearningModulesPage`, while the intended performance implementation already lazy-loads it. The actual source still declares `const LearningModulesPage = lazy(() => import('./LearningModulesPage'))` and renders the `learning` child route in all three authenticated role layouts.

Correction: update only the stale contract to assert the lazy import plus exactly three role routes. Keep the route-scope and lazy-load assertions; do not weaken coverage. Re-run full CI on the exact new head.

## Second CI correction — G9 motion contract

Exact head `a52c2ece619984b6a654a3400717edfc0ba2d65a` passed `npm run build` and the new bundle budget:
- Initial JS: 191.82 KiB gzip (from 239.84 KiB gzip before removing the eagerly imported Framer Motion runtime).
- Initial CSS: 37.15 KiB gzip.
- The build no longer includes the Framer Motion runtime; existing drawer CSS transforms plus CSS keyframes preserve the drawer/profile-sheet transitions.

The remaining `npm run check` failure is an obsolete G9 test requiring Framer Motion by name. Update the G9 contract to assert the existing drawer transition CSS, profile-sheet rise/backdrop CSS, reduced-motion support, and absence of a Framer Motion import. Keep behavior/visual expectations, not the implementation-library assertion. Then rerun full CI.

## Third CI correction — Bottom Sheet implementation contract

Exact head `68c2d312e6748a04c450adc688a0cfc0e5b5d3e8` has the bundle budget passing at 191.82 KiB initial JS gzip / 37.15 KiB initial CSS gzip. `npm run check` now reaches `bottom-sheet-contract.test.mjs` and fails because that test requires `AnimatePresence` around the profile editor. The editor remains portaled to `document.body`, full-width, internally scrollable and bottom-nav-clear; only its animation implementation changed to CSS keyframes.

Correction: update the stale contract to require the portal, CSS rise/backdrop animation and reduced-motion behavior, not a particular animation library. Preserve every existing sheet geometry, safe-area, nav visibility, and internal-scroll assertion. Rerun all checks.

## Fourth CI correction — WIRD-058 lazy admin route assertion

Exact head `df0fdfa4f23f7f53dd166fce5a0b822ee6f857aa` passes build and bundle-budget. The next check reaches the WIRD-058..062 contract suite and fails only because its first assertion expects a static import of `AdminOperationsCenter`. That screen is already lazy-loaded to satisfy WIRD-068; its render and behavior contract remains unchanged.

Correction: change the test to require `const AdminOperationsCenter = lazy(() => import('./AdminOperationsCenter'))` and retain the actual component render assertion and all DB/security/currency/certificate/form checks. Search other contracts for stale static-import assumptions against the same lazy modules and update only those assertions. No feature behavior or decision gates are weakened.

## Fifth CI correction — PWA and CSS contract assertions

Exact head `3217ed942d3eca08accbd3152e1c4b06d12cd16f` builds successfully. The PWA/monitoring contract test found two assertion defects:
1. It searched for literal `/auth/` etc., while the service worker represented these as escaped regular-expression literals. Make the private-route denylist explicit string prefixes and use `startsWith`; this is clearer and easier to audit, with the same or stronger privacy behavior.
2. The new CSS animation assertion over-escaped its regular expression. Correct the regex to match the actual CSS selector; do not weaken the animation or reduced-motion checks.

Then rerun exact-head CI.

## Sixth CI correction — static asset path contract

At exact head `32294e699238c3adc9054b8dfe5f08a916e68323`, the PWA contract failed because it searched for an unescaped `/assets/` substring, while the service worker used a regular-expression literal with escaped slashes. The runtime behavior is scoped to the same asset directory, but the source-level assertion did not represent that form.

Correction: make the service-worker cache predicate explicit with `url.pathname.startsWith('/assets/')` plus the existing static-extension allowlist, and assert that explicit predicate. Also replace the CSS selector regex with a literal source-string assertion to avoid regex escaping ambiguity. Preserve the private API denylist, GET-only rule, shell navigation fallback, and reduced-motion animation checks. Then rerun full exact-head CI.

## Seventh CI correction — release status text floor

Exact PR head `9c0951f02e07149bd6edc84360bc684c973e868c`:
- `npm run build` and the separate `validate` workflow completed successfully.
- The PWA install/offline/recovery 390px check passed.
- The 390px axe/WCAG suite reached its explicit text-floor check and failed only on the new admin release-status `aside`, which was authored at 10px. The exact visible text is the release version/SHA and the static-app plus BLOCKED-OWNER service status.
- The live production bundle parity step reported a pre-deploy mismatch as expected for a PR build and is configured `continue-on-error: true`; it is evidence that the PR bundle is not yet deployed, not a CI gate.

Correction plan:
1. Raise only the release-status text from 10px to 12px, preserving its existing placement above the persistent bottom nav and its separate BLOCKED-OWNER labels.
2. Rerun exact-head CI, especially axe at 390px across all three roles, plus the full build.
3. Do not merge until all required checks are green; do not treat the pre-deploy live-bundle mismatch as a pass or as a reason to bypass post-merge parity.

## Eighth CI correction — student drawer link contrast

At exact PR head `0ee28773148c9117027d77fda459b6c5fa1e57c2`:
- TypeScript/build and the separate validation workflow passed.
- PWA install/offline/recovery at 390px passed.
- The axe run cleared the previous 12px text-floor issue. It found one remaining serious WCAG contrast failure: `a[href="/student?tab=journal"]` inside the student drawer, foreground `#748078` on `#fffefa`, ratio 4.07:1 (required 4.5:1).

Correction plan:
1. Raise the shared side-navigation link foreground to a measured light-theme color meeting at least 4.5:1 on the drawer surface; keep selected/hover styling intact.
2. Add/retain an explicit dark-theme foreground override so the contrast fix does not regress dark mode.
3. Rerun exact-head build, full validation, axe across student/teacher/admin at 390px, and the role/drawer/sheet visual checks.
4. Do not merge until the exact current head is fully green.

## Ninth CI correction — admin 390px profile-action test race

At PR head `f927766b83e44ac2bdc68c440b9fb075ee6e8282`, the validation workflow passed and the build failed only in `visual-layout.mjs` with `admin/390: profile photo action is missing`. The admin assertion checked `.top-avatar-button.isVisible()` immediately after a full navigation to `/admin`, while demo-session restoration and the 420ms app boot gate were still running. Student/teacher checks already wait for their profile DOM before asserting geometry.

Correction plan:
1. Wait for the admin `.top-avatar-button` to become visible with the same bounded timeout used by the student/teacher profile route before checking its visibility/order.
2. Keep the assertion strict after the wait; do not weaken or skip the admin profile action requirement.
3. Rerun exact-head TypeScript/build, the full validation workflow, and the complete visual/390px suite. Merge only after all required checks pass.

## Tenth CI correction — role-journey contest fixture expired on current date

At exact PR head `34f92c33621a40ee08d9f22b03865b46c06c9860`:
- Separate validation passed.
- Bundle build, PWA 390px, axe/WCAG 390px, responsive profile geometry (including the admin profile action after waiting for the app boot gate), Bottom Sheet geometry, persistent role navigation, lesson-detail 390px and live-home Arabic/English capture completed without reported failures.
- The full role journey then failed at the student learning-scope assertion: `Student contest entries are not self-only: []`.
- The scenario fixture hard-codes contest dates ending `2026-12-15`; the run date is `2026-12-16`, so the fixture may be filtered as expired before the student/teacher role-scope assertions.

Correction plan:
1. Inspect the learning module's contest visibility rules and fixture date parsing to confirm the expired-date cause before changing anything.
2. If confirmed, make the scenario fixture date relative to the test runtime (active from yesterday through a future window), keeping the two distinct student records and self/assigned-student assertions unchanged.
3. Rerun the exact-head full build and validation; do not weaken role isolation assertions.
4. Treat PR-time live bundle mismatch as expected pre-deploy evidence only; after merge verify the actual deployed SHA and bundle on the public live origin.

### Confirmed cause and exact correction

The timestamps show the student learning route was opened at 18:42:24.56 and the entries assertion ran at 18:42:25.60, immediately after navigation. `LearningModulesPage` reads the demo fixture in a React `useEffect` and only then renders `.contest-entry-row`; unlike the teacher assertion, the student assertion did not wait for that async render. The hard-coded contest dates are not the cause: `visibleEntries` scopes by student ID and does not filter entries by contest date.

Correction: wait for the expected student contest row to become visible (bounded 8s) and the periodic report row before reading either list. Keep exact self-only and private teacher-note assertions unchanged.

## Eleventh CI correction — admin learning data hydration race

At exact head `be34d52877855df0336691be5fc5621bf87c77c6`, the new student waits allowed the student self-only assertions to pass. The full scenario then reached the admin learning route and failed at `Academy admin must see all academy contest entries: []`. The admin assertion also reads `LearningModulesPage` immediately after route navigation, before its demo-data `useEffect` completes.

Correction plan:
1. Add bounded waits for the expected two admin contest rows and two periodic-report rows before collecting their text.
2. Keep the exact two-entry academy-wide assertions and review-action count unchanged.
3. Rerun exact-head full build and validation; continue correcting only verified failures, never bypass the journey.

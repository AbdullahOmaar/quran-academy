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

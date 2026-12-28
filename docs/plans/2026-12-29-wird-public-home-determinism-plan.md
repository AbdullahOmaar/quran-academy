# Plan — deterministic public Home and admin-only pricing
Date: 2026-12-29
Base/main SHA: `746f9300f05a643179f5b317da546823a6325e3b`
Branch: `fix/wird-public-home-release-determinism-2026-12-29`
Scope: public landing deterministic content and pricing-source resilience; no redesign and no production writes.

## Read-only inspection findings (before implementation)

1. `apps/web/src/App.tsx`: the Arabic H1 is literal JSX: `رحلتك مع القرآن` + `تبدأ بوِرد`. It is not read from localStorage, an API, a fixture, or a rotating variant. The public language preference is persisted as `ward-language-v1`, but only chooses Arabic/English.
2. `apps/web/src/i18n.ts`: `وِردٌ يتجدد، وأثرٌ يبقى.` is the static `public.footer` translation, not the H1. The reported phrase `رحلة هادئة لحفظ القرآن الكريم ومراجعته بثقة` was not found in the inspected public source. No source evidence currently attributes it to a code path.
3. `apps/web/src/lib/sync-public.ts`: active public plans use the read-only `public_academy_plans` RPC. The activeOnly path contains no localStorage read/write/cache fallback. RPC errors propagate to the designed public unavailable state. However, a successful empty RPC result, or a result whose rows all fail public validation, currently becomes an empty array and is presented as `الباقات قريبًا`, not the requested `الباقات قيد التحديث`.
4. `apps/web/src/PublicSiteSections.tsx`: RPC rejection renders the designed unavailable state and retry. No prices are rendered while loading or unavailable.
5. `apps/web/scripts/live-public-plans-390-1440.mjs`: an existing browser-local stale-price fixture uses `wird:public-plans:v1:<academyId>`; it is a test-only localStorage seed. The proof already blocks the RPC and checks that stale 80/150/240 USD rows do not render. Extend it to prove repeated successful loads, contaminated local storage, empty RPC, and 375/390/1440 geometry.
6. `apps/web/public/sw.js`: the service worker uses a fixed `wird-shell-v2` cache namespace, caches JS/CSS assets cache-first, and uses a cached `index.html` only when navigation fetch fails. A fixed namespace can retain old shell/assets across releases until the worker script changes. `vite.config.ts` injects the exact source commit into `meta[name="wird-build-commit"]`; `main.tsx` currently registers `/sw.js` without that release identity. This is a plausible stale-release path under navigation/network failure, not proof that it explains every reported observation.
7. Public live network inspection from this execution environment was unavailable (DNS resolution failed); do not claim a fresh direct live observation. Existing deployed artifacts and source are the current evidence.

## Implementation plan

- `apps/web/vite.config.ts`: inject the exact `sourceCommit` into the built `dist/sw.js` during `writeBundle`, so the service-worker script bytes change on every release; keep the same SHA in `meta[name="wird-build-commit"]`.
- `apps/web/src/main.tsx`: register `/sw.js` with `updateViaCache: 'none'`, ensuring the browser revalidates the script instead of relying on HTTP cache.
- `apps/web/public/sw.js`: derive cache namespace from the build-injected SHA (local-only fallback for unbuilt development), and on activation delete all previous Wird release caches. Preserve network-first navigation, private API exclusions, and offline fallback.
- `apps/web/src/lib/sync-public.ts`: for `activeOnly`, reject missing/empty RPC data and reject a catalogue that produces no valid public plans. Keep the admin-managed RPC as the sole source; no localStorage fallback or hardcoded prices.
- `apps/web/scripts/live-public-plans-390-1440.mjs`: add repeated successful loads at identical values, contaminate only browser localStorage with known stale fixture rows and prove they cannot change the display, prove RPC error and empty catalogue both render the designed unavailable state with no prices, and cover 375/390/1440.
- `apps/web/scripts/pwa-offline-390.mjs` and focused contract tests: prove release-specific cache naming, registration binding to the build SHA, and deletion of prior release caches; retain offline/privacy behavior.
- Add a focused public-home determinism contract for exact H1 source, absence of rotating/seed-driven hero inputs, and exact approved headline in live capture.
- Update the existing `npm run check` registration only if a new contract test is added. Preserve existing assertions and bundle ceiling.

## Acceptance / validation

- Focused contracts and PWA browser test pass.
- Full `npm run check`, TypeScript build twice, validate, GitGuardian, live production QA and responsive 375/390/1440 checks all finish SUCCESS on one immutable PR head; SKIPPED is not PASS.
- Browser evidence records exact H1 and normalized admin RPC plan rows across repeated loads. Local contaminated storage cannot affect the result. RPC failure and empty source both show `الباقات قيد التحديث`, zero cards/prices, and retry.
- PWA test demonstrates new release activation removes prior `wird-*` cache namespaces while offline fallback and private-route exclusions remain intact.
- No landing redesign, no mascot on public Home, no production write/delete/mutation, no price edits, no schema/migration/secret changes, no Facebook/publishing, no #200 changes, no evidence-map promotion.
- PR remains Draft for independent Boss judgment; no Ready transition and no self-merge.

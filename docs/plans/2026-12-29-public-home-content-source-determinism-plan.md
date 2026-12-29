# Plan — deterministic public Home content sources
Date: 2026-12-29
Repository: AbdullahOmaar/quran-academy
Base/main SHA: `1101bbf09689b01c51be033587cb8c5e73867c27`
Branch: `fix/public-home-content-source-determinism-2026-12-29`
PR: one Draft PR only; no Ready transition or self-merge.

## Goal
Make the visible public Home headline resolve from one canonical translation source, and make public admin-managed plan presentation deterministic without replacing administrator-authored names or changing package values. Preserve the current landing design, layout, imagery, footer, login, and pricing.

## Read-only inspection findings (completed before this plan commit)
1. `apps/web/src/App.tsx` currently hardcodes the Arabic and English H1 in JSX even though `apps/web/src/i18n.ts` already contains the matching `public.homeTitle` translations. This is duplicate copy ownership. The Arabic approved text is `رحلتك مع القرآن تبدأ بوِرد`.
2. `apps/web/src/i18n.ts` contains `وِردٌ يتجدد، وأثرٌ يبقى.` under `public.footer`; it is footer copy, not an alternate H1. Keep it in the footer.
3. `apps/web/src/lib/sync-public.ts` reads public plans only from the read-only `public_academy_plans('wird-academy')` RPC. It has no browser-storage fallback or hardcoded public package names/prices. The returned list currently preserves RPC row order; add a deterministic `sortOrder` then stable `id` tie-breaker for equal sort positions.
4. The SQL RPC is administrator-backed and returns active rows ordered by `sort_order, created_at`. Plan names are therefore administrator-managed content, not a client-side rotating copy list. Do not hardcode or overwrite names. The current exact-SHA production run observed one stable set across repeated reads: 8/40 USD, 12/55 USD, 16/70 USD, with names `الأساس / التقدم / الإتقان`.
5. `apps/web/scripts/live-public-plans-390-1440.mjs` already performs repeated public RPC reloads and compares the full name/price/details/featured fingerprint across three samples at 375/390/1440. Its current acceptance also hardcodes three Arabic plan labels, which incorrectly rejects other valid administrator-authored names such as `الأساسية / المتقدمة / المكثفة`. Change acceptance to identify the three known public rows by session count and current approved price/currency/featured state, require non-empty unique administrator-provided names, and retain cross-reload fingerprint equality.
6. Service-worker release isolation is already implemented on this base: Vite injects the exact source SHA into `sw.js`, cache namespaces include that SHA, the worker script is revalidated, and activation removes old Wird caches. Do not duplicate or redesign this mechanism. Keep its existing regression coverage.
7. Exact-base Actions evidence is available for `1101bbf09689b01c51be033587cb8c5e73867c27`: deploy run `52441374138` SUCCESS and public read-only readiness run `52441401634` SUCCESS. The latter's log records `version.json` 2.0.0 at the exact SHA, bundle parity, public Home/Login at 390/1440, the approved H1, stable live plan data, and zero production mutations. This is Actions evidence, not a claim of direct observation by this maintainer.

## Implementation scope
- `apps/web/src/i18n.ts`: store each locale's canonical public Home title as two newline-separated lines while preserving the exact current wording.
- `apps/web/src/App.tsx`: render the H1 from `t('public.homeTitle')`, splitting only the line break needed to preserve the existing visual emphasis and composition. Do not change CSS, layout, or public imagery.
- `apps/web/src/lib/sync-public.ts`: sort public active rows deterministically by `sortOrder`, then `id`; retain the RPC as the sole public source and preserve all returned names/prices.
- `apps/web/scripts/wird-identity-contract.test.mjs`: assert the H1 uses the canonical translation source, Arabic/English values remain approved, footer copy remains separate, and static Open Graph/Twitter title metadata stays aligned with the approved phrase.
- `apps/web/scripts/live-public-plans-390-1440.mjs`: remove brittle hardcoded plan-name expectations; assert three non-empty unique admin-managed names, stable session/price/featured identities, and identical full fingerprints over repeated actual RPC reads and all target viewports.
- No database migrations, production writes, package edits, mascot/landing redesign, or LIVE_DEMO credentials.

## Validation and acceptance
- Focused: existing `wird-identity-contract.test.mjs`, syntax checks, and the live public plans 375/390/1440 browser workflow.
- Full: repository `npm run check`, validate, TypeScript build twice, GitGuardian, and `live-production-qa`; every required check must be terminal SUCCESS on one immutable PR head. SKIPPED, absent, or in-progress is not PASS.
- Live proof must pin `version.json` and the served bundle to the exact deployed base SHA; verify Home/Login, exact canonical Arabic H1, no raw errors, no public mascot, and stable admin RPC plan fingerprints. Do not claim direct-live viewing by this maintainer.
- PR remains Draft; publish exact-head SHA, all check conclusions, changed files, test evidence and limitations in one PR comment; stop for Boss judgment.
- Preserve evidence map 20 PROVEN / 7 PARTIAL / 2 BLOCKED and Nusuk `parityStatus=not_signed_off`. Keep #06/#07/#11, LIVE_DEMO, #438/#439, and #200 outside scope.

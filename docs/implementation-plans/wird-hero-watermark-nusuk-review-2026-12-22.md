# Wird hero watermark review fix — 2026-12-22

Base: `8e179ea8e79ae44f32b8526be16c559702c76082`
Branch: `fix/wird-hero-watermark-nusuk-review-2026-12-22`
PR: pending

## Goal
Remove the full-bleed academy artwork watermark that visibly crosses the student and teacher hero copy at 390px, while preserving the hero surfaces, role content, mascot card, and all existing navigation and form behavior.

## Confirmed root cause
`apps/web/public/internal-nusuk-theme.css` applies `/og-image-v2.jpg` as a full-surface `::before` layer to `.compact-focus` and `.lesson-detail-hero` at opacity 0.18, then places every child above it. The image contains large lettering/ornamentation and is visibly superimposed behind live hero text in the student and teacher 390px production captures.

## Scope and files
1. `apps/web/public/internal-nusuk-theme.css`: remove the decorative image layer from text-bearing compact-focus and lesson-detail hero surfaces; retain the existing surface, border, and content styles.
2. `apps/web/scripts/wird-hero-watermark-contract.test.mjs`: add a regression contract that the text-bearing hero selectors do not receive the full-bleed OG watermark and that hero copy remains above the surface.
3. `apps/web/package.json`: include the new contract in `npm run check`.
4. `.github/workflows/live-production-role-mushaf.yml`: register this exact review branch in PR gate, UI/UX-only detection, and merged-PR detection so live QA runs read-only and does not enter production mutation flows.
5. `docs/evidence/wird-hero-watermark-nusuk-review-2026-12-22.md`: record exact-head test, official-reference comparison evidence, deployment SHA/bundle, and live 390px captures.

## Outside scope
- No landing, login, or public plans edits.
- No pricing, package, auth, database, Supabase, migration, RLS, secret, or environment changes.
- No lesson/session/financial production writes.
- No new product features or broad redesign.
- No changes to mascot assets, bottom navigation, app bar, or Bottom Sheets.

## Validation and acceptance
- Run the focused regression contract, full `npm run check`, and `npm run build`.
- Require PR CI and read-only `live-production-qa` to run on the exact final PR head; report skipped steps separately.
- Capture student and teacher 390px screenshots after the fix; verify hero copy has no watermark/ornament overprint, no horizontal overflow, and no runtime errors.
- Compare WIRD live captures against the official Nusuk reference assets captured by `capture-nusuk-reference-assets.mjs`; do not compare WIRD to itself or claim parity.
- Merge only after exact-head checks pass; independently verify automatic deployment SHA/bundle and live 390px result.

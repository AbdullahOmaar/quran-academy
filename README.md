# Wird Academy — Quran learning platform

This repository contains the canonical Wird Academy application. The production web app lives in `apps/web`.

## Start here

1. Read [the web app guide](apps/web/README.md) for local setup, routes, source map, checks and automatic deployment.
2. Review the current batch plan under [docs/plans](docs/plans/).
3. Use GitHub Actions as the authoritative CI record for the exact commit SHA. After merge, verify Cloudflare Pages deployment and the live 390px evidence before marking a WIRD criterion complete.

## Main application

- React + TypeScript + Vite web application: `apps/web`.
- Role areas: student, teacher and admin; public home and login.
- Arabic and English UI with RTL/LTR handling.
- Supabase Auth and selected backend functions are integrated; some workflows still have demo/local or staged behavior. Check each WIRD acceptance record before claiming end-to-end backend completion.
- Pricing/packages remain admin-managed and dynamic. Do not hardcode amounts.

## Development gates

```bash
cd apps/web
npm ci
npm run dev
npm run check
npm run build
```

## Product and release rules

- Preserve the existing Nusuk-inspired UI system; extend existing components rather than rebuilding.
- Forms use internally scrollable Bottom Sheets that leave the bottom navigation visible.
- Unreleased capabilities use a clear «قريبًا» state, never raw technical errors.
- Keep secrets out of docs, fixtures and client bundles.
- Do not treat merge, a fixture screenshot, or a successful deploy trigger as proof of live acceptance. Record the exact PR, commit, bundle, CI artifacts and live readback.
- Owner decisions remain `BLOCKED-OWNER` until supplied; never fabricate pricing, payment providers, certificate text/signatures or monitoring vendors.

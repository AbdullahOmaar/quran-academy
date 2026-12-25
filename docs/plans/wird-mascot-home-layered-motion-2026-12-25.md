# Owner batch: home-hero mascot and independent layered motion

Date: 2026-12-25
Base: `9d7fbaba2e0dc4229ccfa2a3aedf0baa2cbc836a` (PR #383 merge)
Branch: `feat/wird-mascot-home-layered-motion-2026-12-25`
Scope: one owner-approved mascot batch, one PR, one writer.

## Inspection findings

- The public `HomePage` hero is `.landing-hero > .landing-grid`; its two-column layout, copy, art frame, gradient background, and CTA are existing approved structure. The mascot is not currently rendered in this hero.
- Existing authenticated role heroes use `WirdRoleHero` and `WirdMascot`; the approved runtime artwork is flattened raster. `INTEGRATION.md` explicitly records that no independently exported arm/scarf/eye/pencil layers were supplied and current motion is whole-image float only.
- The current hero image assets live under `apps/web/src/assets/mascot/`; inspect the approved original and existing pose sheets before deriving any transparent part layers. Do not use substitute artwork or invent colors/shapes.
- Existing `WirdMascot` internal loading/empty/error states and Nusuk role shell must remain intact. This batch adds independent movement to the approved character only; it does not redesign those surfaces.
- Explicit owner instruction in this batch authorizes a mascot overlay in the public home hero only. Keep all other landing content, background, dimensions, copy, CTA, login, pricing, and public brand unchanged.

## Design and implementation plan

1. Inspect the approved full character and pose sheets at source resolution. Record file dimensions and SHA-256 before editing.
2. Derive actual transparent layers from the approved artwork, preserving exact silhouette, proportions, linework, and palette. Required independently animated parts: arms/hands, scarf/ribbon, eyes/facial details, Quran cover/pages, and any small accent/features present in the source. Keep a static assembled fallback.
3. If a required part cannot be isolated cleanly from the supplied source, do not fake motion by moving the complete character or inventing geometry. Document the exact extraction method and source pixels; use carefully masked cut-outs with overlap/underpaint so seams do not appear.
4. Add the layered character to the existing public home hero as a transparent foreground element with no card, square, panel, or new background. Preserve the existing hero grid and background; position responsively without covering copy or CTA.
5. Implement short, independent CSS transforms/keyframes for the actual separated parts, coordinated as one calm reading/welcome gesture. Respect `prefers-reduced-motion`; keep a static fallback for unsupported/reduced motion.
6. Keep current internal role hero, loading, empty, error and achievement usage working; apply the layered character only where it can reuse the approved art without changing layout or behavior.
7. Add focused source-contract and rendering tests for exact hero placement, no new backing box/background, distinct layer elements/keyframes, responsive fit, accessibility, reduced motion, and unchanged public hero structure.
8. Extend the existing live visual workflow to capture the home hero at 390px and 1440px, plus internal loading/empty/hero at 390px. Keep production QA read-only.

## Files expected to change

- `apps/web/src/App.tsx` — render the mascot in the existing `HomePage` hero without changing its content structure.
- `apps/web/src/WirdMascot.tsx` / `WirdMascot.css` — route existing internal hero/loading/empty variants through the layered source component with localized accessible labels; preserve the static error fallback.
- `apps/web/scripts/wird-28-live-mascot-state-matrix.mjs` and `.github/workflows/live-production-role-mushaf.yml` — verify role heroes plus loading/empty/error at 390px and 1440px on candidate preview and exact deployed release.
- `apps/web/scripts/wird-28-mascot-state-matrix-390.mjs` and `wird-14-28-natural-live-state-audit.mjs` — use the actual rendered layered SVG source in the local 390px fixture and retain the layered asset/layer-count evidence in natural live audits; verify reduced motion disables every animated part.
- `apps/web/src/assets/mascot/` — transparent part layers derived from the approved original; document source hash and extraction process in `INTEGRATION.md`.
- `apps/web/src/styles/00-base-and-public.css` — narrowly scoped positioning only; no landing background/structure redesign.
- focused mascot/identity/visual contract tests and the existing live production workflow for exact 390/1440 captures.
- this plan, with exact head, test outcomes, deploy SHA, live bundle and screenshot artifact paths.

## Acceptance gates

- Approved source art preserved exactly; independent part layers have visible non-zero movement independent of the body.
- No full-image-only animation as a substitute; no fabricated layer art; no opaque/square backing shape.
- Public home hero remains the same layout, dimensions, background, text and CTA apart from the transparent mascot.
- Internal loading/empty/error and role hero states remain correct; Arabic RTL/English LTR and light/dark continue to work.
- `prefers-reduced-motion` disables all decorative movement.
- Capture and inspect public home plus internal role heroes/loading/empty/error at 390px and 1440px; no overlap, clipping, layout shift, or contrast/accessibility regression. The WIRD-28 matrix must produce 48 captures (12 role heroes plus 36 state captures) and prove six independent motions with reduced-motion disabled.
- All required PR checks SUCCESS on one exact final head; no SKIPPED accepted as a pass.
- After merge, verify Cloudflare deployment source SHA equals merge SHA; verify live home/login and exact JS bundle; inspect live 390px/1440px captures.
- No production writes, cleanup, schema changes, secrets, pricing changes, or manual Cloudflare deploy. PR #200 remains untouched.

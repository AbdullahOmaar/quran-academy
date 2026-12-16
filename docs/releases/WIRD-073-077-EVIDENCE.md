# WIRD-073..077 — evidence ledger

PR: #205  
Branch: `feat/wird-073-077-modular-i18n-visual-governance-2026-12-16`  
Base: `89d13ed709e52d52f11662c1d3515d685be16dcd`  
OS reference: `P-3A-12` — canonical record URL not confirmed; do not substitute another OS project.

| ID | Implementation evidence | Tested | Merged | Deployed | Live verified | Accepted / open reason |
|---|---|---|---|---|---|---|
| WIRD-073 | CSS extracted to six ordered modules; App.tsx and lib/sync.tsx extraction not yet done | CSS contracts are being run in CI | no | no | no | OPEN: App.tsx and sync.tsx remain large; no before/after screenshot matrix |
| WIRD-074 | Existing typed key union and Arabic/English records; CI key-parity validator and negative tests added | pending exact-head CI | no | no | no | OPEN: broader UI copy migration, qps browser rendering and Intl coverage not yet evidenced |
| WIRD-075 | Existing Playwright/localization/live harness retained; this batch still needs complete 360/390/768/1440 × ar/en × light/dark matrix and intentional-overflow negative case | partial pre-existing checks only | no | no | no | OPEN: matrix/artifacts for all combinations not yet proven on this head |
| WIRD-076 | Root README added; app README corrected and demo credentials removed | pending secret-string scan and CI | no | no | no | OPEN until repo-wide scan confirms no legacy credentials/contradictory docs |
| WIRD-077 | Reusable release template and this per-batch evidence ledger added | pending CI and post-deploy evidence | no | no | no | OPEN until exact PR/SHA/bundle/screenshots/live readback and canonical OS record link are attached |

## BLOCKED-OWNER
- `LIVE_DEMO_*` six secrets: authenticated live role journeys; fixture-only fallback remains explicitly labelled.
- `OS207_WORKER_SECRET`: worker operations; no secret or DB write invented.
- WIRD-061 payment gateway: no provider selected or fabricated.
- WIRD-062 certificate wording/signature: no content/signature invented.
- WIRD-071 monitoring provider: safe allowlisted local monitoring foundation only; no paid provider selected.
- Canonical OS P-3A-12 record URL: must be supplied/resolved before attaching a link.
- Local font license/source: do not self-host unlicensed fonts.

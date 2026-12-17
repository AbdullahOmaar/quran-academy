# Quran.ws embedded Hafs reader — implementation plan

Date: 2026-12-17
Base: `main` at `089ac8f75d72fa12d97254ead6e90fa1167218ec`
Scope: one branch and one PR; do not modify PR #200 or its branch.

## Objective
Replace the current empty/coming-soon lesson Mushaf panel with an embedded, locally served Hafs reader powered by the pinned Quran.ws engine. Teacher and assigned student see the same page; teacher word selection and page turns broadcast the stable word key; students follow automatically; the teacher's position is persisted and restored. The reader opens as a Nusuk-style bottom sheet that stays behind the mobile bottom navigation.

## Verified upstream inputs / rights gate
- Engine npm artifact: `@quran.ws/engine@0.11.0`, `license: MIT`, npm `gitHead` `3b65c408c4e97c8ad852379669a29c41fb121503`, npm SHA-512 integrity `sha512-qwMN/7TnX4ZVFY1UB/sNpn1eWrhZqR7sGPTyQxm4my7g7xdbLavLr7p9kDn4bT4ozfkEu6sN1HYCgMRN2eJnKw==`.
- Exact engine `package.json` and `LICENSE` inspected at that gitHead. The LICENSE distinguishes MIT code, CC BY 4.0 Quran.ws-owned data (attribution waived inside a product), and third-party KFGQPC material.
- Page data: `quran-engine-pages-hafs-kfgqpc@0.8.0`, release `data-v0.8.0`, release commit `073da15151f77569716bd47792f21fb442fe1502`, archive SHA-256 `025b4b5dd008b35e23e1f409482283068783eb4e40909ea748770b3c28a79b3e` (verified against downloaded bytes and GitHub release digest). `VERSION.json`: source `quran-ws/quran-svg-elements@v2.0.1`, KFGQPC Madani v4 / 1441 AH, Hafs, 604 pages.
- Archive `NOTICE.txt` contains the full KFGQPC usage grant for websites/software worldwide, and the physical Mushaf printing/import-for-sale restriction. Do not use the archive's optional fonts or ornaments in this integration. Use only `.qvp`, `.words.json`, and `atlas.qva`.
- The app currently has no Quran.ws dependency and passes `words={[]}`; no Quran.ws package is installed yet. Pin the npm dependency and lock integrity before shipping.

## Files expected to change
- `apps/web/package.json` and package lock: exact engine pin and integrity.
- `apps/web/scripts/sync-quran-ws-data.mjs`: download the immutable data release at build time, verify SHA-256 before extraction, copy only the allowed Hafs QVP page/word sidecars and atlas into `public/quran/hafs`; fail closed on mismatch.
- `apps/web/src/LiveMushafPanel.tsx`: engine canvas reader, stable page-local word mapping, teacher controls, student follow, automatic page changes, current-page/word highlight, reconnect restore, local fallback position, bottom sheet.
- `apps/web/src/App.tsx`: pass exact session/teacher context and planned/active lesson status; no change to other lesson controls.
- `apps/web/src/lib/sync.tsx`: persist/restore `word_id`, `page_number`, `riwayah_code`; enforce payload role checks client-side as defense in depth.
- Four ordered Supabase migrations: extend existing `mushaf_position_checkpoints`; private `realtime.messages` SELECT for the assigned teacher and that session's student; INSERT for the assigned teacher only; checkpoint INSERT/UPDATE only (no DELETE/FOR ALL); strict 1–114 surah word-ID range; no cross-student read/write.
- Mushaf styles and existing contract/security tests; add explicit negative tests for student A/B isolation and student write denial.
- `docs/research/` licence register updated with exact installed npm artifact and data archive details.

## Checks
- npm/pnpm lock integrity and upstream archive digest verification.
- Engine load + render smoke test for actual page 001 and page 002; validate sidecar keys against `page.wordKey(i)` and 604 page/word sidecars.
- Existing `npm run check`, `npm run build`, plus new reader/permission contract tests.
- Supabase migration dry-run/apply and read/write RLS negative tests against the existing project (must use the exact approved Supabase account/project; do not guess among linked accounts). The disposable WIRD-090 SQL integration test is wired after the OS-207 fixture seed in the clean migration-chain CI job.
- GitHub CI on the final head SHA; automatic Cloudflare Pages deployment; live production check at 390px with actual rendered Quran page in teacher and student views, screenshots/artifacts.

## Acceptance
- Same Hafs page and same stable selected word for assigned teacher/student, with realtime follow and page navigation.
- Position restored after reload/reconnect and saved to the existing checkpoint row.
- Student cannot publish, and one student cannot join/read another student's session channel or checkpoint.
- Quran assets are served from the Wird Academy origin, not a quran.ws website/CDN at runtime.
- CI green on the exact final head SHA; deploy succeeds; live 390px evidence contains actual Quran page content for both roles.
- PR #200 remains untouched.

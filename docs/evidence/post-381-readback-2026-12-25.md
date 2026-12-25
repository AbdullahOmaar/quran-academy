# Post-merge evidence ledger — PR #381 (2026-12-25)

## Merge and deployment

- PR #381 head: `79fe87018683b76238737ec9e0c087275aa98207`.
- Required checks on that exact head: validate SUCCESS; build ×2 SUCCESS; live-production-qa SUCCESS; GitGuardian SUCCESS.
- Squash merge and `main`: `0f2a4d9ebcffd1872ad575f6f7381ffe99f933c5`.
- Cloudflare Pages production deployment: `a16563f5-a3f8-4cde-932c-69955358ef9e`; source branch `main`; source SHA exactly matches merge SHA; latest stage `deploy` SUCCESS.
- Main post-merge build run `51836349597`: completed SUCCESS, 46/46 steps.
- Live PR QA run `51834047838`: home/login and exact deployed base SHA/bundle SUCCESS; admin-managed package cards 40/55/70 USD at 390/1440 SUCCESS; Bottom Sheet matrix for all three roles at 390/1440 SUCCESS.
- Direct live read: `https://wirdacademy.pages.dev/` and `/login` both HTTP 200. The app bundle remains `/assets/index-OdVIUiqZ.js` because #381 changed only workflow/audit/docs, not frontend source. Cloudflare independently confirms the new source SHA is deployed.

## Natural-state audit

Artifact `17868145249` (`wird14-28-natural-live-state-audit-79fe87018683b76238737ec9e0c087275aa98207`):
- Six authenticated captures: student/teacher/admin × 390×844 and 1440×1000.
- Twelve PNG captures with SHA-256 manifest; exact production base SHA `8c081c6a5f5fef0231ea14f59a982351cfea5107` and bundle pinned.
- Natural loading and empty states observed. Natural backend error was `not_observed`.
- Zero blocked mutations, production writes/deletes, request failures, runtime errors or raw backend leaks.
- This audit ran against the exact current production base during PR CI; because #381 did not alter frontend source, the post-merge bundle is unchanged. It does not establish a natural backend error state.

## Map classification

- WIRD-22 remains PROVEN from #380's exact post-deploy authenticated `teacher_availability` proof.
- WIRD-14 remains PARTIAL: natural loading/empty now observed on role screens, but learning-route-specific loading/long-page evidence and a genuine backend error were still missing from #381's audit.
- WIRD-28 remains PARTIAL: natural loading/empty observed, but no natural error and no complete role/theme/state mascot matrix.
- WIRD-17 remains PARTIAL / BLOCKED-OWNER (no owner-assigned real student/teacher session).
- WIRD-18 / P-3A-12 remains PARTIAL / BLOCKED-OWNER (no designated postponement session or write approval).
- #02, #16, #25 remain BLOCKED. Nusuk remains `not_signed_off`.

Map total unchanged: **20 proven / 6 partial / 3 blocked**. No production writes, deletes, migrations, price changes, session creation, or data cleanup. Landing and PR #200 untouched.

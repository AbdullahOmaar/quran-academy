# Evidence provenance — 2026-12-24

- Origin: https://wirdacademy.pages.dev
- Deployed/source commit: b61213ed9c0c6cfcefb8aaad3da5419584a7627b
- Bundle: /assets/index-BGMXyEro.js (HTTP 200)
- Source workflow run: 51563423918
- Source artifact: 17759193833 (main-live-role-mushaf.zip)
- Screenshots are from authenticated Supabase demo sessions on live production, not local preview.
- Learning routes: student /student/learning, teacher /teacher/learning, admin /admin/learning; all 390×844.
- Each learning record has no mutating data requests and no runtime errors. Read-only RPC requests are recorded in per-role JSON.
- Learning state limits: current empty-content messages are observed; loadingVisible=false; no production error was injected or captured.
- Teacher waiting test: authenticated teacher route /teacher?tab=calendar; 50 source rows (5 demo), zero rendered calendar rows, zero visible real sessions, zero visible demo sessions. No waiting-state detail route was reachable.
- No production session, class, meeting URL, write or delete was created or changed.
- Nusuk references: docs/ui-ux-reference-nusuk.md and docs/NUSUK-RESOURCES.md; available Michele Sabty image is a compressed case-study export, while store assets are promotional/listing captures. No raw internal 390px Nusuk screens are available.
- #14 remains PARTIAL; #17 remains PARTIAL/BLOCKED-OWNER; #28 remains PARTIAL pending owner acceptance. Nusuk not_signed_off.

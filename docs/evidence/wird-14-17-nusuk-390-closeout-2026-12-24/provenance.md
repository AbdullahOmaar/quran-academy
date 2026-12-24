# Evidence provenance — 2026-12-24

- Origin: https://wirdacademy.pages.dev
- Deployed/source commit: b61213ed9c0c6cfcefb8aaad3da5419584a7627b
- Bundle: /assets/index-BGMXyEro.js (HTTP 200)
- Source workflow run: 51576747644
- Source artifact ID: 17766210540
- Source artifact name: live-production-role-mushaf-aa5d28657a91751acbc80243c44ac132d78d8234
- Learning screenshots are authenticated Supabase read-only live production captures. Home/profile/chat and teacher calendar screenshots are live production quick-access demo UI captures with VISUAL_DEMO_ONLY=true; they are not claimed as authenticated Supabase sessions.
- Learning routes: student /student/learning, teacher /teacher/learning, admin /admin/learning; all 390×844.
- Each learning record has no mutating data requests and no runtime errors. Read-only RPC requests are recorded in per-role JSON.
- Learning state limits: current empty-content messages are observed; loadingVisible=false; no production error was injected or captured.
- Teacher waiting test: live production quick-access demo route /teacher?tab=calendar. The exact observed session visibility and waitingStateVisible result are recorded in wird-17-live-blocker.json. No session or meeting URL was created; if the waiting state is absent, the blocker is an owner-assigned real session.
- No production session, class, meeting URL, write or delete was created or changed.
- Nusuk references: docs/ui-ux-reference-nusuk.md and docs/NUSUK-RESOURCES.md; available Michele Sabty image is a compressed case-study export, while store assets are promotional/listing captures. No raw internal 390px Nusuk screens are available.
- #14 remains PARTIAL; #17 remains PARTIAL/BLOCKED-OWNER; #28 remains PARTIAL pending owner acceptance. Nusuk not_signed_off.

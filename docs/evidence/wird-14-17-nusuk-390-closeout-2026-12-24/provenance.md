# Provenance — WIRD-14 / WIRD-17 / Nusuk directional evidence

- Captured source origin: https://wirdacademy.pages.dev
- Source and deployed commit: `b61213ed9c0c6cfcefb8aaad3da5419584a7627b`
- Observed bundle: `/assets/index-BGMXyEro.js` (HTTP 200)
- Source workflow: Live production role and Mushaf verification, run `51563423918`
- Source artifact: `17759193833` (`main-live-role-mushaf.zip`)
- Authenticated role scope: Supabase student, teacher and admin demo accounts; screenshots are captured from live production routes.
- Viewport: 390×844 for all archived images.
- WIRD-14 routes: `/student/learning`, `/teacher/learning`, `/admin/learning`.
- Each WIRD-14 capture reports `classification=live-production-read-only`, empty `mutatingDataRequests`, empty `runtimeErrors`, and fixed bottom navigation visible at document end.
- Read-only RPCs recorded by source artifact: `academy_visible_people`, `halaqa_learning_progress`. They are POST transport requests for read-only RPCs; no mutating data request was observed.
- WIRD-17 attempted route: `/teacher?tab=calendar`. Authenticated teacher source reported 50 session rows (5 demo rows), but zero visible calendar rows, zero visible real sessions, zero visible demo sessions, and no visible session IDs. No waiting-state detail page could be reached without a legitimate assigned session.
- WIRD-17 blocker screenshot: cropped from the authenticated live teacher calendar capture in the same source artifact; no session was created and no meeting URL was added.
- Nusuk comparison: current project policy and `docs/NUSUK-RESOURCES.md` identify `michele-05.png` as a compressed case-study export and official App Store/Google Play images as store/promo captures. The available comparison artifact contains official store promo composites, not raw 390px internal Nusuk captures. The board labels that limitation on every row.
- All archived images are WebP derivatives of the exact source captures; source JSON is retained with account UUIDs removed. Per-file hashes are in `SHA256SUMS`.
- Production writes: 0. Production deletes: 0. Production session/class/meeting creation: 0. No Supabase schema/RLS/secret changes.
- Important limit: WIRD-14 archive proves the authenticated live learning routes and their observed empty content messages. It does not prove a live loading state or a live error state; no production fault injection was used. Thus #14 remains PARTIAL.
- Important limit: #17 remains PARTIAL / BLOCKED-OWNER for the missing legitimate assigned teacher session.
- Nusuk parity remains `not_signed_off`; all four internal-screen comparisons are classified BLOCKED because there is no like-for-like raw internal Nusuk screen in the available project artifacts. Store/promo imagery is contextual only.

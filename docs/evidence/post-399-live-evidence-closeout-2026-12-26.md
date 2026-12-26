# Post-#399 live evidence readback — 2026-12-26

## الحكم

**PASS for the read-only production role/UI evidence on the exact #399 merge SHA, with explicit owner-gated exclusions.** This does not sign off Nusuk parity or prove owner-controlled lifecycle flows.

- PR #399 merged as `42cd67837a41941d9009cd011f3b0cdb542fdfba`.
- Live workflow: [run 51958419929](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51958419929), attempt 2, completed SUCCESS.
- Live origin: https://wirdacademy.pages.dev.
- `live-production-readiness/summary.json`: status passed; expectedSha and deployedSha both equal `42cd67837a41941d9009cd011f3b0cdb542fdfba`; `/version.json` returned HTTP 200; bundle `/assets/index-DT1GgEIn.js` returned HTTP 200; home and login were captured at 390x844 and 1440x1000.
- `wird-14-live-learning-route-audit/summary.json`: status passed; home HTTP 200, version HTTP 200, deployed SHA exact, bundle HTTP 200; six authenticated learning-route captures (three roles x two viewports).
- `live-role-screen-matrix/summary.json`: authenticated Supabase role matrix passed, 94 route/viewport records for student, teacher and admin at 390 and 1440; no runtime errors.
- `live-bottom-nav-end-scroll-390/summary.json`: passed for all three roles; fixed bottom navigation remained visible and end-of-content clearance was positive (student 45.16px, teacher 48.66px, admin 15.63px).
- `role-bottom-sheet-matrix/summary.json`: passed; 18 authenticated evidence records across student/teacher/admin contexts and 390/1440. The captured forms include teacher assessment and admin workflows; no claim is made that a separate student form was captured. Sheets open above the visible bottom navigation and their content scrolls internally.
- `live-public-plans/summary.json`: passed at 390 and 1440. Three plans are read from the live admin-managed source (8 classes / 40 USD, 12 / 55 USD, 16 / 70 USD); repeated loads and cached fallback passed. No plan edit/save was performed.
- Official Nusuk comparison: [artifact 17917275558](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51958419929/artifacts/17917275558), four directional student/teacher light/dark comparisons at 390px. Its summary explicitly identifies official Apple App Store / Google Play promotional/listing assets, not raw in-app Nusuk screenshots; `parityStatus=not_signed_off`.
- Role/Mushaf artifact: [artifact 17917260753](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51958419929/artifacts/17917260753), downloaded and inspected; 583 files, including role, learning-route, Bottom Sheet, scroll, pricing and Nusuk evidence. SHA-256 digest: `b2950c4a3181f7dbc7d9e6806f443d89b2baa3b6a21e16f38ed5b98be6bdf98e`.
- Nusuk comparison artifact digest: `489c1b1715f97c9c9922e79b4c7265c23c13512817cdff5f2512a26234c81a56`.

## Explicit limits — not PASS

- Outcome summary is `passed_with_external_dependencies`, scope `owner_ui_ux_only`.
- Mushaf two-account sync is `owner_blocked_missing_mushaf_session_id`; postponement lifecycle is `owner_blocked_missing_postponement_session_id`.
- Real class lifecycle was not run under the owner UI/UX-only order; class/attendance/assessment/homework and Mushaf-sync steps marked SKIPPED are not successful proofs.
- Admin price editing was owner-blocked; only read-only display of admin-managed packages passed.
- The role outcome summary reports no evidence for quick-access demo/chat/teacher-waiting live captures; local quick-access fixtures are not substitutes for authenticated production sessions.
- No production writes or deletes were performed.

## 29-item evidence map

No acceptance criterion for a PARTIAL or BLOCKED item was completed by this run. Keep **20 PROVEN / 7 PARTIAL / 2 BLOCKED** unchanged:
- PARTIAL: #06, #07, #11, #14, #17, #18, #28.
- BLOCKED: #16, #25.
- Nusuk parity: `not_signed_off`.

#200 remains deferred and untouched. No landing-page changes, mascot changes, price edits, production writes/deletes, session creation or cleanup.

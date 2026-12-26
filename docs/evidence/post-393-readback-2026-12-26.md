# Post-#393 deployment and live-evidence readback — 2026-12-26

## Release verdict

**PASS — exact merge, Cloudflare deployment, and post-deploy read-only live QA.**

- PR [#393](https://github.com/AbdullahOmaar/quran-academy/pull/393) merged after validate, build x2, GitGuardian, and live-production-qa were all SUCCESS on exact head `e1d7dc8c0c71e830b4150018262c841b619f1a1d`.
- Merge commit / deployed main: `934ccd9fa45c667e0379e4bbfc7450d941200272`.
- Cloudflare Pages deployment: `183fff23-5607-4e61-9552-85deaacba9cf`; queued, initialize, clone_repo, build, and deploy stages all SUCCESS.
- Post-merge TypeScript build run [51920609993](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51920609993): SUCCESS.
- Post-merge live-filled-demo 390px run [51920656724](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51920656724): SUCCESS.
- Post-deploy live role/Mushaf QA run [51921080123](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51921080123): SUCCESS; its outcome is `passed_with_external_dependencies`, not an assertion that owner-gated flows passed.
- Exact live origin: `https://wirdacademy.pages.dev`.
- Exact deployed SHA matched expected SHA. Bundle `/assets/index-CMAM8f74.js` returned HTTP 200. Home and login were captured at 390 and 1440; root language/direction remained Arabic RTL and document/body widths matched the viewport.

## Authenticated roles and responsive route coverage — PASS

- Authenticated Supabase role matrix: student, teacher, admin; 390x844 and 1440x1000; 94 route/evidence records; `runtimeErrors=[]`.
- Live production capture includes authenticated student, teacher, and admin sessions at 390px and 1440px.
- Student/teacher/admin learning routes were audited at both widths. No horizontal overflow, runtime errors, raw backend leaks, or mutating requests were recorded in the natural-state evidence.
- Quick-access chat/drawer and teacher waiting-state captures were read-only. A demo-only or waiting shell is not treated as proof of a real assigned lesson.

## Bottom Sheets — PASS

- `role-bottom-sheet-matrix/summary.json`: `status=passed`, 18 evidence records, authenticated Supabase context for student, teacher, and admin, and zero runtime errors.
- Actual form surfaces captured: teacher assessment; admin add-user, create-group, create-session, notification, invoice, certificate, and plan-editor flows at 390x844 and 1440x1000. The student account is part of the authenticated role context; this is not a claim that a student form was captured.
- At 390px, each captured mobile sheet ended at y=778 while the persistent bottom navigation began at y=780 and remained visible. Sheet form surfaces used `overflow-y:auto`; long forms had scrollHeight greater than clientHeight.
- At 1440px, sheets were bounded to 680px and used internal scrolling; the mobile bottom navigation is not rendered at desktop width.
- Crowded admin plans route remains a dedicated page; the plan editor interaction is a sheet preview. No landing-page or public route changes.

## Dynamic plans and no-save boundary — PASS

- Live public cards showed three admin-managed plans at both 390 and 1440:
  - 8 classes / 40 USD
  - 12 classes / 55 USD
  - 16 classes / 70 USD
- Authenticated admin plan editor hydrated the stored 40 USD value. A local draft preview changed to 123.45 USD, invalid currency showed a safe “price unavailable” state, the original value was restored, and the sheet closed without save.
- `saveClicked=false`, `writeRequests=[]`, and production write/delete counts remained zero. No price, activation state, or commercial policy was changed.

## Natural state and internal mascot evidence

- Natural WIRD-14/WIRD-28 artifact `17901766944`: six authenticated captures (three roles x 390/1440). Natural loading and empty states were observed; natural backend error was `not_observed`. Production writes=0, deletes=0, blocked mutations=[], runtime errors=[], raw backend leaks=[].
- WIRD-14 and WIRD-28 remain PARTIAL. No injected error or client fixture is substituted for a natural backend error.
- WIRD-28 layered internal mascot artifact `17901571455` is controlled visual evidence, not natural backend-state evidence. It confirms the approved eight-layer artwork/seven independently animated parts and reduced-motion behavior within authenticated app routes only.
- Public landing/home was not changed; no mascot mount or animation is claimed on the landing page.

## Additional read-only evidence

- WIRD-22 read-only capture artifact `17901193783`: authenticated teacher identity/linkage verified, `teacher_availability` GETs returned HTTP 200 at 390 and 1440, temporary local-only draft changes reverted after route remount, and `writeRequests=[]`. The separate formal “verify without saving” workflow step was SKIPPED; the capture is supporting read-only evidence and does not change the canonical item classification.
- Live-filled-demo artifact `17901603475`: the admin opened an existing non-demo lesson detail and Mushaf page by real pointer click; the page rendered without writing attendance, assessment, homework, Mushaf position, or broadcasts. This is not two-account teacher/student word synchronization.
- Student and teacher calendars had zero visible legitimate assigned sessions in the current authenticated accounts; no session or meeting URL was created. WIRD-17 remains BLOCKED-OWNER.

## Nusuk comparison and owner blockers

- Official Nusuk comparison artifact `17901752196`: four directional comparisons based only on official Apple App Store / Google Play promotional/listing assets, for student/teacher light/dark at 390px.
- These are not raw screenshots captured inside the Nusuk app and do not establish pixel parity. `parityStatus=not_signed_off`.
- **#06 — BLOCKED-OWNER:** matching raw in-app Nusuk screenshot at 390px is still required.
- **#11 — BLOCKED-OWNER:** designated non-production writable test environment is still required to prove avatar file selection, upload, save, and reload. No production upload/write was attempted.
- **#16 — BLOCKED-OWNER:** admin Mushaf open is read-only; two-account teacher/student word synchronization requires the owner-designated Mushaf session ID and authorized accounts.
- **#17 — BLOCKED-OWNER:** no real owner-assigned student/teacher session is currently visible.
- **#18 — BLOCKED-OWNER:** designated postponement session and owner authorization are absent.
- **#14/#28 — PARTIAL:** natural backend error was not observed.
- **#25 — BLOCKED:** admin chat-send permission remains owner-controlled and unchanged.

## Canonical 29-item map

**20 PROVEN / 7 PARTIAL / 2 BLOCKED — unchanged.**

- PARTIAL: #06, #07, #11, #14, #17, #18, #28.
- BLOCKED: #16, #25.
- Nusuk `parityStatus=not_signed_off`.

The new release evidence strengthens responsive role, Bottom Sheet, pricing-read, and natural-state observations but does not satisfy missing acceptance criteria for any partial/blocked item. No map promotion is justified.

## Safety and scope

- Production writes=0 and deletes=0 across the read-only audits.
- No new class/session, attendance, assessment, homework, postponement, avatar upload, price edit, migration, RLS/schema change, secret change, or cleanup was performed.
- Public landing source and design were not touched. Mascot motion remains internal-only.
- Dynamic packages remain admin-managed, not hardcoded.
- PR #200 remains deferred and untouched.

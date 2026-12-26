# Post-#394 deployment and live-evidence readback — 2026-12-26

## الحكم

**PASS — Cloudflare deployment and post-deploy read-only live QA passed for the exact #394 merge SHA, with named external owner dependencies.** The QA outcome is `passed_with_external_dependencies`, not a claim that owner-gated flows passed.

- PR [#394](https://github.com/AbdullahOmaar/quran-academy/pull/394) merged at 2026-12-26T09:10:58Z.
- Merge commit and deployed `main`: `95b3dff531b8e79f160d9165207bcd30e05197cf`.
- Cloudflare Pages project: `wird-academy-demo`; production hostname: [https://wirdacademy.pages.dev](https://wirdacademy.pages.dev).
- Cloudflare production deployment: `ee8c7a02-e230-4673-977d-270507388f55`; source SHA matches `95b3dff531b8e79f160d9165207bcd30e05197cf`; build and deploy stages both SUCCESS.
- Post-merge build run [51926374605](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51926374605): SUCCESS, including `npm run build`, `npm run check`, and the recorded responsive/Bottom Sheet validations.
- Cloudflare deploy run [51926374760](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51926374760): SUCCESS.
- Post-merge live-filled-demo run [51926400385](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51926400385): SUCCESS.
- Post-deploy live-production QA run [51926802490](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51926802490): SUCCESS; summary status `passed_with_external_dependencies`.

## Live origin and exact bundle — PASS

The post-deploy readiness record was captured from `https://wirdacademy.pages.dev`:

- `expectedSha` and `deployedSha` both equal `95b3dff531b8e79f160d9165207bcd30e05197cf`.
- Bundle `/assets/index-CMAM8f74.js` returned HTTP 200.
- Home and login were captured at 390×844 and 1440×1000.
- The root document remained Arabic RTL; document/body widths matched each viewport.
- Live public plans were loaded from the admin-managed source at both widths.

This is a browser-run observation of the live origin, not a manual curl from this execution container.

## Authenticated roles and responsive coverage — PASS

- The authenticated Supabase role matrix captured 94 route/viewport records for student, teacher, and admin at 390px and 1440px.
- The matrix reported no runtime errors.
- Authenticated learning-route audit passed for all three roles at both widths, with zero production writes/deletes.
- At 390px the end-of-scroll test passed for all roles. Final content clearance above the fixed bottom navigation:
  - Student: 44.75px
  - Teacher: 49.25px
  - Admin: 15.63px
- Bottom navigation remained visible at y=780 through the bottom of the 844px viewport.
- The quick-access screenshots are isolated demo/local fixtures; they are not substituted for the authenticated Supabase role evidence.

## Bottom Sheets — PASS within captured form inventory

- Authenticated role Bottom Sheet matrix: 18 evidence records; student, teacher, and admin authenticated contexts; 390px and 1440px; zero runtime errors.
- The actual captured form surfaces include teacher assessment and admin add-user, create-group, create-session, notification, invoice, certificate, and plan-editor flows. Student authentication is part of the role context; this does not claim a student-specific form capture.
- The plan-editor proof did not invoke save.
- The existing layout contract remains: mobile sheets rise from below the bottom bar, the bar remains visible, and form content scrolls internally; crowded admin plan management remains a dedicated page.
- No new UI change or parity sign-off is inferred from this verification.

## Dynamic packages — PASS, read-only

- Public plan RPC returned HTTP 200 and three admin-managed plans at 390px and 1440px:
  - 8 classes / 40 USD
  - 12 classes / 55 USD
  - 16 classes / 70 USD
- Repeated public loads and the cache-fallback verification passed.
- No admin price save or commercial setting change was performed. The current values are observed data, not constants to hardcode.

## Natural states, Nusuk comparison, and owner dependencies

- Natural WIRD-14/WIRD-28 audit: six authenticated captures (three roles × two widths), 24 visual captures; natural loading and empty states observed; natural backend error `not_observed`.
- The natural-state audit recorded production writes=0 and deletes=0. #14 and #28 remain PARTIAL.
- WIRD-17 quick-access audit: `BLOCKED-OWNER`; the two visible rows were demo-only and `visibleRealSessionRows=0`. No production session or meeting URL was created.
- Mushaf two-account synchronization remained blocked by missing owner-managed `LIVE_DEMO_MUSHAF_SESSION_ID`; the read-only Mushaf open is not sync proof.
- Postponement lifecycle remained blocked by missing `LIVE_DEMO_POSTPONEMENT_SESSION_ID` and write authorization; no postponement write was attempted.
- Official Nusuk comparison artifact [17904495862](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51926802490/artifacts/17904495862) contains four directional student/teacher light/dark comparisons at 390px, sourced from official store/listing assets. These are not raw in-app Nusuk screenshots and do not prove pixel parity.
- `parityStatus=not_signed_off`.

### Owner blockers and unresolved criteria

- **#06 — OWNER BLOCKED:** matching raw in-app Nusuk screenshot at 390px is still required.
- **#11 — OWNER BLOCKED:** a designated non-production writable test environment is required to prove avatar selection, upload, save, and reload. No production upload was attempted.
- #07 still needs owner-approved source tokens.
- #14/#28 still lack a naturally observed backend error.
- #16 still needs the designated two-account Mushaf session proof.
- #17 still needs a real owner-assigned teacher session.
- #18 still needs the owner-designated postponement session and authorization.
- #25 remains an owner-controlled admin chat-send permission decision.

## Canonical 29-item map

**20 PROVEN / 7 PARTIAL / 2 BLOCKED — unchanged.**

- PARTIAL: #06, #07, #11, #14, #17, #18, #28.
- BLOCKED: #16, #25.
- Nusuk: `parityStatus=not_signed_off`.

The #394 evidence strengthens the live responsive role, Bottom Sheet, public plans, and natural-state records. It does not meet the missing acceptance criteria for any partial or blocked item; no map promotion is justified.

## Safety and what was not done

- The UI/UX-only post-deploy summary passed with external dependencies; lifecycle proofs marked skipped or owner-blocked are not counted as passes.
- No production class/session, attendance, assessment, homework, postponement, avatar upload, price edit, Mushaf-position sync, migration, RLS/schema, secret change, or cleanup was performed.
- Production writes=0 and deletes=0 in the read-only audits.
- Public landing source was not changed; dynamic prices remain admin-managed.
- PR #200 remains deferred and untouched.

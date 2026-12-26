# Post-#392 deployment and live-evidence readback — 2026-12-26

## Verdict

**PASS:** PR #392 merged, automatic Cloudflare deployment completed, and post-deploy live-production QA completed SUCCESS against the exact merge SHA. Authenticated three-role viewport coverage, public plans, and Bottom Sheet matrix passed.

**Not proven / owner-blocked:** real class creation/reuse and writes, teacher-assigned waiting session, and two-account Mushaf word synchronization were skipped or blocked by the owner UI/UX-only and no-production-write scope. These are not counted as PASS.

## Exact merge, CI, and deployment

- PR: [#392](https://github.com/AbdullahOmaar/quran-academy/pull/392), merged 2026-12-26 07:31:39Z.
- PR head: `5ae6b7593167f861c22e1c991f259e67f8e4a663`.
- Merge commit / deployed `main`: `23d37c9b9c59dc1046eff549d853bb488026f36b`.
- Same-head PR checks: validate SUCCESS, build SUCCESS ×2, GitGuardian SUCCESS, live-production-qa SUCCESS.
- Automatic post-merge TypeScript build run `51915918715`: SUCCESS.
- Cloudflare deploy workflow run `51915918702`: SUCCESS.
- Post-merge `live-filled-demo-390` run `51915936885`: SUCCESS (with owner-controlled flows explicitly blocked/skipped).
- Post-deploy `live-production-role-mushaf` run `51916313557`: SUCCESS.
- Live readiness artifact `17900516079`; filled-demo artifact `17900055642`; official Nusuk comparison `17900630664`; Nusuk diagnostics `17900555915`; natural WIRD-14/28 artifact `17899693762`; WIRD-28 post-deploy artifact `17899757293`; WIRD-22 capture artifact `17899503695`.
- Live origin: `https://wirdacademy.pages.dev`. Exact expected/deployed SHA matched. Bundle `/assets/index-CMAM8f74.js` returned HTTP 200. Home and login captured at 390 and 1440 with 390/1440 document/body widths matching their viewports, Arabic RTL, and no runtime errors.

## Live role and responsive evidence

- Authenticated Supabase role-screen matrix: student, teacher, admin; 390×844 and 1440×1000; status `passed`; runtimeErrors `[]`.
- Authenticated quick-access UI at 390 exists for all three roles, but this is not evidence of an assigned real class/session.
- Bottom-navigation end-scroll passed for all three authenticated roles at 390×844. Measured final content clearance: student 44.75px, teacher 49.25px, admin 15.63px. No mutating data requests were recorded; the authenticated read-only people RPC was observed.
- The dedicated `live-role-screen-matrix-production` helper summary separately labels its auth as `BLOCKED-OWNER`; do not conflate that helper with the authenticated `live-role-screen-matrix` pass.

## Bottom Sheets — PASS

- `role-bottom-sheet-matrix/summary.json`: status `passed`, 18 evidence records, authentication mode `authenticated_supabase`; student/teacher/admin accounts were authenticated.
- Teacher assessment and admin add-user/group/session/notification/invoice/certificate/plan-editor forms were captured at 390×844 and 1440×1000.
- Mobile sheets end at y=778 while the fixed bottom navigation begins at y=780 and remains visible/operable. Sheet content uses `overflow-y:auto`; long forms have scrollHeight greater than clientHeight.
- Desktop sheets are bounded to 680px width and use internal scrolling. No Bottom Sheet assertion failures or runtime errors.
- The 18 evidence records are the actual captured form/sheet surfaces; the student account is part of the authenticated role context, not a claim that a student form was captured.

## Dynamic packages and no-save behavior — PASS

- Public plan cards: three live admin-managed plans at both 390 and 1440:
  - 8 classes / 40 USD
  - 12 classes / 55 USD
  - 16 classes / 70 USD
- The admin plan editor hydrated from the current stored value. Interactive preview changed only a local draft, rejected invalid currency, restored the original 40 USD preview, closed without saving, and recorded `writeRequests=[]`. No prices were changed.
- Transient RPC/cache fallback kept the three public plans visible; this is a read-only rendering result, not evidence of a price mutation.

## Natural states and owner blockers

- Natural WIRD-14/WIRD-28 observation: `loading` and `empty` observed; `error` not observed. Classification: `natural_live_observation_no_response_interception`. Production writes=0, deletes=0, blocked mutations=[], runtime errors=[], raw backend leaks=[].
- #14 remains PARTIAL because a genuine natural backend error was not observed.
- #28 remains PARTIAL; controlled/client-side state capture does not substitute for a natural backend error.
- #17 remains PARTIAL / BLOCKED-OWNER: quick-access capture found no real assigned teacher session and no visible waiting state. Demo-only UI is not a real session. No session or meeting URL was created.
- #18 remains PARTIAL / BLOCKED-OWNER without the owner-designated postponement session.
- #06 remains an owner-gated PARTIAL: a raw, matching 390px screenshot from inside the Nusuk app for the same role/screen/state is still missing. App Store / Google Play promotional assets are directional references only.
- #11 remains an owner-gated PARTIAL: a designated non-production writable test environment is still required to prove avatar file selection, upload, save, and reload. Production upload/write testing is forbidden.
- #16 remains BLOCKED: no owner-approved `LIVE_DEMO_MUSHAF_SESSION_ID`; two-account word sync was not run.
- #25 remains BLOCKED pending owner authorization for admin chat-send capability; no API/RLS permission was expanded.

## Explicitly skipped / not run

- Steps 41–43: production class creation/reuse and downstream lifecycle setup — SKIPPED.
- Step 44: live lesson/assessment lifecycle proof — SKIPPED.
- Step 45: independent teacher/student same-word Mushaf synchronization — SKIPPED.
- WIRD-22 authenticated verification step was skipped in the owner UI/UX-only workflow; a separate read-only capture artifact does not override that skipped verification.
- No production sessions, attendance, evaluations, homework, postponements, avatar uploads, plan edits, data cleanup, or deletes were performed.
- No raw backend error was manufactured or injected for the natural-state audit.

## Nusuk parity

- Official reference capture used only official Apple App Store and Google Play assets.
- These are store/listing visuals, not raw in-app Nusuk 390px screenshots. The authenticated theme matrix covered 96 role/theme/viewport routes but comparisonCount=0; the separate official comparison is directional.
- `parityStatus: not_signed_off`. No Boss/owner visual sign-off is claimed.

## Canonical 29-item map

**20 PROVEN / 7 PARTIAL / 2 BLOCKED — unchanged.** This deployment adds stronger responsive and Bottom Sheet evidence, but does not meet the missing acceptance criteria for any partial or blocked item. No item is promoted.

## Safety boundary

- No production writes or deletes; no manual deploy; no secrets, schema/RLS, migration, pricing, account, session, or cleanup changes.
- PR #200 remains deferred and untouched.

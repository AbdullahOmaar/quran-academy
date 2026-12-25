# WIRD-10 / WIRD-14 / WIRD-17 / WIRD-18 / WIRD-28 — post-deploy read-only closeout (2026-12-25)

## Exact production source and CI
- Deployed SHA: `4b085e7e854a583e7476b33259ab602f99b1c827`.
- Cloudflare Pages deploy run: `51802129113` SUCCESS.
- TypeScript build: `51802129091` SUCCESS, all 46 steps complete.
- Live filled demo: `51802156402` SUCCESS.
- Live post-deploy role QA: `51802546737` SUCCESS.
- Production origin: `https://wirdacademy.pages.dev`; exact bundle `/assets/index-OdVIUiqZ.js`; HTTP 200 and byte-for-byte bundle SHA-256 parity with the build.

## WIRD-10 — PROVEN
Artifact `17855700800`, folder `live-role-screen-matrix`:
- Authenticated Supabase roles: student, teacher, admin.
- 390×844 and 1440×1000; Arabic/English; light/dark.
- Six per-role/viewport summaries, each with four settings states: 24 PNGs + 24 individual JSON records.
- Every state opens the drawer from the avatar with drawer closed on entry, verifies bounds, changes theme locally, restores the exact baseline localStorage value, then closes with Escape and the explicit close button without changing route.
- Admin is included in both viewports; the actual admin control set was inspected rather than assuming it matches student/teacher.
- Reminder control is visible but never activated: no permission request, reminder scheduling or enqueue.
- PNG dimensions were independently checked; `runtimeErrors=[]`.
- This closes the former missing role/locale/theme/viewport and reversible settings interaction proof. No production account or database preference was written.

## WIRD-14 — remains PARTIAL
Same artifact `17855700800`, folder `wird-14-live-learning-route-audit`:
- Six authenticated learning-route captures: student/teacher/admin × 390/1440.
- Two reversible disclosure interactions per route, true document end, final content above fixed mobile navigation, no horizontal overflow, no raw technical alerts.
- `productionWrites=0`, `productionDeletes=0`, runtime errors zero.
- The captured routes show naturally loaded content and some existing empty messages; they do not establish all natural backend loading/empty/error states for every role. Do not promote #14.

## WIRD-17 — PARTIAL / BLOCKED-OWNER
- Live authenticated calendars show zero legitimate assigned student/teacher session rows. Unapproved demo session IDs remain absent from the visible calendars.
- No real waiting-state record can be opened without an owner-assigned class. No class, session, meeting link or demo record was created.

## WIRD-18 / P-3A-12 — PARTIAL / BLOCKED-OWNER
- Build artifact `17855458473`, folder `p3a12-390`, contains four 390×844 local preview fixture screenshots: student postponement form states and admin postponement queue.
- Its `summary.json` explicitly says `status=passed_fixture`, origin `http://127.0.0.1:4173`, and notes that database persistence and authenticated two-account proof are separate.
- Live postponement check in run `51802156402` failed closed with `BLOCKED-OWNER`: missing `LIVE_DEMO_ALLOW_PRODUCTION_WRITES` and `LIVE_DEMO_POSTPONEMENT_SESSION_ID`. No production write/decision was attempted.
- Search of connected Notion and Linear did not identify a canonical Ous P-3A-12 record. No unrelated project/task was edited as a substitute; the repository evidence is preserved here.

## WIRD-28 — remains PARTIAL
- Previous artifact `17853178722` contains 36 production-bundle screenshots, but empty/error were induced by client-side read-only fault injection.
- Post-deploy capture was skipped in run `51802546737`; no natural backend loading/empty/error matrix was produced in this run.
- Keep the classification PARTIAL until natural backend states are actually observed or owner acceptance changes the criterion.

## Final 29-item disposition
**19 proven / 7 partial / 3 blocked.**
- #10 PROVEN.
- #14, #17, #18, #28 PARTIAL (with owner blockers noted above).
- #02, #16, #25 BLOCKED.
- #06/#07 remain PARTIAL pending a raw equivalent internal Nusuk reference and owner token sign-off; #11 remains PARTIAL pending an approved safe media target.
- Nusuk remains `not_signed_off`; #200 untouched.

No production writes/deletes, migrations/schema/RLS/secrets changes, new sessions, financial edits or cleanup.

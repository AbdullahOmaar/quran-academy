# WIRD-14 / WIRD-17 live evidence archive and Nusuk 390 review — 2026-12-24

## Result
- WIRD-14: **PARTIAL**. Three authenticated live production captures at 390×844 are archived permanently for student, teacher and admin. They prove loaded routes and current empty-content messages, not loading/error states.
- WIRD-17: **PARTIAL / BLOCKED-OWNER**. The authenticated teacher calendar was tested read-only. The source had 50 teacher-scoped session rows (5 demo rows), but zero calendar rows were visible and no legitimate session was assigned. The waiting-state detail route cannot be reached without a real assigned session.
- Nusuk: **not_signed_off**. Four live 390px internal surfaces (home, learning, profile, chat) are paired with the available official store promo imagery in nusuk-side-by-side-390.md. The store imagery and the compressed Michele Sabty case-study export described in docs/NUSUK-RESOURCES.md are not raw internal Nusuk screen captures. Every like-for-like comparison is **BLOCKED**, not a parity claim.
- 29-item map remains **18 proven / 8 partial / 3 blocked**. #28 remains PARTIAL pending owner acceptance. #200 untouched.

## WIRD-14 — permanent archive
- learning-student-390.png — /student/learning
- learning-teacher-390.png — /teacher/learning
- learning-admin-390.png — /admin/learning
- Matching JSON per capture records authentication, route, viewport, sections, empty messages, bottom-nav geometry, read-only requests, zero mutation requests and zero runtime errors.
- PNGs are exact 390×844 production screenshots; dimensions and SHA-256 values are in summary.json and SHA256SUMS.
- provenance.md binds the evidence to the exact source workflow run, artifact ID/name, deployed commit and bundle.

### State coverage boundary
- Loaded route: observed live.
- Empty content: observed within each loaded live route.
- Loading: not captured; loadingVisible=false in all three captures.
- Error: not captured; no production fault injection was performed.
This is useful live route evidence but not the complete loading/empty/error matrix required to promote #14.

## WIRD-17 — exact blocker
- Live authenticated route tested: /teacher?tab=calendar, viewport width 390px.
- Source session rows: 50 total; 50 teacher-scoped; 5 unapproved demo rows.
- Rendered calendar: 0 rows; visible real sessions: 0; visible demo sessions: 0; visible session IDs: none.
- Archived screenshot: teacher-calendar-no-visible-session-390.png (390px full-page capture).
- Archived machine-readable result: wird-17-live-blocker.json.
- Missing prerequisite: a legitimate owner-assigned session visible to the authenticated demo teacher. No session or meeting URL was created or altered.
- Do not infer that the waiting state itself was tested.

## Nusuk side-by-side review — 390px
The project references docs/ui-ux-reference-nusuk.md and docs/NUSUK-RESOURCES.md were followed. The latter identifies the Michele Sabty image as a compressed secondary case-study export; the raw image is not tracked in the current repository tree. Official App Store / Google Play images are promotional/store captures, not equivalent authenticated in-app screens.

Open nusuk-side-by-side-390.md for the four paired 390px live captures and official promo references:
- Internal home/dashboard — **BLOCKED**, no raw internal Nusuk home equivalent.
- Learning — **BLOCKED**, no raw internal Nusuk learning equivalent.
- Profile — **BLOCKED**, no raw internal Nusuk profile equivalent.
- Chat — **BLOCKED**, no raw internal Nusuk chat equivalent.

Nusuk remains not_signed_off until like-for-like raw internal references and owner review are available.

## 29-item map
The complete original 29-row map is preserved. The 2026-12-24 addendum records the new evidence without changing the tally: 18 proven / 8 partial / 3 blocked. #14 and #17 remain PARTIAL; #28 remains PARTIAL pending owner acceptance.

## Safety and non-scope
- Production writes/deletes: 0 / 0.
- No new features, migrations, RLS, secrets, pricing or package changes.
- No Bottom Sheet, navigation or landing-page changes.
- No action on deferred PR #200.

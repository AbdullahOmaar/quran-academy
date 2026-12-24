# WIRD-14 / WIRD-17 live evidence archive and Nusuk 390 review — 2026-12-24

## Result
- WIRD-14: **PARTIAL**. Three authenticated live 390×844 captures are now archived permanently. The captures show real loaded learning routes and their currently visible empty-content messages; they do not show loading or error states.
- WIRD-17: **PARTIAL / BLOCKED-OWNER**. The authenticated teacher calendar was tested read-only. The source had 50 teacher-scoped session rows (5 demo rows), but zero calendar rows were visible and no legitimate session was assigned. The actual waiting-state detail route cannot be reached without a real assigned session.
- Nusuk: **not_signed_off**. Four 390px directional boards are archived for internal home, learning, profile and chat. Each uses available official store promotional composites only as contextual reference; no raw internal Nusuk screen was available. Each comparison is therefore **BLOCKED — missing like-for-like raw internal reference**, not parity.
- 29-item map remains **18 proven / 8 partial / 3 blocked**. #28 remains PARTIAL pending owner acceptance. #200 untouched.

## WIRD-14 — what is now archived
- `learning-student-390.webp` — `/student/learning`
- `learning-teacher-390.webp` — `/teacher/learning`
- `learning-admin-390.webp` — `/admin/learning`
- Matching JSON per capture records auth mode, route, viewport, section count, empty messages, bottom-nav geometry, read-only requests, zero mutation requests, and zero runtime errors.
- All screenshots are 390×844 and hashes are verified by `SHA256SUMS`.
- The source workflow and exact deployed commit/bundle are recorded in `provenance.md`.

### State coverage boundary
- Loaded route: observed live.
- Empty content: observed within the live route, e.g. no approved exercise, no registered plan, no recorded errors, and manual teacher review messaging.
- Loading: not captured; `loadingVisible=false` in all three captures.
- Error: not captured; no live production fault injection was performed.
This is useful live route evidence but not the complete loading/empty/error matrix required to promote #14.

## WIRD-17 — exact blocker
- Live authenticated route tested: `/teacher?tab=calendar`, viewport 390×844.
- Source session rows: 50 total; 50 teacher-scoped; 5 unapproved demo rows.
- Rendered calendar: 0 rows; visible real sessions: 0; visible demo sessions: 0; visible session IDs: none.
- Archived screenshot: `teacher-calendar-no-visible-session-390.webp`.
- Archived machine-readable result: `wird-17-live-blocker.json`.
- Missing prerequisite: a legitimate owner-assigned session visible to the authenticated demo teacher, with no need for this task to create or alter a session.
- No session, meeting URL, or production data was created/changed. Do not infer that the waiting state itself was tested.

## Nusuk side-by-side review — 390px
The project reference file `docs/ui-ux-reference-nusuk.md` and `docs/NUSUK-RESOURCES.md` were followed. The latter identifies the available Michele Sabty asset as a compressed case-study export and the App Store / Google Play images as promotional/store captures. Neither is a raw internal 390px capture of the matching authenticated Nusuk screen.

| Wird internal screen | Available contextual Nusuk material | Classification | Reason |
|---|---|---|---|
| Internal home/dashboard | Official store promo composite | **BLOCKED** | Not a raw internal home/dashboard capture; hierarchy cannot be scored like-for-like. |
| Learning | Official store promo composite showing journey/audio/learning marketing | **BLOCKED** | Marketing composition, not authenticated learning route UI. |
| Profile | Official store promo composite | **BLOCKED** | No equivalent raw internal profile screen. |
| Chat | Official store promo composite | **BLOCKED** | No equivalent raw internal chat screen. |

The archived comparison board is `nusuk-directional-390-comparison.webp`. It explicitly labels both source types. These boards are documentation of the evidence gap, not a claim of visual match. Nusuk remains `not_signed_off` until raw internal references and owner review are available.

## 29-item map
No status changed. Current tally remains 18 proven / 8 partial / 3 blocked. #14 and #17 remain PARTIAL; #28 remains PARTIAL pending owner acceptance. See updated controlling map.

## Safety and non-scope
- Production writes/deletes: 0 / 0.
- No new features, migrations, RLS, secrets, pricing or package changes.
- No Bottom Sheet, navigation or landing-page changes.
- No action on deferred PR #200.

# Internal UI/UX review closeout — PRs #312–#332

Date: 2026-12-22  
Reviewed production SHA: `705320eae72cfea9bd7f88f026fbcd6399fc1761`  
Production: https://wirdacademy.pages.dev  
Scope: authenticated internal app only. Public landing page was not changed.

## Executive result

- #332 is closed from merge/deploy perspective: production exposes `wird-build-commit=705320eae72cfea9bd7f88f026fbcd6399fc1761`; JS `/assets/index-B9GKujbq.js` returned HTTP 200; CSS `/assets/index-BaH0QPy5.css` is served.
- The owner reports all four #332 checks green. Downloaded artifacts show build, live-filled-demo and live role screen QA passed.
- A real pointer-click Mushaf-open proof passed for student, teacher and admin in live-filled-demo. Each role rendered a Quran.ws/Hafs canvas at 320×360 with 3,934 ink pixels and 8 word hitpoints; no writes or word broadcasts were performed.
- Bottom Sheets and chat composer have measurable 390px geometry above the persistent bottom bar.
- One concrete defect was found in the 1440px live screenshots: `.app-main` occupied 1,185px of the 1,440px viewport, leaving a 255px blank rail even though the profile drawer is an overlay. A targeted CSS correction and regression assertions are included in this review PR.
- This is not a Nusuk parity sign-off. The reference comparison documents remaining visual differences; owner review is still required.

## Evidence reviewed

- Live production role/Mushaf QA: [run 50970728158](https://github.com/AbdullahOmaar/quran-academy/actions/runs/50970728158), [artifact 17510876687](https://github.com/AbdullahOmaar/quran-academy/actions/runs/50970728158/artifacts/17510876687).
- Nusuk reference comparison: [artifact 17511115862](https://github.com/AbdullahOmaar/quran-academy/actions/runs/50970728158/artifacts/17511115862).
- Build screenshots: [run 50970099247](https://github.com/AbdullahOmaar/quran-academy/actions/runs/50970099247), [artifact 17511246731](https://github.com/AbdullahOmaar/quran-academy/actions/runs/50970099247/artifacts/17511246731).

Key extracted files:
- `live-production-readiness/home-390.png`, `home-1440.png`, `login-390.png`, `login-1440.png`.
- `live-role-screen-matrix/student-mobile-390-00-viewport.png`, `teacher-mobile-390-00-viewport.png`, `student-desktop-1440-00.png`, `teacher-desktop-1440-00.png`, and admin equivalents.
- `live-filled-demo-390/student-mushaf-open-live-390.png`, `teacher-mushaf-open-live-390.png`, `admin-mushaf-open-live-390.png`.
- `role-bottom-sheet-matrix/teacher-assessment-sheet-mobile-390.png`, `admin-plan-editor-sheet-mobile-390.png`, and desktop counterparts.
- `nusuk-reference-comparison/nusuk-reference-light-390.png`, `nusuk-reference-dark-390.png`, and official App Store/Google Play captures.

## Nusuk 390px comparison — differences, not parity claims

| Area | Wird live evidence | Nusuk reference | Assessment |
|---|---|---|---|
| Top app bar | Dark compact strip with profile photo, notification bell/dot, translate only | Dark header with status area, welcome/name and notification affordance | Correct control inventory for Wird, but not a visual copy of Nusuk's greeting header |
| Main surface | Warm pale-cream background, large rounded information cards, decorative Quran/arch image | White/off-white surface with dark photographic hero and compact service tiles | Different hierarchy and density; Wird is more card/dashboard-oriented |
| Hero | Next-class/recitation summary card with subdued academy-owned arch image | Image-led greeting hero transitioning into service groups | Related intent, not equivalent composition |
| Navigation | Four fixed role-specific destinations | Four general-purpose destinations in reference | Shared bottom-nav pattern; destination semantics intentionally differ |
| Typography | Arabic dashboard headings and data labels, larger bold headings | More compact service labels and icon-led grouping | Wird remains an academy dashboard, not a close visual reproduction |
| Palette | Cream/gold with charcoal app bar; dark theme available | White surface, charcoal hero, restrained gold accents | Some shared warm/gold cues; different surface treatment |

The Nusuk source is a captured screen, not a reusable design system or source file. No Nusuk asset is copied into the product.

## Code and interaction review

### App bar and avatar-only drawer
- Shared shell has exactly three app-bar controls: profile photo, notification bell/dot, translate.
- No date/time chrome or EN pill.
- Profile photo is the only drawer trigger; drawer is closed by default; drawer identity row links to profile.
- Existing persistent-shell Playwright checks click the avatar and close via close button, scrim and Escape, then verify sticky app bar and fixed bottom navigation.

### Bottom Sheets
- Live 390px role matrix: teacher assessment form ends at y=778; persistent nav begins at y=780.
- Admin form sheets end at y=778 with internal `overflow-y:auto`; long forms have `scrollHeight > clientHeight` and `overscroll-behavior:contain`.
- Bottom navigation remains visible and receives pointer hits; sheets do not hide it.
- Desktop forms are bounded to 680px and scroll internally.
- Existing visual and contract tests cover profile, shared forms, lesson quick action and admin plan editor. No pricing or plan CRUD changed.

### Chat composer
- Student and teacher 390px: fixed composer spans x=0..390, y=715..780; bottom navigation starts at y=780; message history scrolls vertically.
- Desktop composer is fixed at viewport bottom.
- Contract tests assert this geometry and keep route content from scrolling underneath the composer.

### Mushaf open
- Live-filled-demo used an actual pointer click on the reader summary for all three roles.
- Canvas rendered at 320×360, with 3,934 non-transparent ink pixels and 8 word hitpoints.
- Read-only proof made no writes and sent no word-position broadcasts.
- Separate two-account same-word persistence/synchronization proof remains owner-session-gated; it is not conflated with the successful reader-open proof.

## Defect found and correction

Authenticated live role matrix at 1440px reported `main.left=0`, `main.right=1185`, `main.width=1185` for student, teacher and admin. This leaves 255px unused on the right, inconsistent with the overlay-only profile drawer. At 390px the main surface correctly spans 390px.

Correction in this PR:
- Remove the obsolete `margin-inline-start:255px` desktop rail and the `225px` 1050px fallback from `01-calendar-and-operations.css`; the profile drawer is fixed/overlay and no longer needs a reserved content column.
- Update `smoke-check.mjs` so it rejects reintroduction of either legacy offset rather than requiring them.
- Extend `nusuk-internal-shell-contract.test.mjs` to lock the full-width desktop shell contract.
- Extend `live-role-screen-matrix.mjs` to fail if the desktop app main does not span the 1440px viewport. This turns the previously recorded 1,185px geometry into a real regression gate.

No landing-page, authentication, database, schema, package/pricing, quick-access or Bottom Sheet behavior changed.

## PR #312–#332 ledger

- **#312** — stabilized live Mushaf bootstrap and daily exercise proof.
- **#313** — measured Nusuk baseline and corrected the shared internal shell.
- **#314** — duplicate Bottom Sheet follow-up; closed without merge.
- **#315** — retained teacher/admin forms as Nusuk-style Bottom Sheets.
- **#316** — enabled the read-only Mushaf on admin lesson details and recovered live SPA QA.
- **#317** — live SPA logout/navigation test follow-up; closed without merge.
- **#318** — repaired live SPA drawer readiness after #316.
- **#319** — aligned production demo build flags.
- **#320** — restored isolated three-role quick access on production login.
- **#321** — made post-deploy bundle parity use production-equivalent flags.
- **#322** — broad internal UI/UX review and reorganization against Nusuk.
- **#323** — evidence-led UI/UX corrections from the review.
- **#324** — removed UUID leakage from admin operations summaries.
- **#325** — hid unapproved demo assessments from role views.
- **#326** — hid unapproved demo Wird entries from role views.
- **#327** — restored full desktop width for teacher assessment history.
- **#328** — compacted internal record screens.
- **#329** — hid unapproved admin demo rows and completed post-deploy proof.
- **#330** — sanitized session titles and moved reviewed editors into sheets.
- **#331** — hardened internal Nusuk shell invariants with tests.
- **#332** — clarified internal hero imagery and bottom-navigation motion, registered live QA and added real-click read-only Mushaf-open evidence.

## Deferred owner input

One deferred live-session item remains: authenticated two-account same-word Mushaf persistence/synchronization plus the separately configured postponement-session E2E. These require owner-managed disposable session IDs/credentials. The current read-only Mushaf open proof is green. No Nusuk visual parity claim is made before owner screenshot review and explicit approval.

# Post-#468 production evidence and WIRD-17 disposition

Date: 2026-12-29 (EET)
PR: #469 — `qa/post468-live-wird17-safe-evidence-2026-12-29`
Production target SHA: `821e4f2faf04bf82472a9f27444e7a35eeb6ab9c`

## Production — directly observed by the exact-head CI browser run

- Workflow run: [52428368639](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52428368639)
- Job: `live-production-qa`, completed `SUCCESS`.
- Exact production artifact: [post468-live-home-login-dc0e7a5bc686108f2133cb631e401a9c3ef59f71](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52428368639/artifacts/18105632202)
- Artifact file: `summary.json`, with `home-390.png`, `home-1440.png`, `login-390.png`, and `login-1440.png`.
- `status=passed`; origin `https://wirdacademy.pages.dev`.
- `expectedSha=deployedSha=821e4f2faf04bf82472a9f27444e7a35eeb6ab9c`.
- Bundle `/assets/index-DvD1jqkV.js`, HTTP 200.
- Home and `/login` were captured at 390 and 1440 CSS pixels. For all four captures, viewport/document/body widths matched (390 or 1440); document language is Arabic and direction RTL.
- Home hero is exactly `رحلتك مع القرآن تبدأ بوِرد` at both widths.
- The public Home page showed three live admin-managed plans at both widths:
  - `باقة الأساس — 8 حصص شهريًا`: 40 USD.
  - `باقة التقدم — 12 حصة شهريًا`: 55 USD (featured).
  - `باقة الإتقان — 16 حصة شهريًا`: 70 USD.
- Login quick access: exactly three role buttons visible at both widths; mode `visibility-only-no-auth-no-clicks`. None was activated.
- All four route/viewport captures report `rawBackendError=false`; public Home mascot count is zero at both widths.
- `strictConsoleErrors=true`, `consoleErrors=[]`, `runtimeErrors=[]`.
- `authentication=none`; `productionWrites=0`; `productionDeletes=0`; `supabaseMutations=[]`.
- The only listed POST requests are two read-only RPC calls to `/rest/v1/rpc/public_academy_plans`; they are not Supabase mutations.

## WIRD-17 — source/test assessment only; remains PARTIAL

- `apps/web/src/App.tsx` (blob `e27088887f6f0bb08f2ce7baba8fb0d1115edd9d`) lazily loads the shared waiting component and derives upcoming sessions from the existing role-scoped session list. `CalendarView` distinguishes an empty selected date from no upcoming assigned sessions and returns a waiting state when academy timezone is unavailable rather than substituting the device timezone.
- `apps/web/src/ScheduleWaitingState.tsx` (blob `af0b5fe72085ab02c377c185833d6078255dc5ea`) supplies distinct teacher/student states; the optional next-session control displays only the saved safe title/date/time and selects the existing session date. The component contains no form, anchor, or meeting URL.
- `apps/web/src/lib/session-utils.ts` (blob `1738cd9f295713ed884eb9caef0345a6b4560e60`) filters to planned/active sessions within a real booked time window, sorts by actual session start, requires academy timezone for academy-day resolution, and validates safe session display values.
- `apps/web/scripts/wird-17-calendar-next-session-recovery.test.mjs` (blob `712ad883f9e855eb42889ab5e21c66e11f9e95cf`) covers empty-selected-date recovery from the existing upcoming list, student/teacher scope, no fabricated sessions/meeting URLs, no writes, fail-closed timezone handling, and safe display.
- `apps/web/scripts/wird-17-teacher-waiting-dark-contract.test.mjs` (blob `8597eea6cdfd436cc28c055720a33ffbce800b91`) covers role-aware waiting states, the difference between no upcoming assignment and an empty selected date, no fabricated meeting links, exact-release read-only audit contract, and 390/1440 dark-state presentation.
- `apps/web/scripts/wird-17-18-schedule-readiness-live.mjs` (blob `2b923a76b941945a9eb3c79d17b3b903995a4ba8`) requires existing owner-managed student/teacher credentials plus an exact deployed SHA and bundle, then authenticates and inspects student/teacher routes at 390/1440. It blocks non-allowlisted Supabase mutations and records zero writes/deletes. Its owner blockers explicitly require a real owner-assigned upcoming teacher session for WIRD-17 and a designated postponement session plus owner write approval for WIRD-18.
- The historical suspected implementation gap is not reproduced by the current main source/tests; the recovery logic is already present. This is a code/test observation, not proof of natural authenticated production behavior.
- In run `52428368639`, `Audit WIRD-17/18 schedule readiness (read-only)` and its evidence upload were `SKIPPED`; the candidate-preview audit and upload were also `SKIPPED`. These are explicitly not PASS. The run's public Home/Login steps and artifact are independent successful evidence; they do not imply WIRD-17 authentication or natural session proof.
- Promotion still requires owner-managed student/teacher credentials and a real owner-assigned upcoming teacher session. Neither was supplied/authorized for this batch. No `LIVE_DEMO`, authentication, session creation/reuse, injected error, or synthetic fixture was used.
- Disposition: WIRD-17 remains `PARTIAL`; WIRD-18 was not assessed/promoted.

## Fixed boundaries

- Evidence map remains `20 PROVEN / 7 PARTIAL / 2 BLOCKED`; no item was promoted.
- Nusuk remains `not_signed_off`.
- #200 remains outside scope and untouched.
- No UI/CSS/landing/Bottom Sheet/mascot, schema/RLS/migration/secrets, prices/records/sessions, production writes/deletes, or Supabase mutations were made.

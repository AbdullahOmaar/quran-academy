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

- Main already contains the calendar next-session recovery implementation and focused tests. The implementation reads the existing role-scoped upcoming-session data and saved session metadata; tests cover student/teacher scoping, fail-closed timezone handling, safe title/date/time display, and the absence of fabricated sessions or meeting links and writes.
- The historical suspected implementation gap is not reproduced by the current main source/tests; the recovery logic is already present. This is a code/test observation, not proof of natural authenticated production behavior.
- The exact-head live QA run explicitly skipped `Audit WIRD-17/18 schedule readiness (read-only)`, and its upload step was also skipped. The candidate-preview WIRD-17/18 audit and upload were skipped too. No WIRD-17 live authenticated result is claimed.
- Promotion still requires owner-managed student/teacher credentials and a real owner-assigned upcoming teacher session. Neither was supplied/authorized for this batch. No `LIVE_DEMO`, authentication, session creation/reuse, injected error, or synthetic fixture was used.
- Disposition: WIRD-17 remains `PARTIAL`; WIRD-18 was not assessed/promoted.

## Fixed boundaries

- Evidence map remains `20 PROVEN / 7 PARTIAL / 2 BLOCKED`; no item was promoted.
- Nusuk remains `not_signed_off`.
- #200 remains outside scope and untouched.
- No UI/CSS/landing/Bottom Sheet/mascot, schema/RLS/migration/secrets, prices/records/sessions, production writes/deletes, or Supabase mutations were made.

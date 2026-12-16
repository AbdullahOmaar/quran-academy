# Live demo — authenticated role proof and presentation runbook (2026-12-15)

## Safety boundary

- Canonical source: `AbdullahOmaar/quran-academy`; baseline `main` = `92048cd93cc1e656a90c62ce4b94ed6b4727a0d9`.
- Live Pages origin: `https://wirdacademy.pages.dev`; previously verified public asset: `index-BOrc8BRS.js`.
- Freeze PR #145 as Draft. Do not merge, rebase, push app changes, or deploy before today's presentation.
- No user creation, password reset, password change, membership/role change, database seed, or localStorage impersonation is permitted as a substitute for live auth proof.
- Existing demo users were found in the canonical Supabase project `xcgyepborwglivrmyyto` and all have active memberships in academy `وِرد أكاديمي`:
  - `admin@ward.demo` — `admin`
  - `ahmed@ward.demo` — `teacher`
  - `youssef@ward.demo` — `student`
- All three have a recent `last_sign_in_at` in Auth. This confirms existing users and prior sign-in activity, **not** that a known password remains valid.
- App source contains a local demo shortcut using the displayed demo password `ward123`. That path calls the app's local demo handler when demo mode is enabled; it is not proof of a Supabase Auth session. Do not use it to label a screenshot "live authenticated".
- The owner-managed GitHub Actions secrets expected by the existing live capture workflow are:
  `LIVE_DEMO_STUDENT_EMAIL`, `LIVE_DEMO_STUDENT_PASSWORD`,
  `LIVE_DEMO_TEACHER_EMAIL`, `LIVE_DEMO_TEACHER_PASSWORD`,
  `LIVE_DEMO_ADMIN_EMAIL`, `LIVE_DEMO_ADMIN_PASSWORD`.
  Configure these only in GitHub repository Settings → Secrets and variables → Actions, never in chat or source control.

## Exact blocker and current result

- Database inspection was read-only. It confirmed the three existing Auth users, their correct active academy memberships, and recent prior sign-ins.
- A live interactive browser session could not be started: TinyFish wallet returned `available_balance=-0.072 USD` and explicitly refused to start another run until funds are added.
- No login form was submitted in this run. No authentication response was observed. No live authenticated role screenshots exist yet.
- The earlier public 390px home capture remains valid public-page evidence only; the local CI role screenshots remain fixture evidence only. Neither is a substitute for live authenticated role proof.
- To resume: add wallet funds through the TinyFish dashboard link presented in the chat, then run the existing live capture workflow with the six owner-managed secrets. Capture at viewport 390×844 and require an actual successful `/auth/v1/token` response, matching Auth user email/id, expected role route, populated live data, and zero runtime errors before marking any role PASS.

## Live 390px role acceptance checklist

For each of admin, teacher, and student:

1. Open `https://wirdacademy.pages.dev/login` at 390×844.
2. Use the owner-approved existing account credentials from the secure GitHub Actions secrets. Do not use the local demo shortcut.
3. Confirm successful Supabase Auth token response and that returned user email/id matches the expected existing account.
4. Confirm the app lands on the role's authorized route:
   - student: `/student`
   - teacher: `/teacher`
   - admin: `/admin`
5. Capture dashboard at 390px; assert `document.documentElement.scrollWidth <= 390`, body width <= 390, populated dashboard content, correct role identity, no page errors, and no raw `undefined` / `null` / untranslated keys.
6. Open the role's learning/assignments screen:
   - student: `/student/learning`
   - teacher: `/teacher/learning`
   - admin: `/admin/learning`
   Confirm authenticated REST response for `homework_assignments`, non-empty rows scoped to the role, and at least one returned title visibly rendered. For the student, verify assignment/submission state; for teacher, verify submitted work review controls when a submission exists.
7. Open profile/social and verify content loads; check navigation drawer opens/closes and logout returns to public login.
8. Repeat relevant screens in Arabic RTL and English LTR. Confirm `lang`, `dir`, body direction, no horizontal overflow, no console/page errors, no raw error strings, and no untranslated keys.
9. Save screenshots and JSON evidence per role and language. A screenshot without matching auth/API assertions is not an authenticated proof.

## Presentation walkthrough (live, low-risk)

### Before the call
- Open the public home page in a clean browser tab and verify the academy branding and public navigation.
- Keep one tab for the live demo and one tab on the public home page as a recovery path.
- Set viewport to 390×844 for mobile demonstration (or present at desktop first, then switch to 390px).
- Confirm network connectivity and that the app is using the expected deployed bundle. Do not refresh or change environment settings during the presentation unless necessary.
- If a role session is already authenticated, use it only for that same role; do not switch role by editing storage or changing user identity.

### Admin story
1. Sign in as the existing admin using owner-provided credentials.
2. Show academy overview and populated dashboard cards.
3. Open people / groups and explain how students, teachers, and learning groups are organized.
4. Open calendar/sessions and show a scheduled session.
5. Open learning/records and show the recitation/evaluation workflow and reports.
6. Return to overview before switching account; use the normal logout action.

### Teacher story
1. Sign in as the existing teacher.
2. Show teacher overview, assigned students, and upcoming sessions.
3. Open calendar and choose the relevant session.
4. Explain attendance capture, recitation/assessment recording, and session completion; do not submit or alter real records unless the owner explicitly approves a disposable demo action.
5. Open learning/assignments and show assigned work and review controls when real data is present.
6. Show the profile/social area and return through normal navigation.

### Student story
1. Sign in as the existing student.
2. Show student overview and learning progress.
3. Open calendar and upcoming/completed sessions.
4. Open learning/assignments and show assignment details and current submission state.
5. Show teacher feedback/evaluation where present and the conversation/profile area.
6. Logout normally and return to the public home page.

## Arabic / English screen audit

The role-route matrix to exercise at 390px:

- Student: overview, calendar, learning, profile/social.
- Teacher: overview, calendar, learning, assigned students, profile/social.
- Admin: overview, people, groups, calendar/sessions, learning, reports/records.

For every route, repeat Arabic RTL and English LTR and inspect:
- route title, breadcrumbs/navigation labels, buttons, form labels/placeholders, empty/error/loading states, dates/numbers, dialog/bottom-sheet labels, drawer controls, toast/inline validation;
- layout direction, alignment, icon placement, focus order, fixed/sticky actions, safe bottom spacing, text wrapping, horizontal overflow;
- runtime/network failures and raw provider messages. Errors must be presented as localized user-safe copy; never leave stack traces, raw SQL/PostgREST messages, `undefined`, `null`, or untranslated i18n keys visible.

Existing source evidence includes the role route matrix in `apps/web/scripts/live-g3-desktop-english.mjs` and the live 390 workflow in `apps/web/scripts/live-filled-demo-390.mjs`. These are acceptance scripts, not evidence that the live role run has passed.

## Contingency plan if the live demo fails

1. **Auth fails for one role:** stop retrying after one clear credential/auth error; do not reset passwords. Continue with another already-authenticated role only if it is genuinely authenticated and authorized. Otherwise switch to the public landing page and explain that role access is blocked by account configuration.
2. **Supabase/API returns an error:** do not create/seed data during the presentation. Return to the public page, use the prepared walkthrough narrative, and show only previously captured CI fixture screenshots explicitly labeled "local CI fixture — not live".
3. **A route renders empty or malformed data:** return to the last verified dashboard; do not fabricate records, impersonate another role, or claim the route passed.
4. **Mobile layout breaks:** switch to a stable desktop viewport for the live narrative; retain the 390px issue for post-demo correction. Do not merge PR #145 or deploy a hotfix during the presentation.
5. **Network/browser failure:** reload the public homepage once in the spare tab. If still unavailable, stop live navigation and use the approved static walkthrough/screenshots with the limitation stated.
6. **Any unexpected write prompt:** cancel/back out. The presentation is read-only unless a specific disposable test action was approved in advance.

## Evidence status at commit time

- Existing Auth users and active role memberships: **VERIFIED (read-only Supabase query)**.
- Existing users' prior sign-in activity: **VERIFIED (last_sign_in_at present)**.
- Current validity of `ward123` against Supabase Auth: **NOT TESTED**.
- Live authenticated login and role landing for all three roles: **BLOCKED — browser wallet negative; owner secrets not configured in workflow context**.
- Live authenticated 390px screenshots for all three roles: **NOT CAPTURED**.
- Public homepage and prior local CI fixture screenshots: **separate evidence; do not conflate with live role proof**.
- Main and deployed app: **unchanged**.
- PR #145: **remain Draft / frozen / not merged**.


## Additional read-only production-data audit (2026-12-15)

A second read-only query against the connected Supabase project confirmed the live demo academy has data behind the three accounts:

| Account role | Active membership | Homework assignments in academy scope | Sessions in academy | Published profile posts |
|---|---:|---:|---:|---:|
| Admin | yes | 5 | 5 | 9 |
| Teacher | yes | 3 | 5 | 9 |
| Student | yes | 1 | 5 | 9 |

These are counts from the current database, not proof of client-side RLS visibility for a live session. The existing workflow must still assert authenticated REST responses and UI rendering.

Important presentation caveat: all five session rows are explicitly titled `DEMO • جلسة عرض — لا تمثل حصة فعلية` and have status `completed`, with dates 9–13 December 2026. There is no upcoming session in the current five-row session set. Do not present one as a real upcoming lesson. The five assignment rows are all titled `DEMO • واجب مراجعة الفاتحة`, status `assigned`, due 20 December 2026 16:00 UTC. The student role has one scoped assignment; teacher has three; academy admin scope has five. Use the assignment as the most reliable live content walkthrough if auth becomes available. Do not change these rows just to improve the demo.

## Presentation order adjusted to current live data

1. Admin: academy dashboard → people/groups → learning assignments; describe the academy-level scope. Avoid implying a future session is currently scheduled.
2. Teacher: overview → assigned students → learning assignments; show the existing assigned homework and review state only if the authenticated UI returns it.
3. Student: overview → learning assignment; show the single scoped Fatiha review assignment and its existing submission state. Do not submit an answer or mark it reviewed during the customer presentation.
4. Calendar: if the five completed demo sessions appear, label them clearly as historical demonstration sessions, not upcoming/live lessons. If calendar appears empty for a role, do not seed or fabricate a session.
5. Social/profile: use the nine published posts only if the authenticated role UI actually renders them and role visibility is verified.

Data readiness: **populated enough for a read-only assignment workflow; not ready to promise a future live lesson without scheduling/owner approval**.


## Exact live preflight refresh — 2026-12-16

The current production workflow is [run 49710340706](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49710340706), on deployed SHA `7a0828fa4698629c5728b7609dafc40f8b77f165`. Its overall conclusion is SUCCESS, but authenticated role steps are explicitly SKIPPED:

- `Verify authenticated G3 desktop English student, teacher and admin role matrix`: SKIPPED.
- `Verify authenticated student, teacher and admin demo at 390px`: SKIPPED.
- `Record authenticated G3 desktop owner-secret blocker`: SUCCESS.

Artifact `live-filled-demo-390` ID `16958458785` was downloaded and inspected. Its `preflight.json` records `status=blocked_owner_secrets`, `authenticatedVerification=not_run`, origin `https://wirdacademy.pages.dev`, viewport/document/body width 390, and exactly these missing owner-managed secret names:

- `LIVE_DEMO_STUDENT_EMAIL`
- `LIVE_DEMO_STUDENT_PASSWORD`
- `LIVE_DEMO_TEACHER_EMAIL`
- `LIVE_DEMO_TEACHER_PASSWORD`
- `LIVE_DEMO_ADMIN_EMAIL`
- `LIVE_DEMO_ADMIN_PASSWORD`

The evidence supports the precise statement: **the workflow preflight did not start authenticated verification because all six expected Actions secrets were absent**. It does not support saying the three production logins passed, or that the eventual credentials/session will work once configured. No demo/localStorage login, account creation, password reset, credential mutation, or impersonation was attempted.

Public production checks are distinct and passed: live home 390px AR/EN; public desktop English 1440px; exact deployed JS bundle path/byte parity. Local seeded role journeys are also distinct and passed in run 49710321796, but they are not authenticated production proof.

Owner action: configure the six existing secrets securely in GitHub repository Settings → Secrets and variables → Actions. Do not paste passwords into chat or source control. Then rerun the existing live verification workflow. Keep authenticated role acceptance OPEN until it proves successful Supabase Auth token responses, expected account identity/role, live REST data, and role-route screenshots.

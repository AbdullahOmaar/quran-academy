# WIRD-109 — إصلاح تنقل اختبارات الأدوار الحية داخل SPA (2026-12-21)

## Preflight / الحالة المثبتة
- المستودع الوحيد: `AbdullahOmaar/quran-academy`.
- main بعد دمج PR #315: `ecb3d1bc2355793109f4ee9c295b0e69df3e334a`.
- النشر التلقائي نجح للـSHA نفسه؛ فحص bundle parity الحي سجّل HTTP 200 وملف `/assets/index-C4rm1PPf.js` مع SHA-256 متطابق بين البناء والإنتاج.
- live 390px public proof سجّل Arabic RTL / English LTR، عرض المستند 390px، ثلاث باقات منشورة، أزرار الدخول السريع الثلاثة، وBottom Sheet إداري ينتهي عند y=778 بينما يبدأ bottom nav عند y=780، مع scroll داخلي وhit-test ناجح للـnav.
- فحص `live-g3-desktop-english.mjs` فشل على logout بعد تصوير صفحات الطالب: Playwright انتهى بـ`TimeoutError` أثناء انتظار navigation event من زر logout في SPA؛ المكدس يشير إلى سطر click على `.drawer-logout`. بيانات الدخول كانت متاحة واجتاز secret preflight؛ لذلك هذا ليس BLOCKED-OWNER ولا دليلًا على فشل المصادقة. لم تُلتقط بعد أدلة المعلم/الأدمن في هذه الجولة.
- `live-postponement-390.mjs` سجل BLOCKED-OWNER لغياب `LIVE_DEMO_POSTPONEMENT_SESSION_ID`. Mushaf session ID غير متوفر كذلك؛ لا نختلق أي جلسة.
- PR #200 مستثنى. لا تغييرات Supabase أو env أو secrets أو حسابات أو بيانات أو أسعار أو عمليات مالية.

## الهدف
إصلاح تعامل Playwright مع logout الذي يغير المسار عبر `history.pushState` داخل React SPA، ثم إعادة تشغيل سلسلة الأدلة الحية بحيث تُلتقط الأدوار الثلاثة على 390px و1440px وتُشغّل فحوص Nusuk وBottom Sheets وlesson journey دون أن يعلق الاختبار على تحميل وثيقة كاملة.

## خطة التنفيذ
1. إضافة helper مشتركة `live-spa-navigation.mjs` تنفذ click حقيقيًا عبر bounding box + `page.mouse.click` (بدون auto-wait على full-document navigation)، ثم تنتظر `page.waitForURL` للمسار المتوقع وتتحقق من ظهور login card. لا تستخدم `page.evaluate` أو click اصطناعي.
2. استبدال logout click في scripts التي تشغّلها live release workflow: `live-g3-desktop-english.mjs`, `live-filled-demo-390.mjs`, `live-role-screen-matrix.mjs`, `live-nusuk-theme-matrix.mjs`, `role-bottom-sheet-matrix.mjs`, `live-postponement-390.mjs`, `live-real-class-390.mjs`, `live-lesson-assessment-e2e.mjs`, وأي logout مماثل مثبت في ملفات نفس الـworkflow فقط.
3. إضافة unit/contract test للـhelper وللتأكد أن سكربتات release لا تعود إلى Playwright locator.click() الذي ينتظر load على SPA logout.
4. إضافة اسم هذا البرانش إلى allowlist في `.github/workflows/live-production-role-mushaf.yml` حتى تعمل بوابة live-production-qa على PR preview، مع إبقاء trigger ما بعد نجاح deploy على main.
5. لا نغيّر أي سلوك دخول/صلاحيات أو بيانات؛ لا نستخدم demo visual كبديل للمصادقة. نترك فحوص owner-session IDs تسجل BLOCKED-OWNER صراحةً إذا ظلت غائبة.

## الملفات المتوقعة
- `apps/web/scripts/live-spa-navigation.mjs` (جديد)
- `apps/web/scripts/live-spa-navigation.test.mjs` (جديد)
- `apps/web/scripts/live-role-audit-contract.test.mjs`
- سكربتات التحقق الحي المحددة أعلاه، فقط إذا كانت تحتوي logout عبر locator.click
- `.github/workflows/live-production-role-mushaf.yml` (إضافة branch allowlist)
- `apps/web/package.json` (إدخال الاختبار في `npm run check`)

## الفحوص ومعايير القبول
- `npm run check` و`npm run build` كاملان محليًا في CI قبل الدفع.
- syntax-check لكل سكربت حي متأثر.
- exact-head PR checks: validate, build, GitGuardian, live-production-qa كلها SUCCESS على نفس SHA.
- live-production-qa يجب أن يلتقط student/teacher/admin في 390px و1440px، ويصدر summary يميز authenticated_supabase عن أي demo-only evidence؛ لا يُحسب skipped كنجاح.
- فحص live production بعد الدمج: exact commit/bundle parity، HTTP 200، لقطات 390px، no overflow/runtime errors، nav hit-test تحت Bottom Sheets.
- جلسة Mushaf وpostponement الحية تظل BLOCKED-OWNER إن لم تتوفر IDs المحددة؛ لا نخلق أو نعدّل جلسات عملاء.

## خارج النطاق
- لا تعديل UI أو تصميم من الصفر؛ نُسك يظل مرجع UI/UX.
- لا تغييرات Supabase أو migrations أو secrets أو Cloudflare settings.
- لا تغيير أسعار/باقات/تفعيل/نشر.
- لا تعطيل auto-deploy، لا deploy يدوي.
- لا تعديل PR #200.


## Implementation status — 2026-12-21
- Shared pointer-based SPA navigation helper and focused tests are present.
- Updated G3 desktop, authenticated mobile, full role matrix, Nusuk theme, Bottom Sheet, postponement, and live readiness scripts to use the helper for logout.
- PR #316 is open; exact-head validation and production-role checks are still pending. No pass is inferred from an absent check.

- Follow-up after the first visual run: `waitForURL` still waited for the document `load` lifecycle on a same-document route change. The helper now waits for the main-frame `framenavigated` event with the expected URL predicate, and the contract test guards against reintroducing `waitForURL`.


## Additional CI diagnosis — 2026-12-21
- The post-merge browser QA recorded Supabase Auth requests without HTTP responses; the same run's public-plans calls showed `net::ERR_FAILED` while the UI used its cached fallback. This is distinct from a 4xx credential rejection or a submit handler that emits no token request.
- No Supabase project settings, keys, env values, schema, or data were changed. The one read-only project-status attempt was denied; no alternate linked account was tried.
- The shared Auth test helper now observes the actual `/auth/v1/token` request, records request-level network failures, and retries only bounded transient network failures or HTTP 5xx. Persistent network failure remains a failing live check, never a pass.


## Root-cause resolution — desktop Bottom Sheet fixed containing block
- Latest role-matrix failure on 1440x1000 was the admin “Add student or teacher” sheet. The sheet surface itself was correctly bounded at x=91..771 (680px) and internally scrollable; the enclosing fixed overlay was incorrectly x=-289..1151, while its bottom extended to 1076.
- The route wrapper reported an identity transform matrix. The source CSS confirms .dashboard-content uses animation: ward-route-enter ... both and the keyframe ends with transform: translateY(0). Even an identity transform establishes a containing block for fixed descendants, so the sheet's inset:0/100vw were resolved against the transformed dashboard rather than the browser viewport.
- Fix: while any form disclosure is open, disable both animation and transform on .dashboard-content and .route-transition ancestors at all viewport widths. This retains the actual fixed viewport overlay, 680px desktop content cap, internal scrolling, and the existing mobile nav clearance rules.
- Added a source contract asserting transform neutralization. The matrix still requires the desktop overlay and scroll surface to fit within the viewport; no width/height tolerance or Bottom Sheet guard was weakened.


## Root-cause fix — authenticated role readiness and hidden workspace state
- The current-head Nusuk comparison artifact (`nusuk-theme-matrix/summary.json`) failed before collecting any route evidence: `ready()` timed out after 60 seconds at the authenticated workspace readiness wait, called from `login()`.
- The role-screen matrix used the same stale assumption. Both scripts required `.workspace-state` to be removed from the DOM (`&& !state`), while the production app can retain that node after settling and hide it with `display:none`, `visibility:hidden`, or `opacity:0`. The existing live-filled-demo readiness helper already handles those hidden states.
- Fix only the readiness predicate: the loader must be hidden and workspace state must be absent or visually hidden. Explicit `.workspace-state.is-error` continues to throw; the 60-second timeout, authenticated Supabase login, role-route assertions, responsive checks, and Nusuk visual acceptance thresholds remain unchanged.
- Added source-contract coverage for both role and Nusuk matrices to prevent a hidden settled state from being treated as an active loader.


## Contract-test correction
- The first rerun correctly caught an over-specific source assertion: the role matrix and Nusuk matrix declare `.workspace-state` differently (spaced vs compact source formatting). Updated the contract to assert the corresponding exact form in each script while preserving the hidden-state checks and ensuring neither script uses the stale `&& !state` condition.


## Root-cause fix — axe contrast scan during route-entry animation
- The exact-head local axe artifact reported two teacher/base contrast nodes: `.eyebrow` at effective `#866c3e` and `.teacher-stable-link` at effective `#327b7a` against `#feedcd` (4.30:1 and 4.28:1). Their settled source colors are darker (`#74562f` theme token and inline `#176c6f`), both above AA on the same surface.
- The route's `.dashboard-content` uses a 240ms `ward-route-enter` animation from opacity 0 to 1. The axe script audited immediately after login and stylesheet load, so it could sample the partially composited animation frame, not the settled interface. This is a test-timing defect, not a reason to alter approved colors or lower WCAG thresholds.
- Fix: before each axe pass (base, drawer, sheet), wait for all finite Web Animations on the page to finish; ignore infinite animations so decorative loops cannot hang the audit. Keep WCAG 2.1 A/AA rules and the 12px floor unchanged.
- Added a source-contract assertion requiring the settled-animation wait before axe execution.


## Root-cause fix — local Mushaf lesson visual fixture missing for teacher/admin
- The local lesson-detail browser step rendered the student's real Quran.ws Hafs page, but teacher and admin failed before navigation with `session-001 fixture missing`.
- The script wrote `ward-sessions-v1` immediately after login and reloaded while the asynchronous renewable demo-data bootstrap could still be seeding role data. The seed could replace the just-written fixture; the student timing happened to pass while teacher/admin exposed the race. The script also used credential-form login instead of the explicit three-role development quick-login controls used by the rest of the suite.
- Fix: use the visible student/teacher/admin quick-login buttons, wait for the renewable demo dataset version marker to settle, then write the isolated `session-001` fixture and reload. Assert the fixture survives the reload before opening the lesson. This remains a local fixture-only visual check; the separate authenticated live proof still verifies the real Supabase class.
- Added a contract test for the quick-login path and seed-before-fixture ordering.


## Lesson phase fixture synchronization
- The next branch-head inspection showed the phase loop no longer reloads between planned/active/completed states (correctly avoiding the seed race), but it only changed localStorage. `useStoredState` updates the in-memory React workspace through its existing `ward-local-state` custom event, not by polling localStorage in the same tab.
- Fix: dispatch the app's documented `ward-local-state` event with the exact `ward-sessions-v1` rows after each fixture status update. This preserves the no-reload race fix and makes each phase visible to the lesson route without mutating Supabase.
- Added a contract assertion for the event/key/value wiring.


## Live authenticated lesson readiness follow-through
- The local role and Nusuk matrices now treat a hidden `.workspace-state` as settled, but the authenticated class scheduler and read-only lesson verifier had the same stale `return !state` assumption. The app keeps this node mounted while hiding it after refresh.
- Updated both live scripts to accept absent or visually hidden workspace state (`display:none`, `visibility:hidden`, or `opacity:0`) and continue to throw on `.is-error`. The 60-second refresh timeout, authenticated identity checks, RLS readbacks, worker receipt checks, and same-word sync requirements remain unchanged.
- Extended the live role contract to cover both authenticated scripts.


## Critical Mushaf proof — true 390px viewport visibility
- The local lesson visual test had proved Quran.ws page ink and word hitpoints, but its screenshot used `fullPage:true`. That produced a tall page capture which can show a fixed reader below the fold and is not proof that a phone user sees it when the sheet opens.
- Tightened the acceptance check: measure the open sheet, canvas and persistent bottom-nav rectangles in the actual 390x844 viewport; require at least 200px of visible canvas, no canvas/nav overlap, and the sheet to end above the nav. Capture `admin-mushaf-hafs-page-390.png` with `fullPage:false` so it is a valid mobile viewport screenshot.
- This does not change the UI or weaken the test. If the current sheet geometry fails, adjust the reader presentation itself rather than accepting a full-page-only screenshot.


## Root-cause fix — Mushaf sheet fixed to transformed route wrapper
- The stricter 390x844 viewport proof exposed the actual mobile failure. With the Mushaf open, `.lesson-bottom-sheet` measured outside the viewport (student: top 249/bottom 924; teacher: top 933/bottom 1608; admin: top 290/bottom 965) while the persistent nav began at y=780. The full-page screenshot had hidden this because it included content below the fold.
- Root cause: the fixed Mushaf sheet was inside `.dashboard-content`/`.route-transition`, whose `ward-route-enter` transform establishes a containing block for `position:fixed`. The previous transform reset covered form disclosures only, not `.lesson-bottom-sheet`.
- Fix: while `.lesson-bottom-sheet[open]`, disable animation and transform on the dashboard and route-transition ancestors, exactly as for form sheets. This makes the reader sheet's existing bottom offset resolve to the viewport and keep it above the nav; no size limit or acceptance threshold is relaxed.
- Corrected the geometry calculation to count only canvas area actually visible inside the sheet and above the bottom nav. The 390px screenshot remains viewport-only.


## WIRD-068 budget-preserving CSS consolidation
- The first viewport fix added a duplicate ancestor-reset block and pushed initial CSS gzip to 40,680 bytes, 30 bytes over the fixed 40,650-byte WIRD-068 budget. No budget threshold was raised.
- Consolidated form and Mushaf sheet selectors into one `:has()` selector list sharing the same animation/transform declarations, removing the duplicate rule while retaining both viewport-containing-block fixes. Updated the source contract to assert the combined selectors.


## WIRD-068 follow-up — remove redundant mobile animation rule
- After consolidating the form/Mushaf selectors, the CSS gzip result was 40,656 bytes, still 6 bytes above the unchanged 40,650-byte WIRD-068 limit.
- Removed the now-redundant mobile-only `:has([open])` animation rule. The shared all-viewport form/Mushaf selector already disables both animation and transform for the exact fixed sheets that need viewport anchoring. This retains the reader/form fix and removes the broad, duplicate selector; the WIRD-068 limit remains unchanged.

## Updated root-cause plan — first-visit plans and authenticated workspace latency (2026-12-21 10:42 EET)

### New evidence
- Owner desktop observation: public home and /login render; public plans initially remain on the loading label and then show the three live admin-managed packages (8/40, 12/55, 16/70 USD) within approximately 30 seconds. This supersedes any claim that plan data is absent; first-visit latency/reliability remains unproven.
- sync-public.ts currently gives each public-plans RPC attempt a 10-second AbortController deadline, allows three attempts, and waits 500ms then 1000ms between retries. The 30-second observed delay is therefore consistent with exhausting the current bounded retry window before the successful response; do not increase the timeout blindly.
- The CI cold-load probe recorded three aborted requests before the later cache-seeded run returned HTTP 200. The cache test proves fallback after a successful seed, not first-visit recovery.
- loadAcademyWorkspaceSnapshot() in sync.tsx currently awaits ten independent Supabase reads serially (directory, halaqat, enrollments, sessions, attendance, learning, assessments, reviews, postponements, academy timezone) and throws on the first returned error. It has no shared bounded retry wrapper around this snapshot. Auth token requests also had transport-level no-response/504 evidence; a client-side retry can only be bounded and must not treat persistent failure as success.
- The authenticated class/session proof writes or reuses records and then pins the resulting exact session ID. No owner-designated LIVE_DEMO_MUSHAF_SESSION_ID or disposable test-session authorization has been supplied in this pulse. Do not run any class-creation/reuse step without the exact existing authorization.
- Current GitHub-native read/edit APIs are available, but a GitHub Contents/Tree commit would push code before the required local npm run check, build, and script syntax tests. No connected local runner is currently online. Do not use an untested direct commit merely because it is technically possible.

### Revised implementation sequence (plan only; no source edits authorized yet)
1. Public plans: retain admin-managed RPC as sole source; instrument cold-load duration and distinguish request timeout/network abort from browser navigation/cancellation or upstream transport. Revisit retry policy only after proving the cause. Preserve cache fallback and fail the cold-load test if cards never appear; no static prices and no guard weakening.
2. Workspace reads: if local test environment becomes available, wrap each independent read in the existing bounded transient retry helper and run independent reads concurrently with Promise.all, preserving all result-error checks and the exact returned schema. Do not retry authorization/RLS/validation errors.
3. Auth/session: observe token endpoint request/response status and timing. Keep authenticated-role evidence mandatory. No credentials, secrets, memberships, sessions, or Supabase data are modified.
4. Bottom Sheet/navigation: obtain the exact current step-16 log excerpt before changing the helper; retain real pointer interaction, viewport bounds, internal scroll, and bottom-nav hit testing. Do not assume its failure is identical to an earlier SPA logout failure.
5. Nusuk: keep reference capture and side-by-side 390px evidence mandatory; visual approval remains owner-controlled.
6. Validation: local npm run check, npm run build, and syntax tests first; then one grouped push to this same PR branch and monitor all exact-head checks to terminal. No changes to .github thresholds, continue-on-error semantics, or evidence requirements.

### Explicit owner-only gate
- Authenticated disposable live class/Mushaf proof remains blocked specifically by the missing owner-designated session authorization (LIVE_DEMO_MUSHAF_SESSION_ID or explicit permission for the workflow's narrowly scoped disposable class lifecycle). No substitute ID may be invented.
- Admin-managed public plan reads are allowed only within the already granted read-only scope for Supabase project xcgyepborwglivrmyyto; no project settings, SQL, schema, auth users, or writes.
## Exact step-16 failure evidence — Bottom Sheet matrix login route wait (2026-12-21)
- The latest step-16 log is explicit: role-bottom-sheet-matrix.mjs failed at login() line 51 with `page.waitForURL: Timeout 60000ms exceeded`, and Playwright reported `waiting for navigation until "load"`. This is a same-document authenticated SPA route transition after the Supabase Auth response, not evidence that the Bottom Sheet geometry itself failed.
- The script imports clickSpaAndWaitForURL for logout, but login still calls page.waitForURL after the Auth 200 response. Replace only that login-route wait with an explicit same-document main-frame route observer (real form submission remains unchanged); then still require the expected role route and the ready() assertions before counting authentication success.
- The role-screen and Nusuk matrices independently timed out inside workspace readiness after the Auth phase. Do not loosen the 60-second bound or remove `.workspace-state.is-error` checks. Inspect the hidden/visible loader and individual request timings; serial ten-query workspace loading is a candidate bottleneck, not yet a proven single-query root cause.
- The live-real-class proof explicitly received HTTP 504 on admin Auth for attempts 1, 2, and 3. This is a real upstream/transient 5xx response, not a Playwright navigation timeout. Preserve the failure if bounded retries are exhausted.
- Plan update is evidence-only. No application source, workflow guard, threshold, or Supabase data was changed.
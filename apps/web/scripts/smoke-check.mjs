/* Drawer contract follows the effective left-side closed/open transform in the current shell cascade. */
/* Owner UI/UX order: language changes only after an explicit Arabic/English selection. */
import { readFileSync, existsSync } from 'node:fs'
import { readStyleSource } from './style-source.mjs'
import assert from 'node:assert/strict'
const liveQaWorkflow=readFileSync('../../.github/workflows/live-production-role-mushaf.yml','utf8')
const uiUxOnlyBranches=['fix/uiux-admin-chat-empty-release-badge','fix/guard-uiux-pr341-live-qa-read-only','fix/uiux-safe-runtime-fallback-2026-12-27']
const writeAllowlist=readFileSync('scripts/production-write-allowlist.mjs','utf8')
assert.ok(liveQaWorkflow.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'")&&liveQaWorkflow.includes('needs: preview-eligibility')&&liveQaWorkflow.includes('LOCAL_PREVIEW_ALLOWED: ${{ needs.preview-eligibility.outputs.local_preview }}')&&liveQaWorkflow.includes('Every approved local-preview namespace is read-only.')&&liveQaWorkflow.includes('vars.PRODUCTION_WRITE_ALLOWED_BRANCHES')&&liveQaWorkflow.includes('isProductionWriteAllowed')&&writeAllowlist.includes('parseAllowlist(allowlistedBranches).has(head)')&&writeAllowlist.includes("optInSecret === 'true'"),'all eligible same-repository PR preview namespaces must be read-only under the fail-closed preflight and exact-match production-write allowlist.')
for(const branch of uiUxOnlyBranches)assert.ok(liveQaWorkflow.includes('.head.ref == "'+branch+'"'),'post-deploy classification must continue to resolve the exact merged PR '+branch)
const viteConfig=readFileSync('vite.config.ts','utf8')
assert.ok(viteConfig.includes("loadEnv(mode, process.cwd(), 'VITE_')")&&viteConfig.includes("env.VITE_ACADEMY_DEMO_MODE === 'true' ? 'true' : 'false'")&&viteConfig.includes("env.VITE_ACADEMY_DEMO_ACCESS === 'true' ? 'true' : 'false'")&&viteConfig.includes("env.VITE_ACADEMY_QUICK_ACCESS === 'true' ? 'true' : 'false'")&&!/const demo(?:Mode|Access|QuickAccess)\\s*=\\s*'true'/.test(viteConfig),'Vite must respect explicit per-mode demo and quick-access flags and never force them on production builds.')
const formatters=readFileSync('src/lib/formatters.ts','utf8')
const academyModel=readFileSync('src/lib/academy-model.ts','utf8')
const academyDemoData=readFileSync('src/lib/academy-demo-data.ts','utf8')
const roleNavigation=readFileSync('src/lib/role-navigation.ts','utf8')
const app=readFileSync('src/App.tsx','utf8')+'\n'+readFileSync('src/components/LanguagePicker.tsx','utf8')+'\n'+readFileSync('src/components/InternalBrand.tsx','utf8')+'\n'+readFileSync('src/components/NotificationPopover.tsx','utf8')+'\n'+academyModel+'\n'+academyDemoData+'\n'+formatters
const liveReadiness=readFileSync('scripts/live-production-readiness.mjs','utf8')
const syncAuth=readFileSync('src/lib/sync.tsx','utf8')
assert.ok(app.includes('async function enterQuickAccess') && app.includes('await clearAcademySessionForLocalDemo()') && syncAuth.includes('supabase.auth.signOut()') && syncAuth.includes('supabase.auth.getSession()') && app.includes("endsWith('@ward.demo'"),'Quick access must clear any real academy session and open only isolated local fixture identities.')
assert.ok(app.includes("import.meta.env.VITE_ACADEMY_QUICK_ACCESS?.trim()==='true'") && liveReadiness.includes("process.env.VERIFY_LIVE_QUICK_ACCESS_VISIBILITY === 'true'") && liveReadiness.includes('visibility-only-no-auth-no-clicks') && liveReadiness.includes('observedButtons !== 3'),'Post-deploy public verification must inspect the three quick-access role buttons without activating demo access or creating an authenticated session.');
assert.ok(!liveReadiness.includes('demo-access') && !liveReadiness.includes('identity.authUserId') && !liveReadiness.includes('demoDataRequests') && !liveReadiness.includes('.click('), 'Public live readiness must never activate or depend on demo-access fixtures.');
const persistedState=readFileSync('src/lib/persisted-state.ts','utf8')
const appAndSession=app+'\n'+readFileSync('src/lib/session-utils.ts','utf8')
const learning=readFileSync('src/LearningModulesPage.tsx','utf8')
const learningScope=readFileSync('src/lib/learning-scope.mjs','utf8')
const sync=readFileSync('src/lib/sync.tsx','utf8')
const profileMediaValidation=readFileSync('src/lib/profile-media-validation.mjs','utf8')
const syncLearning=readFileSync('src/lib/sync-learning.ts','utf8')
const syncServices=sync+'\\n'+syncLearning
const schema=readFileSync('../../supabase/schema.sql','utf8')
const inviteFunction=readFileSync('../../supabase/functions/admin-create-member/index.ts','utf8')
const rlsMigration=readFileSync('../../supabase/migrations/20261213015000_os206_role_scoped_rls.sql','utf8')
const rlsContract=readFileSync('../../supabase/tests/os206_rls_contract.sql','utf8')
const styles=readStyleSource()
const bottomSheetStandard=readFileSync('src/bottom-sheet-standard.css','utf8')
const plansAdmin=readFileSync('src/PlansAdmin.tsx','utf8')
const internalNusukTheme=readFileSync('public/internal-nusuk-theme.css','utf8')
const design=readFileSync('src/design-system.css','utf8')
const entry=readFileSync('src/main.tsx','utf8')
const releaseHealth=readFileSync('src/components/ReleaseHealth.tsx','utf8')
const languagePicker=readFileSync('src/components/LanguagePicker.tsx','utf8')
const internalBrand=readFileSync('src/components/InternalBrand.tsx','utf8')
const adminChatPreview=readFileSync('src/components/AdminChatPreviewMessages.tsx','utf8')
const adminChatStyles=readFileSync('src/styles/00-base-and-public.css','utf8')
assert.ok(adminChatStyles.includes('@media(max-width:720px){.admin-preview-messages .empty{min-height:0;padding:6px 0;gap:4px}.admin-preview-messages .empty .wird-mascot--empty{width:40px;height:75px;margin:0 auto 2px}.admin-preview-messages .empty b{font-size:12px}.admin-preview-messages .empty span{font-size:10px;line-height:1.4}}'),'At 390px the admin chat empty-state title and description must fit above the fixed bottom navigation, not below the viewport.');
assert.ok(releaseHealth.includes("en?'Static app OK':'الواجهة سليمة'") && !releaseHealth.includes('Supabase Functions: BLOCKED-OWNER') && !releaseHealth.includes('Supabase/الوظائف: بانتظار قرار المالك'),'Admin release badge must show public-safe app status without exposing owner-only backend blockers.')
assert.ok(app.includes("<ReleaseHealth enabled={user.role==='admin'}/>") && releaseHealth.includes('className="drawer-release-status"') && releaseHealth.includes("position:'static'") && !releaseHealth.includes("position:'fixed'"),'Release health must render directly inside the existing admin drawer, never as a fixed overlay on page content.');
const scenario=readFileSync('scripts/scenario-flow.mjs','utf8')
const liveRoleMatrix=readFileSync('scripts/live-role-screen-matrix.mjs','utf8')
assert.ok(liveRoleMatrix.includes('new DOMMatrix(getComputedStyle(drawer).transform)') && liveRoleMatrix.includes('await page.waitForTimeout(300)') && liveRoleMatrix.includes("'drawer-' + role.key + '-' + viewport.name + '.png'") && (liveRoleMatrix.split("page.locator('#academy-drawer .close-side').click({ force: true })").length-1)===2 && (liveRoleMatrix.split("!document.querySelector('#academy-drawer.sidebar.open')").length-1)>=2, 'Both open-drawer evidence paths must force-click the drawer close control and verify closure before continuing.');
assert.ok(liveRoleMatrix.includes('async function waitForDrawerSettled') && liveRoleMatrix.includes('drawer.getAnimations().filter(animation => animation.playState !== \'finished\')') && (liveRoleMatrix.split('await waitForDrawerSettled(page, role, viewport)').length-1)>=2, 'Drawer close assertions must interact only after the 240ms CSS transform has actually settled; keep the close click and closed-state assertions unchanged.');
const localizationMatrix=readFileSync('scripts/localization-matrix.mjs','utf8')
assert.ok(localizationMatrix.includes('if(/[\\u0600-\\u06FF]/u.test(text)&&!isScopedWirdBrand)') && localizationMatrix.includes('const visibleArabic=async()=>page.evaluate((classification)=>{') && localizationMatrix.includes("classification[text]==='wird_brand_wordmark'") && localizationMatrix.includes("classification[text]==='wird_brand_descriptor'") && localizationMatrix.includes('},arabicClassification);') && /[\u0600-\u06FF]/u.test('سورة') && !/[\u0600-\u06FF]/u.test('Welcome 2026'),'Localization audit must detect Arabic Unicode text while excluding only the exact scoped Wird brand nodes.')
assert.ok(localizationMatrix.includes("const closedDisclosure=el.closest('details:not([open])')") && localizationMatrix.includes("!el.closest('details:not([open]) summary')") && localizationMatrix.includes('[hidden],[aria-hidden="true"]'),'Localization audit must inspect visible UI only, excluding hidden disclosure content and aria-hidden nodes.')
assert.ok(app.includes('function academyRoleLabel') && app.includes("uiText('بدون رقم هاتف','No phone number')") && app.includes("uiText('تعطيل الحساب','Disable account')") && app.includes("uiText('الواجب القادم:','Next assignment:')") && app.includes('assessmentResultLabel(a.score)'),'English role, account, and assessment labels must be localized while preserving user-entered Quran content.')
assert.ok(app.includes("function displayAccountName(user:User)") && app.includes("?'Academy Admin':user.name") && app.includes("assessmentResultLabel(myAssessments[0].score)"),'English admin identity and student/teacher overview assessment grades must be localized.')
assert.ok(localizationMatrix.includes("const dashboard=page.locator('.admin-overview')") && localizationMatrix.includes("overview assessment grade must be localized in English"),'390px localization matrix must assert admin overview localization and assessment grades in English.')
const arabicBrandExceptions=JSON.parse(readFileSync('scripts/localization-visible-arabic-allowlist.json','utf8')).classifications;
assert.equal(arabicBrandExceptions['وِرد'],'wird_brand_wordmark');
assert.equal(arabicBrandExceptions['أكاديمي'],'wird_brand_descriptor');
assert.ok(localizationMatrix.includes("el.closest('.app-topbar-brand')")&&localizationMatrix.includes("classification[text]==='wird_brand_wordmark'")&&localizationMatrix.includes("classification[text]==='wird_brand_descriptor'"),'Only the two exact Wird brand strings may remain Arabic inside the brand component on English routes; other Arabic interface text remains audited.');
assert.ok(app.includes('aria-hidden={!mobile}')&&app.includes("className={mobile?'sidebar open':'sidebar'}")&&app.includes('onClick={()=>setMobile(false)}'),'Drawer open state, accessible hidden state, and close control must share the same React mobile state.');
assert.ok(liveQaWorkflow.includes("uiUxOnly ? 'owner_blocked_owner_financial_scope'")&&liveQaWorkflow.includes("outcomes.admin_pricing_edit === 'owner_blocked_owner_financial_scope'"),'UI/UX-only QA must report owner-controlled pricing edits as blocked/out of scope, never infer an edit from public catalogue display.');
assert.ok(entry.includes("import './design-system.css'"),'Unified design system must be loaded after the base stylesheet')
for(const token of ['Alexandria,sans-serif','--ui-border:#e6e8df','--ui-focus:#087477']) assert.ok(design.includes(token),`Missing design token ${token}`)
for(const selector of ['.fb-edit-panel input','.admin-form input','.login-card input','.panel,.stat-card,.journal-card']) assert.ok(design.includes(selector),`Missing visual refresh for ${selector}`)
assert.ok(design.includes(':focus') && design.includes('box-shadow:0 0 0 3px'),'Fields must have a visible keyboard focus state')

for(const selector of [':where(input:not([type=checkbox])',':where(select)',':where(textarea)',':where(input[type=date]','input[type=time]',':where(input[type=checkbox]','input[type=radio]',':where(input[type=file]',':where(.class-row,.student-row,.person-row']) assert.ok(design.includes(selector),`Missing academy-wide field/card styling: ${selector}`)
assert.ok(design.includes('background-image:url("data:image/svg+xml'),'Select fields must have a custom dropdown indicator')
assert.ok(design.includes('form label:has(input[type=checkbox])'),'Choice controls must have aligned labels')

assert.ok(design.includes('@media(max-width:720px)'),'Form and card refresh must include mobile sizing')
for(const route of ['path="/"','path="/login"','path="/student"','path="/teacher"','path="/admin"']) assert.ok(app.includes(route),`Missing role route ${route}`)
for(const role of ['student','teacher','admin']) assert.ok(app.includes(`<Route path="/${role}" element={<RoleRoute`) && app.includes('render={authenticatedUser=><AppShell') && ((app.includes('<Outlet/>') || app.includes('<Outlet context={authenticatedUser}/>')) || app.includes('<Outlet context={authenticatedUser}/>')),`Missing persistent parent shell for ${role}`)
for(const phrase of ['الكاليندر','حصصي','سجل الورد','طلابي','التقييم','طلبات التأجيل','الشات','إضافة معلم أو طالب','إنشاء حصة جديدة']) assert.ok(app.includes(phrase),`Missing feature ${phrase}`)
for(const file of ['index.html','src/main.tsx','src/styles.css','src/design-system.css','README.md','docs/scope.md']) assert.ok(existsSync(file),`Missing file ${file}`)
assert.ok(!app.includes('تجربة مجانية'),'Free trial must not be present')
assert.ok(!app.includes('احجز حصة'),'Self-booking must not be present')
assert.ok(!app.includes('عرض الملف الشخصي'),'Public teacher profile must not be present')
assert.ok(app.includes("t('login.noSelfSignup')") && !app.includes('إنشاء حساب ذاتي'),'Self signup must remain unavailable and localized')
console.log('PASS: unified design system, form focus, responsive cards and corrected five-role-page scope are checked.')

assert.ok(sync.includes("offline_operations"),'Sync must use the protected offline operations inbox')
assert.ok(sync.includes("client_operation_id"),'Sync must be idempotent')
assert.ok(sync.includes("getUser()"),'Sync must require a verified Supabase user')
assert.ok(!sync.includes('service_role'),'Browser sync must not use service-role credentials')
assert.ok(persistedState.includes('try{localStorage.setItem(key,JSON.stringify(value))}')&&persistedState.includes('device cache only')&&!persistedState.includes('enqueueLocalSnapshot(key,value)'),'Local state must remain a device cache and must not be queued as a whole-state domain sync')
console.log('PASS: authenticated typed operations remain separate from device-local cache state.')

assert.ok(app.includes("t('public.homeTitle')")&&app.includes('className="landing-hero"'),'Homepage must render its approved journey hero from the canonical translation source')
assert.ok(app.includes('className="btn primary hero-cta"')&&app.includes('to="/login"'),'Homepage must expose one primary login CTA')
assert.ok(!app.includes('onDemoLogin')&&!app.includes('allowDemo'),'Public homepage must not expose demo account shortcuts')
assert.ok(app.includes("role:'student'") && app.includes("role:'teacher'") && app.includes("role:'admin'"),'Demo role fixtures must remain available internally')
console.log('PASS: homepage has one login CTA and no public demo account chooser.')

assert.ok(app.includes("ward-chat-threads-v1") && app.includes('studentChatKey') && app.includes('teacherChatKey') && app.includes('setChatThreads'),'Student and teacher chat must use persistent threads keyed by the exact student/teacher pair')
assert.ok(app.includes("ward-journal-v1") && app.includes('setWirdEntries'),'Student journal must persist across reloads and roles')
assert.ok(app.includes('studentName={user.name}'),'Journal submissions must retain their student identity')
console.log('PASS: chat and Quran journal are shared across roles and persisted in local storage.')

assert.ok(app.includes('طلبات مراجعة الورد') && app.includes('اعتماد الورد') && app.includes('مطلوب تعديل'),'Teacher must review, approve or request changes to student journal entries')
assert.ok(app.includes("ward-people-v1"),'Admin-created demo people must persist across reloads')
assert.ok(app.includes("useState(today||sessions[0]?.date||'')") && app.includes("const selectedDateValue=selectedDate||sessions[0]?.date||''") && app.includes("disabled={!today}"),'Calendar must use academy-local today when configured, otherwise show saved date-only sessions without substituting device time')
assert.ok(app.includes("useEffect(()=>{if(!selectedDate){if(today)setSelectedDate(today);else if(sessions[0]?.date)setSelectedDate(sessions[0].date)}},[today,sessions,selectedDate])"),'Calendar default date initializes only once and never overwrites a teacher-selected date');
console.log('PASS: teacher journal review, persisted admin people and academy-local date calendar are checked.')

assert.ok(app.includes("ward-attendance-v1") && app.includes('حفظ الحضور'),'Attendance records must persist and require an explicit status selection')
assert.ok(app.includes('function saveRecitation()') && app.includes('setAssessments(rows=>'),'Quick recitation must create a shared student assessment')
assert.ok(app.includes('setSessions(rows=>rows.map(item=>item.id===session.id?{...item,status}:item))'),'Quick session controls must update the selected shared session')
console.log('PASS: session start/finish, manual attendance and quick recitation use shared persisted state.')

assert.ok(app.includes("ward-people-v1") && app.includes('people={people}'),'Admin-created users must be shared with login, teachers and session scheduling')
assert.ok(app.includes("tab==='records'") && app.includes("uiText('الحضور','Attendance')+` (") && app.includes("uiText('نتائج التسميع والتقييم','Recitation and assessment results')"),'Admin must inspect shared attendance and assessment records')
assert.ok(app.includes('<AdminChatPreviewMessages messages={selectedChatMessages}/>') && adminChatPreview.includes('decodeChatMessage(raw)'),'Admin chat preview must render the selected student conversation')
assert.ok(adminChatPreview.includes('messages.length?messages.map((raw,index)') && adminChatPreview.includes("<WirdEmpty title={en?'No messages yet':'لا توجد رسائل بعد'} desc={en?'Start the conversation with a new message.':'ابدأ المحادثة برسالة جديدة.'}/>"),'An empty selected admin conversation must show a clear localized empty state instead of a blank preview.');
assert.ok(app.includes("people.find(p=>p.email===email.trim()&&p.active!==false)"),'Accounts created by admin must be eligible for demo login')
console.log('PASS: shared user roster, admin operation records, login and live chat preview are checked.')

assert.ok(app.includes("enqueueAcademyOperation('recitation.submit'") && app.includes('memorizationScore') && app.includes('tajweedScore') && app.includes('fluencyScore') && app.includes('focusScore') && app.includes("receipt.status==='applied'"),'Recitation assessment must submit the four existing score dimensions and show saved state only after an applied worker receipt')
assert.ok(app.includes('waitForAcademyOperation(pending.operationId)') && app.includes("receipt.status==='applied'"),'Teacher attendance is visible as saved only after the exact worker receipt is applied')
console.log('PASS: recitation scoring uses the existing four-dimension model and both lesson writes require applied worker receipts.')

const teacherPostponementTriage=readFileSync('src/TeacherPostponementTriage.tsx','utf8');
assert.ok(teacherPostponementTriage.includes("request.status==='approved'?tx('تمت الموافقة','Approved')") && teacherPostponementTriage.includes("tx('مرفوض','Rejected')") && teacherPostponementTriage.includes("tx('الموعد الحالي:','Current time:')") && teacherPostponementTriage.includes("tx('الموعد المقترح:','Proposed time:')") && teacherPostponementTriage.includes("tx('السبب:','Reason:')") && app.includes('const myPostponements=dedupePostponementRequests(postponements.filter(r=>sessions.some'),'Teacher must see localized final postponement decisions and deduplicated pending requests')
console.log('PASS: postponement outcomes are visible to the assigned teacher.')

assert.ok(app.includes("password!=='ward123'"),'All demo users must use the displayed demo password')
assert.ok(app.includes("demoUsers.some(u=>u.email.toLowerCase()===cleanEmail)"),'Admin cannot create an account that shadows a built-in demo identity')
assert.ok(app.includes('Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate())'),'Calendar month navigation must clamp selected dates when switching to shorter months')
console.log('PASS: demo credentials, identity uniqueness and calendar month boundaries are checked.')

assert.ok(app.includes('const adminToday=academyTodayKey(adminTimezone)') && app.includes('if(!adminTimezone){setSessionError') && app.includes('type="date" min={adminToday||undefined} value={sessionDate}'),'Admin scheduling must use academy-local today, block date writes without a valid timezone, and never substitute device time.');
assert.ok(app.includes('type AcademyGroup =') && app.includes("ward-groups-v1") && app.includes("tab==='groups'"),'Admin must create and manage Quran groups with teacher, roster, mode and weekdays')
assert.ok(app.includes("personReferenceMatches(name,s.studentIds?.[index],user.id,'طالب',people)") && app.includes('participants.length>1'),'Group sessions must be visible to all enrolled students and teachers must select participants for attendance')
assert.ok(appAndSession.includes('function isValidMeetingUrl(value:string,provider?:') && app.includes("isValidMeetingUrl(groupZoom,groupProvider)") && app.includes("isValidMeetingUrl(meetingUrl,meetingProvider)") && app.includes("meetingProviderName(verification.provider||session.meetingProvider||undefined)") && app.includes("function MeetingJoinControl({session,role,presentation='inline'}:") && app.includes("<MeetingJoinControl session={s} role={role}/>") && appAndSession.includes("meetingJoinLabel()") && appAndSession.includes("meetingStateLabel(session,verification,false)") && app.includes("verifyAcademySessionMeetingJoin(session.id)") && appAndSession.includes("canJoinSession(session,verification)") && app.includes('Google Meet URL'),'Calendar and teacher actions must validate and label the configured Zoom/Google Meet provider and keep links hidden until server verification')
assert.ok(app.includes("(['day','week','month'] as const)") && app.includes("layout==='list'"),'Calendar must support daily, weekly, monthly and list/calendar layouts')
assert.ok(app.includes('weekStart.setDate(selected.getDate()-selected.getDay())') && app.includes('setSelectedDate(dateKey(d))'),'Calendar week navigation must cross month boundaries while preserving selected date')
assert.ok(app.includes('التاريخ المختار لا يطابق أيام الحلقة') && app.includes('يوجد تعارض زمني مع حصة أخرى للمعلم أو أحد الطلاب المختارين.'),'Session scheduling must validate group weekdays and prevent teacher time collisions')
console.log('PASS: Zoom/Meet links, Quran groups, multi-student sessions and full calendar modes are covered.')

assert.ok(app.includes('function updateGroupMeetingProvider') && app.includes('function updateGroupMeetingLink') && app.includes("meetingProvider:provider,meetingUrl}:s"),'Changing a group provider updates only non-historical sessions and preserves completed/cancelled records')
assert.ok(app.includes('const generated:SessionRecord[]=[]') && app.includes('for(let offset=0;offset<28;offset++)'),'Creating a group must seed its next four weeks of scheduled sessions')
assert.ok(app.includes('Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate())'),'Month navigation must clamp dates such as the 31st instead of skipping a month')
console.log('PASS: provider URL validation/edit propagation, recurring group sessions and month-end navigation are covered.')

assert.ok(styles.includes('Mobile overflow guard: calendar and session surfaces') && styles.includes('grid-template-columns:repeat(7,minmax(0,1fr))') && styles.includes('.calendar-event-info{flex:1 1 calc(100% - 42px);overflow-wrap:anywhere}') && styles.includes('.session-admin-row{align-items:flex-start;flex-wrap:wrap}'),'Calendar and session screens must stay within mobile viewport without horizontal overflow')
console.log('PASS: mobile calendar and session overflow safeguards are present.')
assert.ok(app.includes('overview-compact') && app.includes('compact-stats') && app.includes('overview-dashboard-grid') && !app.includes('compact-admin-actions'),'Student, teacher and admin overviews must use the rewritten compact dashboard structure')
assert.ok(app.includes("title={uiText('الحصص والجلسات','Classes and sessions')}") && app.includes('<TeacherQuickActions actor={user} people={people} sessions={[session]}'),'Teacher attendance/recitation controls must be rendered on the dedicated session page')
assert.ok(app.includes('teacher-stable-link')&&app.includes("window.location.origin+'/teacher?tab=calendar'")&&app.includes('رابط داخلي يتطلب تسجيل الدخول'),'Teacher permanent link must remain an authenticated portal deep link, not a public teacher profile.');
assert.ok(app.includes('quick-session-timer')&&app.includes('Elapsed time')&&app.includes('Time to start'),'Teacher session page must show a live elapsed/countdown timer.');
assert.ok(app.includes('post.isPublished===false')&&app.includes('video.isPublished===false')&&app.includes('إرسال للمراجعة'),'New cloud social posts and videos must show a pending-review state to their owner.');
const teacherOverview=app.slice(app.indexOf("function TeacherPage"),app.indexOf("function AdminPage"))
const teacherHome=teacherOverview.slice(teacherOverview.indexOf("{tab==='home'"),teacherOverview.indexOf("{tab==='profile'"))
assert.ok(!teacherHome.includes('TeacherQuickActions') && !teacherHome.includes('quick-attendance') && !teacherHome.includes('quick-recitation'),'Teacher overview must not contain attendance or recitation forms')
const statsPosition=teacherHome.indexOf('teacher-metrics-grid'),nextItemPosition=teacherHome.indexOf('compact-focus')
assert.ok(nextItemPosition>=0 && statsPosition>nextItemPosition && !teacherHome.includes('compact-stats') && !teacherHome.includes('compact-links'),'Teacher overview must prioritize the next class before its unified metrics and avoid duplicate shortcut destinations')
assert.ok(!app.includes('className="compact-links"'),'Dashboards must not repeat destinations already present in primary role navigation')
assert.ok(styles.includes('#academy-drawer.sidebar{') && styles.includes('visibility:hidden!important') && styles.includes('#academy-drawer.sidebar.open{'),'Drawer must be hidden by default and only visible in the explicit open state')
assert.ok(styles.includes('.overview-compact') && styles.includes('@media(max-width:720px)') && styles.includes('.compact-grid{grid-template-columns:minmax(0,1fr);'),'Compact overview must collapse into a single mobile column')

assert.ok(app.includes('formatLocaleDigits(value)'),'Dashboard metrics must use the shared locale-aware number formatter')
const topbarStart=app.indexOf('<header className="app-topbar">'); const topbarEnd=app.indexOf('</header>',topbarStart); const topbar=app.slice(topbarStart,topbarEnd); assert.ok(topbar.includes('className="top-actions"')&&!/top-date|topbar-greeting|topbar-username|<time/.test(topbar),'App bar must contain profile, notifications and language only, without date/time or greeting.');
const studentPage=app.slice(app.indexOf('function StudentPage('),app.indexOf('function ClassRow('));
const studentHome=studentPage.slice(studentPage.indexOf("{tab==='home'"),studentPage.indexOf("{tab==='profile'"));
assert.ok(studentHome.length>0&&!studentHome.includes("<small>{uiText('نسبة الحضور','Attendance rate')}</small><b>{formatDigits(attendanceRate)}٪</b>")&&!studentHome.includes("<small>{uiText('الأوراد المسجلة','Recorded Wird entries')}</small><b>{formatDigits(myWirdEntries.length)}</b>"),'Student home must not repeat attendance and Wird metrics already shown in its compact summary; profile/report views may still show them.')
assert.ok(app.includes('calendar-today-btn') && app.includes('formatLocaleDigits(day,language)'),'Calendar Today control and day numbers must have consistent sizing and numeral style')
assert.ok(!app.includes('محادثة تجريبية') && !app.includes('7:2{i}'),'Chat must hide demo labels and fabricated message timestamps')
assert.ok(sync.includes('return null') && !sync.includes('تم الإرسال'),'Background sync must remain active without rendering the removed sent badge')
for(const selector of ['.calendar-today-btn','.chat-messages','.bubble','.empty','.review-item']) assert.ok(design.includes(selector),'Missing quality-pass style: '+selector)


// Full viewport alignment regression checks
assert.ok(styles.includes('Full-app mobile alignment pass'),'Global mobile alignment guard must exist');
for(const selector of ['.app-main{display:block;width:100%','.dashboard-content{display:block;width:100%','.stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))','.fb-profile{margin-inline:0}','.chat-panel{overflow:hidden}','.table-wrap,.table-responsive,.records-table-wrap']) assert.ok(styles.includes(selector),'Missing mobile alignment rule: '+selector);
assert.ok(styles.includes('max-width:100vw') && styles.includes('overflow-x:clip'),'Mobile viewport must not shift horizontally');


// Shared shell geometry regression checks: assert the final active rule set,
 // not a superseded duplicate block that used an older parent-padding strategy.
assert.ok(design.includes('The profile drawer is an overlay; the app main always spans the viewport.'),'Canonical shell geometry must be defined in the final-loaded design system');
assert.ok(design.includes('width:100%!important') && design.includes('margin:0!important'),'Desktop main area must span the viewport without reserving the overlay drawer');
assert.ok(!design.includes('margin:0 255px 0 0!important') && !design.includes('margin-right:225px!important'),'No desktop or tablet main-area gutter may be reserved for the overlay drawer');
assert.ok(design.includes('.app-shell{display:block!important;width:100%;min-width:0;padding:0!important;overflow-x:clip}'),'Mobile shell must release the sidebar reservation');
assert.ok(design.includes('margin:0!important'),'Mobile main container must not carry sidebar margins');
assert.ok(design.includes('margin-inline:auto!important'),'Dashboard content must center inside the shared main area');


// Desktop navigation, real controls, student-scoped chat and Cloudflare SPA fallback.
assert.ok(app.includes('useSearchParams()') && app.includes('drawerNav.map(({key,path,drawerLabel,DrawerIcon})=><Link key={key} to={path}') && app.includes('primaryNav.map(({path,label,Icon})=><Link key={path} to={path}'),'Dashboard tabs must use client-side routing without document reloads');
assert.ok(existsSync('public/_redirects') && readFileSync('public/_redirects','utf8').includes('/* /index.html 200'),'Cloudflare Pages must rewrite deep links and refreshes to the SPA entry');
assert.ok(app.includes("ward-chat-threads-v1") && app.includes('<AdminChatPreviewMessages messages={selectedChatMessages}/>') && adminChatPreview.includes('messages.map') && app.includes('chat-contact-picker'),'Chat must persist separate student threads and let teachers/admins select them');
assert.ok(app.includes("const tabs=['overview','academic','attendance','achievements','social']")&&app.includes('ward-profile-social-v1-')&&app.includes('publishProfilePost')&&app.includes('youtubeEmbedUrl')&&!app.includes('setLiked(value=>!value)')&&!app.includes('fb-post-actions'),'Student and teacher profiles must expose account-scoped social posts, intro video and playlist without public feed actions');
assert.ok(app.includes('aria-expanded={notificationsOpen}') && app.includes('notification-popover'),'The notification control must open a real status panel');
assert.ok(app.includes('unreadNotificationCount>0&&<i className="notification-dot"')&&internalNusukTheme.includes('.app-shell .notification-wrap .notification-dot{'),'A gold unread dot must appear only for real unread notifications, without rendering a count badge.');
assert.ok(!app.includes('42% من الخطة') && !app.includes('18 طالبًا نشطًا') && !app.includes("p.name==='يوسف محمد'?'42%':p.name==='مريم علي'?'68%':'35%'") ,'Profile and student metrics must not present invented progress values');
assert.ok(sync.includes('lastAuthError') && sync.includes('getLocalSyncStatus') && sync.includes('enqueueLocalSnapshot') && sync.includes("window.setInterval(() => { void sync() }, 15000)"),'Sync must track auth failures, queue local snapshots and retry in the background');
console.log('PASS: desktop navigation, SPA refresh, active controls, per-student chat, truthful metrics and retryable sync status are covered.');

assert.ok(app.includes('myWirdEntries.length') && app.includes("{uiText('الأوراد','Wird entries')}") && !app.includes("width:'70%'"),'Student Quran overview must show the count from saved journal entries, not hard-coded progress');
assert.ok(app.includes('myAssessments[0].note') && app.includes("myAssessments=assessments.filter(a=>a.studentId===user.id&&!isUnapprovedDemoAssessment(a))") && app.includes("myAttendance=attendance.filter(a=>a.studentId===user.id)"),'Student attendance and assessments must be scoped to their own persisted class sessions, not loose display-name matching');
console.log('PASS: Quran progress and dashboard review content are sourced from stored records.');

assert.ok(persistedState.includes("window.addEventListener('storage',onStorage)") && persistedState.includes('skipPersist.current=true'),'Local academy state must synchronize across browser tabs without creating echo writes');

assert.ok(persistedState.includes('normalizeStoredValue<T>') && persistedState.includes('filter((item):item is Record<string,unknown>'),'Persisted record collections must discard null entries and recover missing IDs.');
assert.ok(app.includes("if(!chats.some(chat=>chat.id===selectedChat))setSelectedChat(chats[0]?.id||'')"),'Admin chat selection must recover when its previously selected user no longer exists.');
assert.ok(app.includes("uploadAccountMedia('avatar'") && app.includes("loadAccountMedia('avatar')") && !app.includes('coverInput') && !app.includes('saveCover') && !app.includes('URL.createObjectURL(file)'),'Academic profile must persist and reload its avatar while removing the legacy cover editor.');
assert.ok(design.includes('prefers-reduced-motion:reduce') && design.includes(':focus-visible'),'Accessibility must include reduced-motion support and visible keyboard focus.');
console.log('PASS: malformed local records, stale chat selection, academic avatar persistence and accessibility regressions are checked.');

// Logged-out route regression: page components must not be constructed before auth is verified.
assert.ok(app.includes('function RoleRoute({user,role,booting,render}') && app.includes('if(booting)return <AcademyLoader visible={true}/>;if(!user?.id)return <Navigate to="/login" replace/>'),'Protected role routes must wait for auth restore, then redirect logged-out or invalid sessions before rendering page components.');
for(const role of ['student','teacher','admin']) assert.ok(app.includes('role="'+role+'" booting={booting} render={authenticatedUser=>'),'Each role route must share the restore gate and lazily render only after receiving an authenticated user.');
assert.ok(app.includes('chatThreads[studentChatKey]||[]') && app.includes('chatThreads[teacherChatKey]||[]'),'Student and teacher chat messages must read the exact paired thread.');
assert.ok(app.includes('sendAcademyChatMessage({studentId,teacherId,body:clean})') && app.includes('loadAcademyChatMessages(studentId,teacherId)') && app.includes('[studentChatKey]') && app.includes('[teacherChatKey]'),'Authenticated chat must load and send against the verified student/teacher pair while demo threads remain pair-keyed.');
assert.ok(!app.includes('<Protected user={user} role="teacher"><TeacherPage user={user!}') && !app.includes('<Protected user={user} role="admin"><AdminPage user={user!}'),'Teacher and admin page props must not dereference nullable auth state before route protection.');
console.log('PASS: logged-out direct routes defer all protected pages, and student chat reads/writes require a verified user ID.');

// Centralized i18n, Nusuk-inspired theme and opt-in session reminders.
const i18n=readFileSync('src/i18n.ts','utf8');
assert.ok(existsSync('src/i18n.ts') && i18n.includes("export const translations") && i18n.includes("ar: {") && i18n.includes("en: {"),'All shared-shell translations must live in one central Arabic/English dictionary.');
assert.ok(app.includes("from './i18n'") && app.includes("translate(language,key)") && languagePicker.includes("className=\"notification-popover language-popover\"") && languagePicker.includes("setLanguage('ar')") && languagePicker.includes("setLanguage('en')") && languagePicker.includes("aria-pressed={language==='ar'}") && languagePicker.includes("aria-pressed={language==='en'}"),'The app shell must use the central dictionary and expose an explicit, accessible Arabic/English language choice.');
assert.ok(app.includes("ward-account-v2:\${encodeURIComponent(user.authUserId||user.id||user.email.trim().toLowerCase())}") && /localStorage\.setItem\(\x60\$\{preferenceStorageKey\}:theme\x60/.test(app) && app.includes("document.documentElement.dataset.theme=darkMode?'dark':'light'"),'Theme selection must persist per authenticated account and update the document theme.');
assert.ok(design.includes(':root[data-theme="dark"]') && design.includes('--card-bg:#202923') && design.includes('--card-border:#35423c') && design.includes('.overview-v2'),'Dark theme and rebuilt overviews must use the unified graphite-green surface tokens.');
assert.ok(/localStorage\.setItem\(\x60\$\{preferenceStorageKey\}:reminders\x60/.test(app) && !app.includes('Notification.requestPermission()') && !app.includes('Notification.permission') && app.includes('window.setInterval(check,30000)'),'Session reminders must persist per authenticated account, remain opt-in within the app, avoid operating-system notification permission, and monitor upcoming sessions.');
assert.ok(app.includes('delta<14*60*1000||delta>15*60*1000') && app.includes('ward-session-reminder:') && app.includes("session.status==='planned'"),'Reminders must target planned sessions 15 minutes before start and avoid duplicates.');
assert.ok((app.match(/<AppShell user=\{authenticatedUser\} onLogout=\{logout\} sessions=\{sessions\} academyTimezone=\{academyTimezone\|\|sessions\.find\(session=>session\.academyTimezone\)\?\.academyTimezone\} workspaceState=\{workspaceLoadState\}/g)||[]).length===3 && app.includes('workspaceError={workspaceLoadError}') && app.includes('onRetryWorkspace={()=>setWorkspaceReloadKey(value=>value+1)}') && app.includes('<Outlet context={authenticatedUser}/></AppShell>'),'Each authenticated role must mount one persistent AppShell with academy timezone, current sessions, retryable workspace state and Outlet context.');
console.log('PASS: centralized Arabic/English shell i18n, persistent dark mode and in-app-only opt-in class reminders are covered.');




// Regression: app/sidebar alignment must follow logical direction, not a stale physical RTL offset.
assert.ok(styles.includes('.app-main{width:100%;min-width:0;max-width:none;margin-inline:0}') && !styles.includes('margin-inline-start:255px') && !styles.includes('margin-inline-start:225px') && styles.includes('inset-inline-start:0'),'The profile drawer is an overlay; desktop app content must not reserve a legacy 255px/225px rail.');
assert.ok(styles.includes('margin-inline:0!important') && styles.includes('.app-main{display:block;width:100%') && styles.includes('grid-template-columns:repeat(2,minmax(0,1fr))'),'Mobile layout must fully release the sidebar gutter and use bounded card tracks.');
assert.ok(styles.includes('.stats-grid>*,.dash-grid>*,.admin-two>*,.journal-list>*,.calendar-layout>*,.fb-body>*{width:100%;min-width:0;max-width:100%;margin-inline:0}'),'Every card grid child must be constrained to its own grid track without inherited horizontal offsets.');
assert.ok(!app.includes('active={nav.find(x=>x[0]===tab)'),'Role shell must not retain the obsolete active prop that previously broke the production build.');
console.log('PASS: logical sidebar alignment and responsive card grid regression guards.');

// Profile entrypoint and pinned chat composer regressions.
assert.ok(app.includes('className="top-avatar top-avatar-button"')&&app.includes('setMobile(value=>!value)')&&app.includes('className="side-user-details drawer-profile-link" to={`${roleHomes[user.role]}?tab=profile`}')&&!app.includes('className="top-avatar top-avatar-button" to=')&&!app.includes('<header className="app-topbar"><button className="mobile-toggle"'),'The app-bar avatar must open the drawer, and the drawer user card must navigate to the active role profile.');
assert.ok(!app.includes("['/student?tab=profile'") && !app.includes("['/teacher?tab=profile'"),'Student and teacher profile entrypoints must be consolidated into the top-bar avatar.');
assert.ok(app.includes('className="chat-workspace"') && styles.includes('.chat-workspace .chat-compose{position:fixed') && styles.includes('bottom:var(--wird-bottom-nav-height,68px)') && bottomSheetStandard.includes('body:has(details.form-disclosure[open],.lesson-bottom-sheet[open],.chat-workspace) .route-transition') && styles.includes('.chat-workspace .chat-messages{overflow-y:auto') && styles.includes('padding-bottom:calc(var(--wird-bottom-nav-height,68px) + 78px)'),'Chat composer must stay fixed above persistent navigation while messages scroll.');
console.log('PASS: role-specific profile entrypoint and bottom-pinned student/teacher chat composer are covered.');

// OS-206: real account authentication must be resolved from Supabase Auth and academy membership, never user-editable metadata.
assert.ok(sync.includes("supabase.auth.signInWithPassword")&&sync.includes("supabase.auth.getUser()")&&sync.includes("supabase.auth.signOut()"),'Real academy login, session restoration and logout must use Supabase Auth.');
assert.ok(sync.includes(".from('profiles')")&&sync.includes(".from('academy_memberships')")&&sync.includes(".eq('user_id', authUser.id)")&&sync.includes(".eq('is_active', true)"),'Authenticated accounts must resolve their own profile and active academy membership.');
assert.ok(sync.includes("membership.role === 'owner' || membership.role === 'admin'")&&sync.includes(".from(table)")&&sync.includes(".eq('membership_id', membership.id)"),'Role and stable person ID must come from trusted membership/domain rows, not client metadata.');
const authLoginIndex=app.indexOf('if(authConfigured){try{const identity=await signInAcademy(email,password)');
const localDemoLoginIndex=app.indexOf("if(demoMode&&demo&&password==='ward123')");
assert.ok(!app.includes('allowDemo={demoMode}')&&app.includes("import.meta.env.VITE_ACADEMY_QUICK_ACCESS?.trim()==='true'&&<section className=\"demo-access\"")&&app.includes('demoUsers.map(demo=>')&&app.includes('onLogin(demo)')&&!app.includes('setEmail(u.email);setPassword(')&&authLoginIndex>=0&&localDemoLoginIndex>authLoginIndex,'Login must prefer configured Supabase Auth before allowing the local demo password fallback; explicit quick-access buttons remain separate.');
assert.ok(app.includes("const authScope=demoUser?'demo':authConfigured?(user?.authUserId||user?.id||'anonymous')")&&app.includes('authConfigured&&!demoUser?')&&persistedState.includes('keyRef.current!==key')&&persistedState.includes('readStoredState(key,initialRef.current)'),'Persisted state must reload safely when the active Auth identity changes, share demo state across demo roles, and isolate real accounts.');
assert.ok(app.includes('ward-profile-v1-${role}-${userId}')&&app.includes('userId={user.id}')&&app.includes('ward-notifications-auth-${user.authUserId||user.id}')&&app.includes('ward-people-auth-${authScope}'),'Profile, notifications and app records must be partitioned by stable account identity.');
assert.ok(sync.includes('readOutbox().filter(item => item.storageKey.includes(`-auth-${activeAuthUserId}`))')&&sync.includes('البيانات القديمة محفوظة محليًا')&&!sync.includes("operation_type: 'ui_state_snapshot'"),'Legacy snapshots remain local to the active account; only typed domain operations are uploaded.');
console.log('PASS: Supabase Auth identity, active membership, role mapping and demo isolation contracts.');
 
// Owner-requested app shell and role-permission invariants.
assert.ok(app.includes('className={mobile?\'sidebar open\':\'sidebar\'}')&&app.includes('top-avatar-button')&&app.includes('aria-controls="academy-drawer"')&&app.includes("aria-label={t('common.openMenu')}")&&app.includes("onClick={()=>{setMobile(value=>!value);setNotificationsOpen(false);window.dispatchEvent(new Event('ward-close-language-picker'))}}"),'The app-bar avatar must open the left navigation drawer; the drawer state is closed by default.');
assert.ok(app.includes('className="drawer-avatar-button"')&&app.includes("loadAccountMedia('avatar')")&&app.includes("uploadAccountMedia('avatar'")&&app.includes("top-avatar top-avatar-button")&&app.includes("profilePhoto?<img src={profilePhoto}"),'The app bar and drawer must use the authenticated durable account avatar, not a name initial.');
assert.ok(app.includes('aria-controls="academy-drawer"')&&app.includes("aria-label={t('common.openMenu')}")&&app.includes("aria-label={t('common.closeMenu')}")&&app.includes("drawer-avatar-button"),'The drawer must expose accessible open/close controls and the account identity.');
assert.ok(app.includes("ward-profile-media-updated")&&app.includes("accountUserId")&&app.includes("loadAccountMedia('avatar')")&&app.includes("uploadAccountMedia('avatar'")&&app.includes("صورة الملف الشخصي")&&!app.includes("loadAccountMedia('cover')")&&!app.includes("uploadAccountMedia('cover'"),'The authenticated avatar must be shared with academic role profiles using the account identity, without the retired cover media flow.');
assert.ok(app.includes("setProfileMediaError(uiText('تعذر تغيير صورة الحساب حاليًا.") && app.includes("Profile photo is temporarily unavailable. Please try again.") && !app.includes("setProfileMediaError(error instanceof Error?error.message"),'Unavailable profile storage must show a designed localized message, never a raw backend error.');
assert.ok(styles.includes(".drawer-avatar-button img")&&styles.includes(".drawer-header")&&styles.includes(".drawer-logout")&&styles.includes(":root[data-theme=\"dark\"] #academy-drawer.sidebar"),'The drawer must have dedicated responsive profile, logout and dark-theme styling.');
assert.ok(app.includes('top-translate-toggle')&&app.includes('<Languages size={20}')&&app.includes("aria-label={unreadNotificationCount?uiText('الإشعارات غير المقروءة:"),'The app bar must expose language and notifications controls.');
assert.ok(app.includes('top-avatar-button')&&app.includes("className={mobile?'sidebar open':'sidebar'}"),'The account avatar must open the drawer, which is closed by default.');
assert.ok(!app.includes('screen-menu-toggle')&&!app.includes('top-tools-trigger')&&!app.includes('top-tools-menu'),'The shell must not add a second menu entry point.');
assert.ok(styles.includes('.sidebar{position:fixed;inset:0 auto 0 0;width:min(310px,86vw);height:100dvh;overflow-y:auto;z-index:60;transform:translateX(-110%)')&&styles.includes('.sidebar.open{transform:translateX(0)}'),'The left drawer must be hidden off-canvas and slide into view when open.');
assert.ok(app.includes('لا يتيح حساب الطالب إنشاء أو تعديل تقييم أكاديمي') && !app.includes('قيّم معلمك بعد الحصة'),'Student evaluations are read-only; only teacher assessments are accepted as academic evaluations.');


// Teacher permissions: journal review must be assigned-student scoped, and assessments must be session-linked.
assert.ok(app.includes("const myPendingWirdEntries=wirdEntries.filter(entry=>myStudents.some(student=>personReferenceMatches(entry.student,entry.studentId,student.id,'طالب',people))&&entry.v==='بانتظار تقييم المعلم'&&!isUnapprovedDemoWirdEntry(entry))"),'Teacher journal review queue must contain only real pending entries from assigned students.');
assert.ok(app.includes("sessionId:evalSession.id,sessionTitle:evalSession.title") && app.includes("evalSession.status!=='completed'") && app.includes("a.status==='present'||a.status==='late'"),'Teacher assessments must be linked to a completed session and a student marked present or late.');
assert.ok(app.includes("const evalParticipants=evalSession?sessionStudentPeople(evalSession,people):[]"),'Evaluation roster must include every student in the selected group session.');
// G1-59: student visibility and journal ownership must be based on stable identity.
// The stable ID takes precedence over a matching display name; legacy name fallback is
// only used when the row has no studentId at all.
assert.ok(app.includes("function personReferenceMatches(name:string,id:string|undefined,targetId:string,role:AcademyPerson['role'],people:AcademyPerson[]){if(id)return id===targetId||people.some(person=>person.id===id&&person.role===role&&person.authUserId===targetId);const matches=people.filter(person=>person.name===name&&person.role===role);return matches.length===1&&(matches[0].id===targetId||matches[0].authUserId===targetId)}"),'Student ownership must prefer stable person IDs and resolve their authenticated owner without falling back to display names.');
assert.ok(app.includes("const mySessions=sessions.filter(s=>personReferenceMatches(s.student,s.studentId,user.id,'طالب',people)||(s.students||[]).some((name,index)=>personReferenceMatches(name,s.studentIds?.[index],user.id,'طالب',people))).filter(s=>!isUnapprovedDemoSessionTitle(s.title))"),'Student session visibility must be restricted to the primary or group roster identity and exclude unapproved demo sessions.');
assert.ok(app.includes("const myWirdEntries=wirdEntries.filter(entry=>entry.studentId===user.id&&!isUnapprovedDemoWirdEntry(entry))"),'Student journal must be restricted to the authenticated student identity and exclude unapproved demo entries.');
assert.ok(scenario.includes("Unassigned student cannot see the scheduled session in classes or calendar")&&scenario.includes("Journal identity is keyed by studentId, not a matching display name")&&scenario.includes("g1-other-student-journal"),'G1 scenario must explicitly prove negative session and journal isolation.');
assert.ok(scenario.includes("41-g1-unassigned-")&&scenario.includes("['classes','/student?tab=classes']")&&scenario.includes("['calendar','/student?tab=calendar']")&&scenario.includes("['journal','/student?tab=journal']")&&scenario.includes("ar-light")&&scenario.includes("en-light")&&scenario.includes("en-dark")&&scenario.includes("ar-dark"),'G1 scenario must capture unassigned 390px states in Arabic/English and light/dark themes.');
console.log('PASS: G1-59 stable-ID roster and journal isolation, including negative unassigned-user evidence.');


// Recitation scoring uses the four existing 1–5 dimensions and the existing trusted operation.
assert.ok(app.includes('const canSaveRecitation=Boolean('),'Recitation scoring must be enabled only when the existing fields are valid.');
assert.ok(app.includes("enqueueAcademyOperation('recitation.submit'") && ['memorizationScore','tajweedScore','fluencyScore','focusScore'].every(field=>app.includes(field)),'Recitation UI must submit the existing four-dimension assessment model.');
assert.ok(app.includes('receipt.status===\'applied\'') && app.includes('setAssessments(rows=>[pending.assessment'),'Recitation results must be shown only after the trusted worker confirms applied.');
console.log('PASS: recitation scoring uses existing fields and persists only after an applied worker receipt.');


// No cross-teacher assessment leakage in assigned-student summaries or empty review queue.
assert.ok(app.includes("personReferenceMatches(a.student,a.studentId,p.id,'طالب',people)&&personReferenceMatches(a.teacher,a.teacherId,user.id,'معلم',people)"),'Teacher student summaries must use only assessments authored by the current teacher.');
assert.ok(app.includes("!myPendingWirdEntries.length&&<WirdEmpty title={uiText('لا توجد أوراد معلقة','No Wird entries awaiting review')}"),'Teacher empty review state must be based on the assigned-student review queue.');
assert.ok(app.includes("{tab==='postponements'&&<><PageTitle eyebrow={uiText('طلبات التأجيل','Reschedule requests')} title={uiText('طلبات تأجيل الحصص','Class reschedule requests')}") && app.includes('<TeacherPostponementTriage requests={myPostponements}') && teacherPostponementTriage.includes("visible.length?visible.map(request=>") && teacherPostponementTriage.includes("tx('لا توجد طلبات تأجيل','No reschedule requests')"),'Teacher postponements page must show a titled, localized empty state and assigned requests.');
assert.ok(app.includes("entries.length?entries.map((x,i)=>") && app.includes("'Wird journal is empty'"),'Student journal must show a designed empty state.');
assert.ok(app.includes("chats.length?<><div className=\"admin-chat-list\"") && app.includes("'No conversations yet'"),'Admin chat must show a designed empty state without rendering an empty preview panel.');
assert.ok(app.includes("{selectedChatMessages.length>0&&<><div className=\"panel admin-chat-preview\"") && app.includes("selectedChatMessages.length>0"),'Admin chat preview must remain hidden until the selected thread has actual messages.');
assert.ok(app.includes("setNotificationSyncError(uiText('تعذرت مزامنة الإشعارات حاليًا.") && !app.includes("setNotificationSyncError(error instanceof Error?error.message"),'Notification sync failures must not expose raw backend errors.');
console.log('PASS: teacher student progress and journal review empty state remain teacher-scoped.');
assert.ok(app.includes("people.length?people.map(p=><article className=\"person-profile-card person-profile-card--interactive\"") && app.includes("'No users yet'"),'Admin users must show a designed empty state.');
assert.ok(app.includes("groups.length?groups.map(g=><article className=\"group-card\"") && app.includes("'No groups yet'"),'Admin groups must show a designed empty state.');
assert.ok(app.includes("<WirdEmpty title={uiText('لا يوجد مستخدمون بعد','No users yet')}") && app.includes("<WirdEmpty title={uiText('لا توجد حلقات بعد','No groups yet')}") ,'Admin empty states must use the shared accessible WirdEmpty component rather than inline placeholder text.');


// Role navigation must expose all implemented role pages, and reminders must be stoppable.
for(const route of ["/student?tab=payments","/student?tab=certificates","/teacher?tab=student-evaluations","/teacher?tab=postponements","/admin?tab=groups","/admin?tab=calendar","/admin?tab=notifications","/admin?tab=reports","/admin?tab=payments","/admin?tab=certificates"]) assert.ok(roleNavigation.includes(route),'Missing role navigation entry: '+route);
assert.ok(/function toggleReminders\(\)\{setRemindersEnabled\(value=>\{const next=!value;try\{localStorage\.setItem\(\x60\$\{preferenceStorageKey\}:reminders\x60,next\?'enabled':'disabled'\)\}catch\{\};return next\}\)\}/.test(app) && app.includes('onClick={toggleReminders}') && app.includes('},[remindersEnabled,sessions,user.id,user.name,user.role,language,authNotifications])'),'Reminder toggle must persist the disabled state per account and stop its interval.');
console.log('PASS: all implemented role pages are reachable from the drawer and reminder stop is functional.');


// Owner visual regressions: explicit menu, fully-contained drawer, Arabic counters and stable journal dates.
assert.ok(app.includes('className="top-avatar top-avatar-button"')&&app.includes("aria-label={t('common.openMenu')}")&&app.includes('aria-controls="academy-drawer"')&&!app.includes('screen-menu-toggle')&&app.includes('<header className="app-topbar">'),'The app-bar avatar is the sole menu trigger; remove the duplicate in-content menu button.');
assert.ok(app.includes("uiText('ورد مسجل','Wird entry')")&&!app.includes('<time className="journal-date"')&&app.includes('const today=academyTodayKey(academyTimezone)')&&app.includes('d:today'),'Journal history hides raw date strings and stores the academy-local ISO day, never the viewer-local date.');
assert.ok(app.includes('formatLocaleDigits(people.length)') && app.includes('className="pending-count"') && app.includes('{formatPendingCount(count)}') && !app.includes("count===0?'—':formatPendingCount(count)"),'Teacher/admin pending counts must render the Arabic zero as plain text, never a dash or special badge.');
assert.ok(styles.includes('width:min(270px,calc(100vw - 20px))') && styles.includes('transform:translate3d(0,0,0)!important'),'Open mobile drawer must be width-constrained and anchored fully inside the viewport.');
assert.ok(app.includes("s.groupId===groupId&&s.status!=='completed'&&s.status!=='cancelled'?{...s,meetingUrl:url}:s"),'Group Zoom updates must preserve completed and cancelled session history.');
assert.ok(app.includes("status:'unpaid',method:'',reference:''") && app.includes('رفض الإثبات وإعادة الإرسال'),'Admins must be able to reject a payment proof and return the invoice to unpaid for correction.');
assert.ok(app.includes("sessions.filter(s=>s.status==='completed')")&&app.includes('attendance.filter(a=>localIds.has(a.sessionId))'),'Operational reports must count only completed-session attendance, not future/cancelled sessions.');
assert.ok(app.includes("i.status==='unpaid'||i.status==='pending'"),'Outstanding report totals must include only unpaid or pending invoices.');
console.log('PASS: explicit menu, contained drawer, Arabic zero, journal dates, historical Zoom, payment rejection and report accuracy.');


// Session scheduling rejects past times and duration overlaps for either teacher or student.
assert.ok(appAndSession.includes('function hasScheduleConflict(sessions:SessionRecord[]') && appAndSession.includes('start<existingEnd&&existingStart<end'),'Session scheduling must detect overlapping time ranges, not only identical start times.');
assert.ok(app.includes('لا يمكن إنشاء حصة في موعد سابق أو بدأ بالفعل.') && app.includes('أحد الطلاب المختارين'),'Session creation must reject past times and student as well as teacher conflicts.');
console.log('PASS: past-session and overlapping teacher/student schedule validation.');


// Admin approval must reject stale, past or overlapping postponement targets.
assert.ok(app.includes("session.status!=='planned'") && app.includes('الموعد البديل يجب أن يكون في المستقبل.') && app.includes('hasScheduleConflict(sessions,{teacher:session.teacher,teacherId:session.teacherId,students,studentIds:session.studentIds,date:request.proposedDate,time:request.proposedTime,duration:session.duration,academyTimezone:session.academyTimezone},session.id)'),'Postponement approval must validate the target session, future academy-local time and teacher/student schedule conflicts.');
assert.ok(app.includes('postponementError&&<small className="form-hint" role="alert">{postponementError}</small>'),'Admin must see why a postponement could not be approved.');
console.log('PASS: postponement approval blocks stale, past and conflicting target times.');


// Recurring group creation must not silently omit conflicts, duplicate names or create past occurrences.
assert.ok(app.includes('اسم الحلقة مستخدم بالفعل؛ اختر اسمًا مختلفًا.') && app.includes('لم يتم إنشاء الحلقة أو أي حصة منها.'),'Group creation must reject duplicate names and report conflicts instead of silently skipping dates.');
assert.ok(app.includes("const academyToday=academyTodayKey(timezone)") && app.includes('new Date(Date.UTC(academyYear,academyMonth-1,academyDay+offset,12))') && app.includes('academyDateTimeEpoch(date,group.time,timezone)<=Date.now()') && app.includes('!generated.length'),'Group recurrence must iterate academy-local dates, skip past occurrences and refuse empty schedules.');
assert.ok(app.includes("groupStudentIds.map(id=>people.find(person=>person.id===id&&person.role==='طالب'))")&&app.includes("teacherId:teacher.id")&&app.includes("studentIds:students.map(person=>person.id)"),'Group creation must resolve the selected teacher and students by stable IDs.');
console.log('PASS: group recurrence validates roster, duplicate names, future dates and all-or-nothing conflicts.');


// Identity creation rejects duplicate normalized Egyptian phone numbers as well as emails.
assert.ok(app.includes("p.phone&&p.phone.replace(/\\D/g,'')===normalizedPhone") && app.includes('رقم الهاتف مستخدم بالفعل في حساب آخر.'),'Admin account creation must prevent duplicate phone identities.');
console.log('PASS: duplicate phone identity guard.');


// Student postponement requests reject duplicates, past targets and known schedule conflicts.
assert.ok(app.includes("r.sessionId===session.id&&r.status==='pending'") && app.includes('اختر موعدًا بديلًا في المستقبل.') && app.includes('الموعد البديل يتعارض مع حصة أخرى لك أو للمعلم.'),'Student postponement submission must reject duplicate pending requests, past dates and conflicting replacement slots.');
assert.ok(app.includes('requestError&&<small className="form-hint" role="alert">{requestError}</small>'),'Student must receive an actionable reason when a postponement request is blocked.');
console.log('PASS: student postponement request validation.');

// Session lifecycle handlers and controls enforce real schedule windows.
assert.ok(appAndSession.includes('function canStartSession(session')&&appAndSession.includes('function canFinishSession(session')&&appAndSession.includes('function canMarkAttendance(session'),'Session start, finish and attendance require time-window helpers.');
assert.ok(app.includes("status==='completed'&&!canFinishSession(session)")&&app.includes('!canMarkAttendance(session)'),'Lifecycle handlers must reject out-of-window transitions.');
assert.ok(app.includes('disabled={!canStartSession(session)}')&&/disabled=\{!attendanceStatus\|\|!canMarkAttendance\(session\)(\|\|attendanceSaving)?\}/.test(app),'Time-gated controls must be disabled outside their allowed window.');
console.log('PASS: session lifecycle time-window enforcement.');
// Profile edits survive navigation and reload in this browser; cover uploads remain temporary.
assert.ok(app.includes('ward-profile-v1-${role}-${userId}')&&app.includes('setProfile(current=>({...current,name:value}))')&&app.includes('setProfile(current=>({...current,bio:value}))'),'Profile name and bio must persist in per-role local profile storage.');
console.log('PASS: profile text persistence.');
// Certificates require evidence and print only the certificate artifact.
assert.ok(app.includes('eligibleSessions.length>=1&&eligibleAssessments.length>=1')&&app.includes('لا يمكن إصدار الشهادة قبل إكمال حصة واحدة على الأقل'),'Certificate issuance must require a completed session and linked teacher assessment.');
assert.ok(styles.includes('@media print')&&styles.includes('.certificate-card,.certificate-card *{visibility:visible!important}'),'Print stylesheet must isolate certificate content from the rest of the app.');
console.log('PASS: certificate criteria and isolated print layout.');

// Group capacity is explicit and enforced before generating any recurring sessions.
assert.ok(app.includes('capacity?:number')&&app.includes('students.length>Number(groupCapacity)')&&app.includes('سعة الحلقة المحددة'),'Group creation must enforce its declared capacity after ID-based roster resolution.');
assert.ok(app.includes('value={groupTeacherId}')&&app.includes('value={groupStudentIds}')&&app.includes('value={sessionStudentId}')&&app.includes('value={sessionTeacherId}'),'Admin roster selectors must submit stable IDs, not display names.');
assert.ok(appAndSession.includes('sameTeacher=candidate.teacherId&&existing.teacherId?candidate.teacherId===existing.teacherId')&&appAndSession.includes('candidate.studentIds.some(id=>assignedIds.includes(id))'),'Schedule conflict checks must compare stable teacher/student IDs when available.');
// Chat messages carry their actual sender and direction is based on role, not message index.
assert.ok(app.includes('function encodeChatMessage(role:')&&app.includes('function decodeChatMessage(raw:string)')&&app.includes('data-sender-role={item.role}'),'Chat messages must persist sender identity and role metadata.');
assert.ok(app.includes('item.role===senderRole?\'mine\':\'\'' )&&!app.includes("i%2===0?'bubble mine':'bubble'"),'Chat bubble direction must follow sender role, not alternating order.');
// Profile changes survive component unmount/remount.
assert.ok(app.includes('ward-profile-v1-${role}-${userId}'),'Profile text is persisted in local storage per account/role.');
console.log('PASS: group capacity, chat sender identity and profile persistence.');

assert.ok(app.includes("people.find(p=>p.email===email.trim()&&p.active!==false)")&&app.includes("item.id===p.id?{...item,active:item.active===false}:item"),'Disabled local accounts must be blocked from login and admin must be able to re-enable them.');
console.log('PASS: local account disable/enable guard.');

assert.ok(!app.includes('الاسم مستخدم بالفعل في حساب آخر؛ اختر اسمًا مميزًا لتجنب خلط السجلات.')&&app.includes('created.personId')&&app.includes('createAcademyMember'),'Duplicate display names are allowed; each invited person must be stored under the server-issued stable person ID.');
assert.ok(sync.includes("functions.invoke('admin-create-member'")&&inviteFunction.includes('auth.admin.inviteUserByEmail')&&inviteFunction.includes('auth.getUser()')&&inviteFunction.includes('callerMembership.role')&&inviteFunction.includes('created_by: callerId'),'Admin invitations must use a server-side Auth invite after verifying the caller is an active academy owner/admin.');
assert.ok(inviteFunction.includes('SUPABASE_SERVICE_ROLE_KEY')&&inviteFunction.includes('SUPABASE_SECRET_KEY')&&!app.includes('SUPABASE_SERVICE_ROLE_KEY'),'Secret Auth administration credentials must exist only in the Edge Function, never in browser code.');
assert.ok(appAndSession.includes("function canJoinSession(session")&&appAndSession.includes('15*60*1000'),'Zoom links must be gated by the 15-minute pre-session window.');
console.log('PASS: duplicate-name prevention and Zoom time window guards.');

assert.ok(app.includes("dueDate<dateKey(new Date())")&&app.includes("(i.studentId?i.studentId===studentId:i.student===student)&&i.status!=='paid'&&i.amount===value&&i.dueDate===dueDate"),'Invoice creation must reject past due dates and duplicate unpaid invoices.');
console.log('PASS: invoice due-date and duplicate checks.');

assert.ok(!app.includes("['الإجازة','رواية حفص عن عاصم']")&&!app.includes("['الانضمام','ديسمبر 2026']")&&app.includes("uiText('الطلاب المسندون','Assigned students')"),'Profiles must not fabricate unverified qualifications, enrollment dates or levels.');
assert.ok(app.includes("role:'student'|'teacher'|'admin'")&&app.includes('AcademicProfile role="admin"'),'Student, teacher and admin profiles must share the role-aware social profile surface.');
console.log('PASS: profile facts are limited to verified live metrics.');
assert.ok(app.includes("uiText('المستوى الأول','Level 1')")===false&&!app.includes('معلّم معتمد داخل الأكاديمية')&&!app.includes('Certified academy teacher'),'Profile must not claim an unverified level or certification.');
assert.ok(app.includes("uiText('حفظ التعديلات','Save changes')")&&app.includes("uiText('السجل الأكاديمي','Academic record')")&&app.includes("uiText('الطلاب المسندون','Assigned students')"),'Academic profile controls and teacher metrics must be localized in English.');
console.log('PASS: profile claims and visible controls are safe and bilingual.');

assert.ok(persistedState.includes("new CustomEvent('ward-local-state',{detail:{key,value}})")&&persistedState.includes("window.addEventListener('ward-local-state',onLocalState)"),'Shared local domains must synchronize across components in the same tab, including notifications and profile state.');
console.log('PASS: same-tab shared state synchronization.');


// Visual regressions requested for the current PR review.
assert.ok(app.includes("function normalizeVerseRange(value:string,language:'ar'|'en'='ar')")&&app.includes('onChange={e=>setRange(normalizeVerseRange(e.target.value,readLanguage()))}')&&app.includes('{normalizeVerseRange(x.r,readLanguage())}')&&app.includes('normalizeJournalText(x.h,readLanguage())||'),'Student journal input, cards and homework normalize reversed ranges and Arabic-Indic digits.');
assert.ok(app.includes("uiText('ورد مسجل','Wird entry')")&&!app.includes('<time className="journal-date"'),'Journal history hides raw timestamps and shows a localized entry label.');
assert.ok(app.includes('<ScoreValue value={n}/>'),'Teacher assessment form options display clear 5/5 score fractions.');
assert.ok(app.includes('className="person-email" dir="ltr"')&&styles.includes('text-overflow:ellipsis'),'Admin account emails remain LTR, single-line and safely truncated.');
assert.ok(app.includes('role="switch" aria-checked={darkMode}')&&app.includes('className={`theme-switch ${darkMode?\'is-on\':\'\'}`}')&&styles.includes('.theme-switch.is-on'),'Dark mode uses a clear accessible switch.');
console.log('PASS: journal range/date, clear 5/5 assessment scores, admin identity rows and dark-mode switch.');


// Root-cause regressions: zero must use the inherited Arabic UI font; RTL verse/date content is explicitly bidi-isolated; admin user rows use a narrow-screen grid.
assert.ok(app.includes("function formatPendingCount(value:number){return formatLocaleDigits(value)}")&&styles.includes('.compact-stats .pending-count{font-family:Amiri,serif!important'),'The accessible pending-zero label must remain an Arabic-Indic numeral.');
assert.ok(app.includes("uiText('ورد مسجل','Wird entry')")&&app.includes("return language==='en'?new Intl.DateTimeFormat('en-US'")&&app.includes('formatDigits(String(day).padStart(2,\'0\'))'),'Journal entries use a localized label; raw date output is not rendered.');
assert.ok(app.includes('<bdi className="verse-range" dir="ltr">{normalizeVerseRange(x.r,readLanguage())}</bdi>')&&app.includes('من ${formatDigits(Math.min(first,last))} إلى ${formatDigits(Math.max(first,last))}')&&styles.includes('.journal-card h3 small .verse-range{direction:ltr;unicode-bidi:isolate'),'Verse ranges must be sorted and isolated from RTL text.');
assert.ok(styles.includes('grid-template-columns:36px minmax(0,1fr) auto')&&styles.includes('.person-row .person-main b')&&styles.includes('.person-row .person-main .person-email')&&styles.includes('.person-row>.person-actions')&&app.includes('function personInitial(name:string)')&&app.includes('{personInitial(p.name)}')&&styles.includes('overflow-wrap:break-word'),'Admin mobile account rows must use a stable grid and prevent vertical character wrapping.');

// Stable identity relationships: legacy names resolve only when unique; all migrated records carry person IDs.
assert.ok(app.includes("function uniquePersonId(name:string,role:AcademyPerson['role'],people:AcademyPerson[]){const matches=people.filter(person=>person.name===name&&person.role===role);return matches.length===1?matches[0].id:undefined}"),'Legacy name migration must refuse ambiguous duplicate names rather than guessing an account ID.');
assert.ok(app.includes('function personReferenceMatches(name:string,id:string|undefined,targetId:string,role:AcademyPerson[\'role\'],people:AcademyPerson[])')&&app.includes('if(id)return id===targetId||people.some(person=>person.id===id&&person.role===role&&person.authUserId===targetId)')&&app.includes('matches.length===1'),'Identity checks must prefer stable person IDs, map their authenticated owners, and keep legacy name fallback unambiguous.');
for(const field of ['studentId?:string','studentIds?:string[]','teacherId?:string']) assert.ok(app.includes(field),'Missing stable relationship field '+field);
assert.ok(app.includes('setSessions(rows=>{const next=rows.map(row=>{const names=row.students?.length?row.students:[row.student]')&&app.includes('setGroups(rows=>{const next=rows.map(row=>{const ids=row.students.map(name=>uniquePersonId(name,\'طالب\',people))')&&app.includes('setAssessments(rows=>{const next=migrate(rows)'),'Sessions, groups and assessments must migrate legacy display-name relations to IDs.');
assert.ok(app.includes("personReferenceMatches(s.student,s.studentId,user.id,'طالب',people)")&&app.includes("personReferenceMatches(s.teacher,s.teacherId,user.id,'معلم',people)")&&app.includes("entry.studentId===user.id"),'Student and teacher record visibility must compare stable person IDs.');
console.log('PASS: stable person IDs, safe unique-name migration and ID-scoped student/teacher records.');

assert.ok(scenario.includes("const expectedPendingCount=label==='Admin overview'?'١':'٠'")&&scenario.includes("numeralAudit.pending!==expectedPendingCount")&&scenario.includes("expectedPendingCount==='٠'")&&scenario.includes("numeralAudit.zeroContent!=='none'"),'The actual teacher/admin 390px overview labels must assert fixture-matched Arabic pending counts and zero styling only when the count is zero.');
console.log('PASS: teacher/admin overview non-circular zero-state visual assertions are active for the real scenario labels.');

assert.ok(app.includes("type AcademyInvoice = {id:string;student:string;studentId?:string;")&&app.includes("type AcademyCertificate = {id:string;student:string;studentId?:string;"),'Invoices and certificates must carry stable student IDs.');
assert.ok(app.includes("const mine=invoices.filter(i=>i.studentId?i.studentId===studentId:uniquePersonId(i.student,'طالب',people)===studentId)")&&app.includes("const mine=certificates.filter(c=>c.studentId?c.studentId===studentId:uniquePersonId(c.student,'طالب',people)===studentId"),'Student finance and certificates must be scoped by ID, with only unambiguous legacy-name fallback.');
assert.ok(app.includes("studentId,amount:value,dueDate,currency:currency.trim().toUpperCase(),status:'unpaid'")&&app.includes("studentId,issuedAt:dateKey(new Date())"),'New invoices must persist the selected student ID and explicitly selected currency; certificates must persist student ID.');
assert.ok(app.includes("const eligibleAssessments=assessments.filter(a=>personReferenceMatches(a.student,a.studentId,studentId,'طالب',people)")&&app.includes("const eligibleSessions=sessions.filter(s=>s.status==='completed'&&personReferenceMatches(s.student,s.studentId,studentId,'طالب',people)"),'Certificate eligibility must match the same student ID and completed-session IDs.');
assert.ok(app.includes("function NumericValue")&&app.includes("function DateValue")&&app.includes("numeric-ltr ${className}"),'Numeric and date values must use isolated reusable components.');
assert.ok(scenario.includes("numeralAudit.pending!==expectedPendingCount")&&scenario.includes("expectedPendingCount==='٠'")&&scenario.includes("numeralAudit.zeroContent!=='none'"),'390px scenarios must match role-specific pending fixture counts and reject badge-style zero counters.');
assert.ok(scenario.includes("assessment-scores .score-value")&&scenario.includes("date-value"),'390px scenarios must inspect score fractions and date ordering.');
console.log('PASS: finance/certificate stable IDs, isolated numeric values and consistent card date visual guards.');

assert.ok(app.includes("student:attendee.name,studentId:attendee.id,status:attendanceStatus")&&app.includes("const canSaveRecitation=Boolean(")&&app.includes("enqueueAcademyOperation('recitation.submit'"),'Teacher attendance must retain the selected participant ID; recitation submission must use the enabled existing assessment operation.');
assert.ok(app.includes("const selectedStudent=evalParticipants.find(person=>person.id===evalStudentId)")&&app.includes("studentId:selectedStudent.id"),'Teacher assessment must bind the chosen roster person by stable ID.');
assert.ok(app.includes("personReferenceMatches(item.student,item.studentId,student.id,'طالب',people)"),'Teacher approve/reject actions must not fall back to ambiguous display-name matching.');
assert.ok(app.includes("function sessionStudentPeople(session:SessionRecord,people:AcademyPerson[])"),'Group participant resolution must preserve IDs and refuse ambiguous legacy names.');
console.log('PASS: teacher attendance, recitation, assessment and journal moderation use stable student IDs.');

assert.ok(app.includes("const months:Record<string,number>={'يناير':1,'فبراير':2,'مارس':3")&&app.includes("else if(arabic&&months[arabic[2]])"),'Legacy Arabic month-name dates must normalize to the same dd/mm/yyyy format as ISO and numeric dates.');

assert.ok(app.includes('className="pending-count"')&&app.includes('{formatPendingCount(count)}')&&!app.includes("count===0?'—':formatPendingCount(count)"),'Zero postponement counts must render Arabic ٠ instead of a dash.');
assert.ok(styles.includes('.compact-stats .pending-count{')&&styles.includes('font-family:"Noto Naskh Arabic",Amiri,serif!important')&&styles.includes('border-radius:0!important')&&!styles.includes('.pending-count.pending-zero::after'),'Zero postponement count must be plain text without circular badge styling.');
assert.ok(styles.includes('.compact-stats .pending-count{')&&styles.includes('font-family:"Noto Naskh Arabic",Amiri,serif!important')&&styles.includes('border-radius:0!important')&&!styles.includes('.pending-count.pending-zero::after'),'Pending zero must not draw a circular badge; numeric score glyphs retain their bundled font.');

assert.ok(app.includes('function formatScoreDigits(value:number|string)')&&app.includes('function ScoreValue({value}:{value:number|string})')&&app.includes('formatScoreDigits(value)}/5')&&app.includes('data-digit-locale="western" className="score-value"')&&styles.includes('.score-value')&&styles.includes('font-family:"DejaVu Sans",Arial,sans-serif!important'),'Assessment score fractions must use visually distinct 1–5/5 glyphs, not Arabic ٥ that resembles a hollow zero.');

// OS-206 role-level authorization: tenant membership alone must never authorize access to another student's objects.
for (const token of ['private.is_student_self','private.is_guardian_linked','private.is_teacher_assigned','private.can_read_student','scoped read invoices','scoped read payments','scoped read messages','assigned teachers record attendance','students and guardians request postponements','prevent_sensitive_row_reassignment']) assert.ok(rlsMigration.includes(token),`Missing RLS security control: ${token}`)
for (const token of ['pg_policies','scoped read students','scoped read sessions','scoped read attendance','Missing guardian relationship predicate']) assert.ok(rlsContract.includes(token),`Missing RLS regression assertion: ${token}`)
assert.ok(styles.includes('.compact-stats .pending-count{')&&styles.includes('font-family:"Noto Naskh Arabic",Amiri,serif!important')&&styles.includes('border-radius:0!important')&&!styles.includes('.pending-count.pending-zero::after'),'Zero postponement count must be plain Arabic text, not a decorative ring.');
console.log('PASS: OS-206 role-scoped RLS migration contract and non-circular zero-state rendering.');

assert.ok(!app.includes("guardian")&&!app.includes('ولي أمر')&&!app.includes('وليّ الأمر'),'Retired guardian role must not remain in the app bundle.');
assert.ok(sync.includes("role: 'student' | 'teacher' | 'admin'")&&!sync.includes('guardian_student_roster')&&!sync.includes("role === 'guardian'"),'Retired guardian role must be rejected at authenticated identity resolution.');



// OS profile media: private per-user Storage object path, persisted profile references, and no browser-local avatar source.
assert.ok(sync.includes("uploadAccountMedia")&&sync.includes("loadAccountMedia"),'Profile media must use authenticated Supabase Storage helpers.');
assert.ok(sync.includes(".from('profile-media')")&&sync.includes("createSignedUrl")&&sync.includes("auth.getUser()"),'Profile media must be private and loaded through an authenticated signed URL.');
assert.ok(sync.includes("avatar_path")&&sync.includes("cover_path")&&profileMediaValidation.includes("3 * 1024 * 1024"),'Profile media must persist avatar and cover object paths and enforce a size bound.');
assert.ok(app.includes("ward-profile-media-updated")&&app.includes("uploadAccountMedia('avatar'")&&app.includes("detail?.userId!==accountUserId||detail.kind!=='avatar'")&&app.includes("setProfilePhoto(detail.url)")&&app.includes("detail.kind==='avatar')setAdminProfilePhoto(detail.url)")&&!app.includes("uploadAccountMedia('cover'"),'Uploaded avatar must propagate from profile to the app shell and admin profile views without the retired cover editor.');
assert.ok(schema.includes("cover_path text")&&schema.includes("profile-media"),'Database schema must include profile cover path and private media bucket policy setup.');
assert.ok(scenario.includes("Original pre-PR2 app bar structure is restored")&&scenario.includes("appbar-teacher-390px.png")&&liveRoleMatrix.includes("['student', 'teacher', 'admin']")&&liveRoleMatrix.includes("name: 'mobile-390'")&&liveRoleMatrix.includes(".top-avatar-button")&&app.includes('drawer-profile-link')&&app.includes('roleHomes[user.role]'),'Teacher scenario captures the original-header sample; the live role matrix covers all three roles at 390px, and the avatar drawer links to the active role profile.');

assert.ok(app.includes('tab===\'profile\'&&<AcademicProfile role="admin"')&&app.includes('initialName={displayAccountName(user)}')&&app.includes('accountUserId={user.authUserId||user.id}'),'The admin avatar route must resolve to a real admin profile page with owner-scoped social data.');
assert.ok(scenario.includes("top-avatar-button")&&scenario.includes("drawerBounds.left < -1")&&liveRoleMatrix.includes("await page.locator('.top-avatar-button').click()")&&liveRoleMatrix.includes("#academy-drawer.sidebar.open")&&app.includes('drawer-profile-link')&&app.includes('roleHomes[user.role]'),'Teacher scenario checks avatar/drawer geometry; the three-role live matrix opens the drawer, and the active-role profile destination is bound in the app shell.');


// Group 7 / reports: authenticated report cards must read normalized academy tables, not local arrays.
const reportService=readFileSync('src/lib/sync.tsx','utf8');
const reportMigration=readFileSync('../../supabase/migrations/20261216020000_os220_221_report_provenance.sql','utf8');
assert.ok(reportService.includes('loadAcademyReports')&&reportService.includes("rpc('academy_report_snapshot'")&&reportService.includes("from('invoices')")&&reportService.includes("from('payments')")&&reportMigration.includes('quran_academy.academy_report_snapshot')&&reportMigration.includes('quran_academy.sessions')&&reportMigration.includes('quran_academy.attendance')&&reportMigration.includes('quran_academy.recitation_assessments'),'Cloud reports must aggregate normalized academy tables through the authorized report snapshot RPC.');
assert.ok(app.includes('loadAcademyReports()')&&app.includes('المصدر السحابي غير متاح')&&app.includes('سجلات الأكاديمية السحابية الموثقة')&&app.includes('ملخص محلي على هذا الجهاز، وليس تقريرًا سحابيًا.'),'Authenticated reports must distinguish verified cloud data from device-local demo data and never silently fall back when cloud loading fails.');


assert.ok(app.includes("catch{setError(uiText('تعذر إرسال إثبات الدفع حاليًا.")&&app.includes("catch{setPersonError(uiText('تعذر إنشاء الحساب حاليًا."),'Payment submission and account creation must use localized safe error messages.');
assert.ok(app.includes("setPersonError(uiText('تعذر إنشاء الحساب حاليًا.")&&!app.includes("setPersonError(error instanceof Error?error.message"),'Account creation must never expose raw backend errors.');
assert.ok(app.includes("className=\"feature-coming-soon\"")&&app.includes("uiText('قريبًا','Coming soon')")&&styles.includes('.feature-coming-soon{'),'Unavailable direct payment must use a designed Coming soon status while preserving manual transfer proof.');
assert.ok(!app.includes("https://www.youtube.com/watch?v=IDvV7Tvt8gM")&&!app.includes("HLirYaLS8bo"),'Demo profile playlist must not seed unverified or unavailable YouTube videos; only owner-provided verified media may appear.');

assert.ok(app.indexOf('className="top-actions"')<app.indexOf('className="top-avatar top-avatar-button"')&&app.indexOf('className="top-avatar top-avatar-button"')<app.indexOf('className="notification-wrap"')&&app.indexOf('className="notification-wrap"')<app.indexOf('className="top-translate-toggle"'),'The app bar actions must stay ordered profile photo, notifications, then language.');

// Owner UX directive: every screen form is a closed-by-default disclosure.
assert.ok((app.match(/<details className="form-disclosure"(?: data-os223-presentation="sheet")?><summary>[^<]+<\/summary><form/g)||[]).length>=5&&app.includes('assessment-sheet-form" data-os223-force-sheet="true"')&&app.includes("uiText('تقييم طالب','Assess student')")&&!app.includes('assessment-editor-page')&&plansAdmin.includes('className="form-disclosure plan-editor-page"')&&!plansAdmin.includes('data-os223-force-sheet="true"')&&!app.includes('إظهار النموذج')&&app.includes('<form className="login-card" onSubmit={submit}>')&&app.includes('<form className="chat-compose"')&&styles.includes('.form-disclosure>summary')&&bottomSheetStandard.includes('body:has(details.form-disclosure[open][data-os223-presentation="page"]) .mobile-bottom-nav'),'Named forms stay closed by default; teacher assessment uses a Bottom Sheet and dense admin plan editing uses a full page, teacher availability remains a dedicated page, and login/chat stay open.');
assert.ok((app.match(/overview-dashboard-grid/g)||[]).length>=2&&styles.includes('.overview-compact')&&app.includes('admin-next-session')&&app.includes('<Button onClick={()=>setTab(\'people\')}>')&&app.includes('compact-stats'),'Student and teacher retain dashboard metric grids while the admin overview uses a compact next-class-first layout with one primary action.');
assert.ok(!app.includes('overview-profile-card')&&app.includes('drawer-profile-link')&&app.includes('roleHomes[user.role]}?tab=profile'),'Duplicate general-information cards are removed; the drawer identity card is the profile entrypoint.');
assert.ok(app.includes('person-profile-card')&&app.includes('student-profile-card')&&styles.includes('.person-profile-summary{width:100%')&&app.includes('person-profile-actions-disclosure')&&styles.includes('.student-profile-summary{width:100%'),'Teacher and admin member cards must provide direct profile entry while keeping separate account actions.');
assert.ok(app.includes('onClick={()=>setSelectedPerson(p)}')&&app.includes('AcademicProfile role={selectedPerson.role===')&&!app.includes('StudentProfileView'),'Admin member cards open the real profile directly; the intermediate page is removed.');

// Group 5 / notifications: authenticated inbox, recipient mapping, composer and read receipts.
const notificationService=readFileSync('src/lib/sync.tsx','utf8');
assert.ok(notificationService.includes('loadAcademyNotifications')&&notificationService.includes('sendAcademyNotification')&&notificationService.includes('markAcademyNotificationRead'),'Notification persistence must expose authenticated load, send and read receipt services.');
assert.ok(app.includes('loadAcademyNotifications(user.id)')&&app.includes('sendAcademyNotification({recipientEmail:')&&app.includes('markAcademyNotificationRead(id)')&&app.includes('ward-notifications-updated'),'The app shell, admin composer and inbox must use durable notification services for authenticated accounts.');
const notificationRecipient=readFileSync('src/lib/notification-badge.ts','utf8');
assert.ok(app.includes('filterNotificationsForAccount(notifications,user)')&&notificationRecipient.includes('recipientEmail.trim().toLowerCase()===user.email.trim().toLowerCase()'),'Direct notification delivery and unread badges must share the authenticated account recipient predicate.');

// OS-207 typed outbox contract; existing finance and owner UI assertions remain intact.
const os207Sync=readFileSync('src/lib/sync.tsx','utf8');
const os207Ops=readFileSync('src/lib/operations.js','utf8');
// Sync truth: an empty local queue is idle, never proof that domain data is globally synchronized.
assert.ok(os207Sync.includes("state: 'idle'")&&os207Sync.includes('لا توجد عمليات معلقة')&&os207Sync.includes('هذا لا يؤكد أن كل بيانات الأكاديمية متزامنة'),'An empty outbox must report idle without claiming whole-academy synchronization.');
assert.ok(os207Sync.includes('const hadOwnedOperations = owned.length > 0')&&os207Sync.includes("hadOwnedOperations\n      ? { state: 'synced'"),'The synced state is only available after at least one owned operation was confirmed applied.');
assert.ok(os207Sync.includes('التخزين المحلي يظل نسخة على هذا الجهاز وليس دليلًا على اكتمال المزامنة'),'Legacy local snapshots must be described as device-local cache, not cloud sync.');

assert.ok(os207Sync.includes('enqueueAcademyOperation')&&os207Sync.includes('status')&&os207Sync.includes('applied'),'OS-207 typed outbox must enqueue and wait for server-applied status.');
assert.ok(os207Ops.includes('session.schedule')&&os207Ops.includes('attendance.mark')&&os207Ops.includes('recitation.submit'),'OS-207 must expose the three typed Quran Academy operation types.');
assert.ok(os207Sync.includes('claim_offline_operations')||os207Sync.includes('offline_operations'),'OS-207 must target the protected server queue.');

assert.ok(styles.includes('#academy-drawer.sidebar{')&&styles.includes('right:0!important;left:auto!important')&&styles.includes('transform:translate3d(110%,0,0)!important'),'RTL drawer is anchored within the viewport.');
assert.ok(styles.includes('.app-topbar>.top-actions{direction:ltr!important;flex-direction:row!important}')&&app.includes('className="top-avatar top-avatar-button"')&&app.includes('className="notification-wrap"')&&app.includes('className="top-translate-toggle"'),'Top actions are profile, notifications, language.');
console.log('PASS: owner drawer containment and left-to-right appbar action order.');

 // Demo fixtures require an explicit build-time opt-in, even when real academy auth is configured.
 assert.ok(sync.includes('export function isAcademyDemoMode()')&&sync.includes("return import.meta.env.VITE_ACADEMY_DEMO_MODE?.trim() === 'true'"),'Demo mode must require an explicit build-time opt-in.');
 assert.ok(app.includes('const demoMode=isAcademyDemoMode()')&&app.includes("const demoUser=Boolean(demoMode&&isLocalDemoUser(user))")&&app.includes("function isLocalDemoUser(user:User|null|undefined):boolean")&&!app.includes('allowDemo={demoMode}'),'Only the explicit local demo identity may activate internal fixtures; no demo chooser is passed to login UI.');
 assert.ok(app.includes("import('./lib/academy-demo-data')")&&academyDemoData.includes('export const initialPeople:')&&academyDemoData.includes('export const initialSessions:')&&academyDemoData.includes('export const initialGroups:')&&academyDemoData.includes('export const initialAttendance:')&&academyDemoData.includes('export const initialAssessments:')&&academyDemoData.includes('export const initialTeacherReviews:')&&academyDemoData.includes('export const initialWirdEntries:'),'Demo fixtures must remain complete but load from a separate lazy module after quick login.');
 assert.ok(app.includes("const authScope=demoUser?'demo'")&&app.includes('authConfigured&&!demoUser?'),'Demo state must be shared across demo roles and isolated from authenticated account storage.');
 assert.ok(app.includes('setSessions(rows=>rows.length?rows:data.initialSessions)')&&app.includes('setAssessments(rows=>rows.length?rows:data.initialAssessments)')&&app.includes('const seeded=data.loadInitialChatThreads()'),'Existing empty demo caches must be hydrated from the lazy fixture module instead of remaining blank.');
 assert.ok(academyDemoData.includes('seedDate(-7)')&&academyDemoData.includes('seedTimestamp(-7')&&academyDemoData.includes('seedDate(1)'),'Demo attendance, journal and assessment dates must remain relative to the runtime Cairo date across past and future records.');
 assert.ok(!app.includes('enqueueLocalSnapshot(key,value)'),'Whole-state local snapshots must not be queued as domain synchronization.');
assert.ok(appAndSession.includes("function safeSessionText(value:unknown,fallback:string)")&&appAndSession.includes("function safeSessionTime(time:unknown,duration:unknown,missingTime:string,missingDuration:string,minuteLabel:string)")&&appAndSession.includes("function safeSessionDay(date:unknown,fallback:string)")&&app.includes("safeSessionDay(s.date,uiText('التاريخ غير محدد','Date not set'))")&&app.includes("safeSessionTime(s.time,s.duration,uiText('الوقت غير محدد','Time not set'),uiText('المدة غير محددة','Duration not set'),uiText('دقيقة','min'))"),'Teacher-facing session summaries must guard missing title/date/time/duration metadata with localized fallbacks instead of rendering undefined.');

 assert.ok(app.includes("useEffect(()=>{if(!demoUser)return;let active=true;void import('./lib/academy-demo-data')")&&app.includes('if(!active)return;')&&app.includes('setPeople(data.initialPeople)')&&app.includes('setSessions(data.initialSessions)'),'Demo people and role fixtures must hydrate only after the explicit local demo identity activates the lazy fixture module.');
assert.ok(!app.includes("path=\"/guardian/*\"")&&!app.includes("بوابة ولي الأمر")&&!app.includes("role:'guardian'")&&!app.includes("guardianStudentId"),'Retired guardian role must not expose an app route, role selector, or account-creation flow.');
assert.ok(sync.includes("role: 'student' | 'teacher' | 'admin'")&&!sync.includes("guardian_student_roster")&&!sync.includes("role === 'guardian'"),'Authenticated app identity must reject the retired guardian role.');


// Owner cleanup: profile is academic-only, seed dates move with the current day, certificates print alone, and retired guardian is absent from operation types.
{
 const app=readFileSync('src/App.tsx','utf8')+'\n'+readFileSync('src/lib/academy-model.ts','utf8');
 const css=readFileSync('src/design-system.css','utf8');
 const operations=readFileSync('src/lib/operations.d.ts','utf8');
 assert.ok(!app.includes('بماذا تفكر')&&!app.includes('What are you thinking')&&!app.includes('إعجاب')&&!app.includes('Unlike')&&!app.includes('fb-post-actions'),'Profile must not contain Facebook-style composer, likes, or post actions.');
 assert.ok(app.includes("const tabs=['overview','academic','attendance','achievements','social']")&&app.includes('Academic record')&&app.includes('ward-profile-social-v1-'),'Profile navigation must retain academic sections and add account-scoped private social media.');
 assert.ok((app.includes('export const seedDate=(offset:number)')||app.includes('const seedDate=(offset:number)'))&&!/date:'2026-12-(1[4-9]|20)'/.test(app),'Demo upcoming session dates must be relative, not fixed to December 14–20.');
 assert.ok(app.includes('certificate-print-area')&&css.includes('.certificate-print-area,.certificate-print-area *{visibility:visible!important}')&&css.includes('.certificate-print-button{display:none!important}'),'Certificate print mode must isolate the certificate from the application shell.');
 assert.ok(app.includes('cartoon-avatar')&&app.includes('<svg viewBox="0 0 48 48"')&&!app.includes('{contactName.slice(0,1)}'),'Chat header must use an illustrated avatar, not a first-letter placeholder.');
 assert.ok(!operations.includes("'guardian'")&&operations.includes("export type AcademyRole = 'owner' | 'admin' | 'teacher' | 'student';"),'Typed operations must not expose the retired guardian role.');
}

// Zoom and Google Meet are first-class meeting providers; no fabricated links or implied provider availability.
{
 const appSource=appAndSession;
 assert.ok(appSource.includes("function isValidMeetUrl(value:string)")&&appSource.includes("function isValidMeetingUrl(value:string,provider?:'zoom'|'meet')"),'Meeting provider validation must distinguish official Zoom and Google Meet hosts.');
 assert.ok(appSource.includes("meetingProvider?:'zoom'|'meet'")&&appSource.includes('Google Meet URL')&&appSource.includes("isValidMeetingUrl(meetingUrl,meetingProvider)"),'Teachers/admins must choose a provider and see an explicit not-configured state when no meeting link exists.');
 assert.ok(appSource.includes("function MeetingJoinControl({session,role,presentation='inline'}:")&&appSource.includes('meetingStateLabel(session,verification,role===\'admin\')')&&appSource.includes('meetingJoinLabel()')&&appSource.includes('canJoinSession(session,verification)')&&appSource.includes('verifyAcademySessionMeetingJoin(session.id)'),'Calendar and teacher actions must validate and label the configured provider with role-aware meeting states.');
 assert.ok(appSource.includes('meetingUrl:meetingUrl.trim(),meetingProvider}'),'The selected provider and URL must be included in the typed session.schedule command.');
 assert.ok(!appSource.includes('zoom.us/j/123456789')&&!appSource.includes('zoom.us/j/123456790'),'No fabricated Zoom demo URL may return.');

}


// Group A / password recovery and authenticated chat persistence.
assert.ok(sync.includes('resetPasswordForEmail')&&sync.includes('updateUser({ password })')&&sync.includes("new URL('/reset-password'"),'Password recovery must use Supabase Auth recovery links and update passwords only with a valid recovery session.');
assert.ok(app.includes('function PasswordRecoveryPage')&&app.includes('path="/reset-password"')&&app.includes("t('login.forgotPassword')"),'Password recovery must have a dedicated localized route linked from real-account login.');
assert.ok(app.includes('loadAcademyChatMessages(studentId,teacherId)')&&app.includes('sendAcademyChatMessage({studentId,teacherId,body:clean})')&&app.includes('authenticated={Boolean(user.authUserId)}'),'Authenticated chat must read and send normalized messages for the assigned student-teacher pair.');
assert.ok(app.includes("if(demoMode&&demo&&password==='ward123')")&&app.indexOf('if(authConfigured){try{const identity=await signInAcademy(email,password)')<app.indexOf("if(demoMode&&demo&&password==='ward123')"), 'Configured Supabase Auth must run before the local demo credential fallback.');
assert.ok(app.includes('const studentChatKey=`${user.id}:${chatTeacher?.id||\'unassigned\'}`')&&app.includes('const teacherChatKey=activeChatStudent?`${activeChatStudent.id}:${user.id}`'), 'Demo chat threads must be isolated by the exact student/teacher pair.');
assert.ok(app.includes('const authNotifications=isAcademyAuthConfigured()&&Boolean(user.authUserId)')&&app.includes('if(authNotifications){const selected=people.find(p=>p.id===recipient)'), 'Demo notification inbox and composer must stay local while authenticated users use server notifications.');
assert.ok(schema.includes('grant select, insert on table quran_academy.academy_notifications to authenticated')&&schema.includes('grant select, insert on table quran_academy.academy_notification_reads to authenticated'), 'Notification tables need explicit Data API privileges in addition to RLS policies.');
assert.ok(sync.includes(".from('conversations')")&&sync.includes(".from('messages')")&&sync.includes("sender_id: context.user.id"),'Chat persistence must use RLS-scoped conversations/messages and the verified auth user as sender.');
assert.ok(app.includes('ward-chat-threads-v1')&&app.includes('محادثة محفوظة على هذا الجهاز')&&app.includes('Conversation saved on this device'),'Demo chat remains device-local without a demo-facing label or false cloud-sync claim.');
assert.ok(schema.includes('t.id=conversations.teacher_id')&&schema.includes('t.id=c.teacher_id'),'Chat RLS must bind teachers to the exact teacher_id on a conversation, not any teacher assigned to the student.');

assert.ok(app.includes("id:'first-wird'")&&app.includes("id:'wird-week'")&&app.includes("id:'attendance-keeper'")&&app.includes("id:'ten-classes'")&&app.includes("earned:myAttendance.length>=5&&attendanceRate>=90")&&app.includes("completedSessions.length>=10"),'Student achievement badges must be derived from real records.');
assert.ok(app.includes('achievement-grid')&&styles.includes('.achievement-card.earned')&&styles.includes('.achievement-card.locked')&&styles.includes('@media(max-width:720px){.achievement-grid'),'Achievement badges need earned/locked states and responsive mobile layout.');
assert.ok(app.includes("achievements.filter(item=>item.earned).length")&&app.includes("aria-label={item.title+' · '+(item.earned?uiText('مكتسب','Earned'):uiText('لم يكتسب بعد','Not earned yet'))}"),'Achievement progress and accessible labels must derive from recorded state.');

// LOOP-1304 items 17-20: role-scoped working screens and persisted CRUD contracts.
assert.ok(app.includes("const LearningModulesPage = lazy(() => import('./LearningModulesPage'))") && (app.match(/<Route path="learning"/g)||[]).length===3,'All three authenticated role layouts must expose a lazy-loaded nested learning-module child route.');
for(const token of ['createContest','async function join(contest:','reviewEntry','createAudio','<audio controls','createHomework','submitHomework','reviewHomework','generateReport']) assert.ok(learning.includes(token),`Learning module workflow missing: ${token}`);
assert.ok(sync.includes("export * from './sync-learning'"),'The sync facade must preserve the public learning-service API.');
for(const token of ['loadLearningContests','saveLearningContest','joinLearningContest','reviewLearningContestEntry','loadLearningAudio','saveLearningAudio','loadLearningHomework','saveLearningHomework','submitLearningHomework','reviewLearningHomework','loadLearningReports','generateLearningReport']) assert.ok(syncServices.includes(token),`Cloud learning service missing: ${token}`);
assert.ok(learning.includes("user.role==='admin'&&<details className=\"form-disclosure\"") && learning.includes("canManage&&<details className=\"form-disclosure\"") && learning.includes("<summary>{ar('إنشاء مسابقة','Create contest')}") && learning.includes("<summary>{ar('إضافة تلاوة','Add recitation')}") && !learning.includes('form-disclosure open'),'Learning creation forms must be role-scoped, named, and closed by default.');
assert.ok(learning.includes("user.role==='student'&&c.status==='published'") && learning.includes("user.role==='student'&&['assigned','overdue','needs_revision'].includes(item.status)&&(!item.submission||item.submission.status==='needs_revision')"),'Students can join published contests and submit or resubmit assigned homework, including late and requested-revision states.');
assert.ok(learning.includes("assignableLearningStudents(studentPeople,user.role,assignedStudentIds)")&&learningScope.includes("person.role === 'طالب'")&&learningScope.includes("role === 'admin' || (role === 'teacher' && assigned.has(person.id))")&&learning.includes("const selectedTeacherId=user.role==='teacher'?user.id:assignmentTeacher")&&learning.includes("user.role==='admin'&&<Field label={ar('المعلم المسؤول','Responsible teacher')}")&&learning.includes("teacherId:selectedTeacherId"),'Teacher homework is limited to assigned students; admin homework is attributed to a selected teacher, never the admin profile.');
assert.ok(learning.includes("user.role==='admin'||(user.role==='teacher'?h.teacherId===user.id:h.studentId===user.id)")&&app.includes("assignedStudentIds={sessions.filter(session=>session.teacherId===authenticatedUser.id"),'Homework assignments must be visible only to the signed-in student, assigned teacher, or academy admin.');
assert.ok(learning.includes("filterLearningRowsByRole(entries,user,assignedStudentIds)")&&learning.includes("filterLearningRowsByRole(reports,user,assignedStudentIds)")&&learningScope.includes("if (user.role === 'teacher')")&&learningScope.includes("return rows.filter(row => row.studentId === user.id)")&&learning.includes("visibleEntries.map(entry=>{")&&learning.includes("reviewAllowed=(user.role==='admin'||user.role==='teacher')&&contest?.status==='published'")&&learning.includes('className="contest-entry-row"')&&learning.includes('className="contest-entry-heading"')&&learning.includes('reviewAllowed&&<details className="form-disclosure" data-os223-presentation="sheet"><summary>')&&learning.includes('className="periodic-report-row"'),'Contest entries and periodic reports must render for the signed-in role scope; only assigned teachers can review after the entry window in a closed-by-default sheet.');
assert.ok(learning.includes('No guardian/parent')===false && !app.includes("role:'guardian'"),'The learning workflows must not introduce a guardian/parent role.');
assert.ok(syncServices.includes(".from('memorization_contests')") && syncServices.includes(".from('recitation_audio')") && syncServices.includes(".from('homework_assignments')") && syncServices.includes(".from('periodic_student_reports')"),'Learning workflows must use normalized academy-scoped tables, not a UI-only table.');
console.log('PASS: LOOP-1304 learning workflows are routed by role and backed by academy-scoped persistence.');


const liveWorkspaceSync=syncServices;
const profileSocialMigration=readFileSync('../../supabase/migrations/20261214100000_os210_profile_social.sql','utf8');
const groupAReviewMigration=readFileSync('../../supabase/migrations/20261215020000_group_a_review_moderation.sql','utf8');
assert.ok(liveWorkspaceSync.includes('loadAcademyWorkspaceSnapshot')&&liveWorkspaceSync.includes("q('sessions'")&&liveWorkspaceSync.includes("q('attendance'")&&liveWorkspaceSync.includes("q('learning_records'")&&liveWorkspaceSync.includes("session_id,record_type")&&liveWorkspaceSync.includes("q('recitation_assessments'")&&liveWorkspaceSync.includes('sessionId:learningRecord?.sessionId')&&liveWorkspaceSync.includes("from('homework_assignments_with_state')")&&liveWorkspaceSync.includes("from('homework_submissions')"),'Authenticated role dashboards must load session-linked academic records and lifecycle-aware homework from Supabase.');
const workspaceSnapshotStart=liveWorkspaceSync.indexOf('export async function loadAcademyWorkspaceSnapshot');
const workspaceSnapshotEnd=liveWorkspaceSync.indexOf('export type AcademyProfileSocial',workspaceSnapshotStart);
const workspaceSnapshotSource=liveWorkspaceSync.slice(workspaceSnapshotStart,workspaceSnapshotEnd);
assert.ok(["const directory=await supabase.rpc('academy_visible_people'","const halaqat=await q('halaqat'","const enrollments=await q('enrollments'","const sessions=await q('sessions'","const attendance=await q('attendance'","const learning=await q('learning_records'","const assessments=await q('recitation_assessments'","const teacherReviews=await q('teacher_reviews'","const postponements=await q('postponement_requests'","const academy=await supabase.schema('quran_academy')"].every(fragment=>workspaceSnapshotSource.includes(fragment)),'Authenticated workspace reads must be batched to one PostgREST request at a time during initial workspace hydration to protect the connection pool.');
const financeStart=liveWorkspaceSync.indexOf('export async function loadAcademyFinance');
const financeEnd=liveWorkspaceSync.indexOf('export async function createAcademyInvoice',financeStart);
const financeSource=liveWorkspaceSync.slice(financeStart,financeEnd);
assert.ok(["const {data:invoices,error}=await client.from('invoices')","const {data:proofs,error:proofError}=await client.from('payment_submissions')","const {data:payments,error:paymentsError}=await client.from('payments')"].every(fragment=>financeSource.includes(fragment))&&!financeSource.includes('Promise.all'),'Finance reads must be sequential after workspace hydration, avoiding connection-pool bursts.');
const signInSource=liveWorkspaceSync.slice(liveWorkspaceSync.indexOf('export async function signInAcademy'),liveWorkspaceSync.indexOf('export type AcademyMemberInvite'));
const restoreSource=liveWorkspaceSync.slice(liveWorkspaceSync.indexOf('export async function restoreAcademySession'),liveWorkspaceSync.indexOf('export async function signOutAcademy'));
assert.ok(!signInSource.includes('flushTypedOutbox')&&!restoreSource.includes('flushTypedOutbox')&&app.includes("workspaceLoadState!=='ready'"),'Queue and finance work must wait until the authenticated workspace has mounted, avoiding duplicate login-time bursts.');
assert.ok(!liveWorkspaceSync.includes('supabaseFetchWithTimeout')&&!liveWorkspaceSync.includes('AbortSignal.timeout(10000)'),'Supabase auth and database requests must not be globally canceled at an arbitrary 10-second deadline during transient backend slowness.');
assert.ok(!signInSource.includes('withTransientSupabaseRetry')&&signInSource.includes('Sign-in unavailable.'),'Password-grant authentication must not be automatically retried after a canceled response; surface transient service failure for an explicit user retry.');
assert.ok(app.includes('loadAcademyWorkspaceSnapshot()')&&app.includes('setSessions(snapshot.sessions)')&&app.includes('setAttendance(snapshot.attendance)')&&app.includes('setWirdEntries(snapshot.learning.map')&&app.includes('setAssessments(snapshot.assessments.map'),'Authenticated role dashboards must hydrate visible UI state from the cloud snapshot.');
assert.ok(liveWorkspaceSync.includes('loadAcademyProfileSocial')&&liveWorkspaceSync.includes('createAcademyProfilePost')&&liveWorkspaceSync.includes('saveAcademyProfileIntroVideo')&&liveWorkspaceSync.includes('addAcademyProfilePlaylistVideo'),'Profile social content must use normalized cloud persistence.');
assert.ok(app.includes('cloudProfile')&&app.includes('await createAcademyProfilePost(body)')&&app.includes('await saveAcademyProfileIntroVideo')&&app.includes('await addAcademyProfilePlaylistVideo'),'Profile post, intro video and playlist actions must persist to Supabase for authenticated users.');
assert.ok(profileSocialMigration.includes('enable row level security')&&profileSocialMigration.includes('profile_posts_owner_insert')&&profileSocialMigration.includes('profile_videos_owner_insert'),'Profile social tables must enforce authenticated owner-scoped writes with RLS.');
assert.ok(groupAReviewMigration.includes('admin_set_teacher_review_visibility')&&groupAReviewMigration.includes('private.is_academy_admin(p_academy_id)')&&groupAReviewMigration.includes('teacher_review.approved'),'Teacher reviews must be approved by an academy admin through an audited server-side operation.');
assert.ok(groupAReviewMigration.includes('admin_set_profile_content_visibility')&&groupAReviewMigration.includes('profile_content.published')&&groupAReviewMigration.includes('add column if not exists is_published'),'Profile posts and videos must support audited admin moderation.');
assert.ok(groupAReviewMigration.includes('drop policy if exists profile_videos_member_read')&&groupAReviewMigration.includes('(is_published and exists'),'Unpublished profile videos must remain private from ordinary academy members until admin approval.');
assert.ok(liveWorkspaceSync.includes("q('teacher_reviews'")&&liveWorkspaceSync.includes('is_visible')&&liveWorkspaceSync.includes('reviewAcademyTeacherReview'),'Cloud teacher review visibility must be loaded and updated from the normalized teacher_reviews table.');
assert.ok(liveWorkspaceSync.includes('loadAcademyProfileModeration')&&liveWorkspaceSync.includes('reviewAcademyProfileContent'),'Admin profile moderation must use cloud-backed moderation queue and server-side visibility updates.');
assert.ok(app.includes("r.isVisible!==false&&personReferenceMatches(r.teacher")&&app.includes('moderateTeacherReview')&&app.includes('moderateProfileItem'),'Teachers only see approved ratings and admins have explicit review actions.');


const visibleDirectoryMigration=readFileSync('../../supabase/migrations/20261220104500_os211_directory_query_plan.sql','utf8');
assert.ok(liveWorkspaceSync.includes("rpc('academy_visible_people'")&&visibleDirectoryMigration.includes('actor as materialized')&&visibleDirectoryMigration.includes('x.student_id=a.student_id')&&visibleDirectoryMigration.includes('e.status=\'active\'')&&visibleDirectoryMigration.includes('private.is_academy_admin'),'Directory hydration must use one actor-scoped query with the same student/teacher assignment rules and no per-row helper scans.');

assert.ok(app.includes("const TeacherPostponementTriage = lazy(() => import('./TeacherPostponementTriage'))")&&app.includes('<TeacherPostponementTriage requests={myPostponements} initialFilter={searchParams.get(\'status\')===\'pending\'?\'pending\':\'all\'}/>'),'Teacher postponement triage must be lazy-loaded and receive only the teacher-scoped request list.');
assert.ok(teacherPostponementTriage.includes("type Filter='all'|'pending'|'approved'|'rejected'")&&teacherPostponementTriage.includes("const counts={all:requests.length,pending:requests.filter(item=>item.status==='pending').length,approved:requests.filter(item=>item.status==='approved').length,rejected:requests.filter(item=>item.status==='rejected').length}")&&teacherPostponementTriage.includes("const statusFiltered=filter==='all'?requests:requests.filter(item=>item.status===filter)")&&teacherPostponementTriage.includes("filterAndPrioritizePostponements(statusFiltered,'all',query)"),'Teacher postponement counts and filters must use the four explicit statuses, the role-scoped request list, and the prioritized search result.');
assert.ok(app.includes("setSearchParams({tab:'postponements',status:'pending'})")&&teacherPostponementTriage.includes('aria-pressed={filter===key}')&&teacherPostponementTriage.includes("onClick={()=>setFilter('all')}"),'The teacher dashboard must deep-link to pending requests; filters must be accessible, resettable, and styled with existing app tokens.');
console.log('PASS: teacher postponement status triage and role-scoped counts.');

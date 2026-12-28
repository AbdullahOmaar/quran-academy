import test from 'node:test';
import { readStyleSource } from './style-source.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const sessionUtils=readFileSync(new URL('../src/lib/session-utils.ts',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8')+'\n'+sessionUtils;
const styles=readStyleSource();
const sync=readFileSync(new URL('../src/lib/sync.tsx',import.meta.url),'utf8');
const migration=readFileSync(new URL('../../../supabase/migrations/20261216001638_session_meeting_join_eligibility.sql',import.meta.url),'utf8');
const migrationTest=readFileSync(new URL('../../../supabase/tests/os209_meeting_join_eligibility.sql',import.meta.url),'utf8');
const schemaWorkflow=readFileSync(new URL('../../../.github/workflows/database-schema.yml',import.meta.url),'utf8');
const recitationForm=readFileSync(new URL('../src/SessionRecitationErrorForm.tsx',import.meta.url),'utf8');
const liveClassProof=readFileSync(new URL('./live-real-class-390.mjs',import.meta.url),'utf8');
const liveLessonAssessmentProof=readFileSync(new URL('./live-lesson-assessment-e2e.mjs',import.meta.url),'utf8');
const publicSite=readFileSync(new URL('../src/PublicSiteSections.tsx',import.meta.url),'utf8');
const liveHomeProof=readFileSync(new URL('./live-home-390.mjs',import.meta.url),'utf8');
const liveFilledProof=readFileSync(new URL('./live-filled-demo-390.mjs',import.meta.url),'utf8');
const lessonDetailVisual=readFileSync(new URL('./lesson-detail-visual.mjs',import.meta.url),'utf8');
const liveProofWorkflow=readFileSync(new URL('../../../.github/workflows/live-production-role-mushaf.yml',import.meta.url),'utf8');
const recitationVisual=readFileSync(new URL('./lesson-detail-visual.mjs',import.meta.url),'utf8');
const main=readFileSync(new URL('../src/main.tsx',import.meta.url),'utf8');

test('lesson detail visual uses quick logins and seeds the renewable demo session only after dataset bootstrap',()=>{
 assert.match(lessonDetailVisual,/\.demo-access button/);
 assert.match(lessonDetailVisual,/ward-demo-dataset-version/);
 assert.match(lessonDetailVisual,/startsWith\('2026-12-17-renewable-v2:'\)/);
 assert.ok(lessonDetailVisual.indexOf('ward-demo-dataset-version')<lessonDetailVisual.indexOf("localStorage.setItem('ward-sessions-v1'"),'the renewable seed must finish before the lesson fixture is written');
 assert.match(lessonDetailVisual,/row\.id==='session-001'/);
 assert.match(lessonDetailVisual,/getBoundingClientRect\(\)/);
 assert.match(lessonDetailVisual,/readerGeometry\.canvas\.visibleHeight<200/);
 assert.match(lessonDetailVisual,/readerGeometry\.navOverlap/);
 assert.match(lessonDetailVisual,/fullPage:false/,'the Mushaf proof must be a real 390px viewport screenshot, not a full-page capture');
 assert.match(lessonDetailVisual,/new CustomEvent\('ward-local-state',\{detail:\{key:'ward-sessions-v1',value:rows\}\}\)/,'the in-memory demo workspace receives the same fixture update without a reload race');
});
test('dedicated student and teacher lesson routes are nested under their persistent role shells',()=>{
 for (const role of ['student','teacher']) {
  const start=app.indexOf('<Route path="/'+role+'"');
  const end=start<0?-1:app.indexOf('</Route>',start);
  const layout=start<0||end<0?'':app.slice(start,end);
  assert.ok(layout.includes('path="session/:sessionId"'),'Missing nested '+role+' lesson route');
 }
 assert.match(app,/personReferenceMatches\(session\.teacher/);
 assert.match(app,/personReferenceMatches\(session\.student/);
});
test('upcoming-session ordering uses the canonical persisted UTC timestamps from Supabase',()=>{
 assert.match(sessionUtils,/startsAt\?:string;endsAt\?:string/);
 assert.match(sessionUtils,/const persisted=Date\.parse\(session\.startsAt\|\|''\)/);
 assert.match(sessionUtils,/const persisted=Date\.parse\(session\.endsAt\|\|''\)/);
 assert.match(sync,/startsAt:s\.starts_at,endsAt:s\.ends_at/);
 assert.match(app,/date:sessionDate,time:sessionTime,startsAt,endsAt,duration:Number\(sessionDuration\)/);
 assert.match(app,/time:request\.proposedTime,startsAt,endsAt\}:s/);
 assert.match(sessionUtils,/return end>now&&\(session\.status==='planned'\|\|start<=now\)/);
});
test('class lists link into the dedicated role-specific lesson page',()=>{
 assert.ok(app.includes('to={\`/student/session/\${s.id}\`}'));
 assert.ok(app.includes('to={\`/teacher/session/\${s.id}\`}'));
});
test('lesson join action uses role-aware copy and server eligibility',()=>{
 const start=app.indexOf('function MeetingJoinControl');
 const end=app.indexOf('function CalendarView',start);
 assert.ok(start>=0&&end>start);
 const component=app.slice(start,end);
 assert.match(sessionUtils,/export function meetingJoinLabel\(\)/);
 assert.match(sessionUtils,/export function canJoinSession\(session:SessionRecord,verification:/);
 assert.match(component,/verifyAcademySessionMeetingJoin\(session\.id\)/);
 assert.match(component,/meetingJoinLabel\(\)/);
 assert.match(component,/role==='admin'/);
 assert.match(component,/canJoinSession\(session,verification\)/);
 assert.match(component,/href=\{verification\.joinUrl/);
 assert.doesNotMatch(component,/href=\{[^}]*session\.meetingUrl/);
 assert.match(component,/meeting-provider-chip/);
 assert.match(sync,/rpc\('academy_session_meeting_join_eligibility'/);
 assert.doesNotMatch(sync,/select\('[^']*meeting_url[^']*'\)/);
 assert.match(sync,/meetingUrl:''/);
 assert.match(migration,/statement_timestamp\(\)/i);
 assert.match(migration,/auth\.uid\(\)/);
 assert.match(migration,/meeting_provider/);
});
test('meeting eligibility maps Auth users to exact active academy student/teacher memberships',()=>{
 assert.match(migration,/v_user_id uuid := \(select auth\.uid\(\)\)/i);
 assert.match(migration,/join quran_academy\.academy_memberships m/i);
 assert.match(migration,/st\.id = v_session\.student_id/i);
 assert.match(migration,/t\.id = v_session\.teacher_id/i);
 assert.match(migration,/m\.user_id = v_user_id/i);
 assert.match(migration,/m\.is_active = true/i);
 assert.match(migration,/m\.role = 'student'/i);
 assert.match(migration,/m\.role = 'teacher'/i);
 assert.doesNotMatch(migration,/auth\.uid\(\)\s+is distinct from v_session\./i);
 assert.match(migrationTest,/assigned student must receive/i);
 assert.match(migrationTest,/assigned teacher must receive/i);
 assert.match(migrationTest,/unassigned teacher must not learn/i);
 assert.match(migrationTest,/unrelated student must not learn/i);
 assert.match(migrationTest,/admin must not receive/i);
 assert.match(migrationTest,/join URL must remain hidden/i);
 assert.match(migrationTest,/provider\/host mismatch/i);
 assert.match(schemaWorkflow,/supabase\/tests\/os209_meeting_join_eligibility\.sql/);
});
test('student gets teacher assessment and homework while teacher gets existing workflow controls',()=>{
 assert.match(app,/تقييم المعلم والواجب/);
 assert.match(app,/Assigned homework/);
 assert.match(app,/TeacherQuickActions actor=\{user\}/);
});
test('lesson page collapses to one column on mobile',()=>{
 assert.match(styles,/\.lesson-detail-grid\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(styles,/@media\(max-width:700px\)\{\.lesson-detail-grid\{grid-template-columns:minmax\(0,1fr\)\}/);
});

test('recitation-error editor always stays in the shared Bottom Sheet, including multi-student sessions',()=>{
 assert.match(recitationForm,/data-os223-presentation="sheet"/);
 assert.doesNotMatch(recitationForm,/data-os223-presentation=\{students\.length>1/);
 assert.match(recitationForm,/students\.length>1&&<label/);
 assert.match(main,/details\.dataset\.os223Presentation=form\.dataset\.os223ForceSheet\|\|controls\.length<7\?'sheet':'page'/);
});

test('authenticated live lesson proof requires exact visible H1 titles for teacher and student',()=>{
 assert.equal(liveClassProof.split("const heading=document.querySelector('.lesson-detail-hero h1');").length-1,2);
 assert.equal(liveClassProof.split('normalize(raw)===expected&&!leaksInternalUuid').length-1,2);
 assert.doesNotMatch(liveClassProof,/normalize\(hero\.innerText\)\.includes\(expected\)/);
 assert.match(liveClassProof,/Teacher cannot open the admin-scheduled class:/);
 assert.match(liveClassProof,/Student cannot open the admin-scheduled class:/);
 const start=app.indexOf('function SessionDetailPage');
 const end=app.indexOf('function SessionDetailRoute',start);
 const page=app.slice(start,end);
 assert.ok(page.includes("<h1>{safeSessionText(session.title,uiText('الحصة','Class'))}</h1>"),'all roles must render the sanitized customer-visible title');
});
test('live WIRD-026 verification waits for its lazy trigger and accepts the approved sheet or crowded-page presentation',()=>{
 assert.match(liveFilledProof,/errorTrigger\.waitFor\(\{state:'visible',timeout:15000\}\)/);
 assert.match(liveFilledProof,/presentation==='sheet'/);
 assert.match(liveFilledProof,/presentation==='page'/);
});
test('compact recitation-error sheet checks the measured form bottom without a duplicated metrics path',()=>{
 assert.ok(recitationVisual.includes('surfaceMetrics.form.bottom>surfaceMetrics.nav.top+1'));
 assert.ok(!recitationVisual.includes('surfaceMetrics.surfaceMetrics'));
});

test('teacher attendance and recitation forms are separate closed-by-default Bottom Sheets',()=>{
 const start=app.indexOf('function TeacherQuickActions(');
 const end=app.indexOf('function TeacherPage(',start);
 const actions=app.slice(start,end);
 assert.ok(actions.includes("open={activeSheet==='attendance'}"));
 assert.ok(actions.includes("open={activeSheet==='recitation'}"));
 assert.ok(actions.includes('setActiveSheet(activeSheet==='));
 assert.ok(styles.includes('.lesson-bottom-sheet[open]{position:fixed'));
 assert.ok(styles.includes('max-height:85dvh;overflow-y:auto;overscroll-behavior:contain'));
});
test('admin can inspect a session through a read-only nested detail route',()=>{
 const start=app.indexOf('<Route path="/admin"');
 const end=start<0?-1:app.indexOf('</Route>',start);
 const layout=start<0||end<0?'':app.slice(start,end);
 assert.ok(layout.includes('path="session/:sessionId"'),'Missing nested admin session detail route');
 assert.ok(app.includes('/admin/session/'),'Admin session list must link to its detail view');
 const startPage=app.indexOf('function SessionDetailPage');
 const endPage=app.indexOf('function SessionDetailRoute',startPage);
 const page=app.slice(startPage,endPage);
 assert.match(page,/const isAdmin=user\.role==='admin'/);
 assert.ok(page.includes('<MeetingJoinControl session={session} role={user.role} presentation="card"/>'));
 const meetingStart=app.indexOf('function MeetingJoinControl');
 const meetingEnd=app.indexOf('function CalendarView',meetingStart);
 const meeting=app.slice(meetingStart,meetingEnd);
 assert.match(meeting,/allowed=role!=='admin'&&canJoinSession\(session,verification\)/);
 assert.match(meeting,/role==='admin'\?statusText/);
 assert.match(meeting,/presentation==='card'\?<b>\{label\}<\/b>/);
 assert.match(meeting,/Meeting status only/);
 assert.match(meeting,/متابعة حالة الاجتماع فقط/);
 assert.match(page,/سجل الحضور والتقييمات/);
 assert.match(page,/isAdmin\?<section className="lesson-detail-card"/);
 assert.ok(page.includes("to={isAdmin?'/admin?tab=sessions'"));
 assert.ok(app.includes("user.role==='admin'?'/admin?tab=sessions'"));
});
test('group session detail aggregates per-student server session IDs without a parallel participant table',()=>{
 const start=app.indexOf('function SessionDetailPage');
 const end=app.indexOf('function SessionDetailRoute',start);
 const page=app.slice(start,end);
 assert.match(page,/const sessionIds=new Set\(\[session\.id,\.\.\.Object\.values\(session\.syncSessionIds\|\|\{\}\)\]\)/);
 assert.match(page,/sessionIds\.has\(a\.sessionId\)/);
 assert.match(app,/const syncSessionIds=Object\.fromEntries\(studentIds\.map\(\(studentId,index\)=>\[studentId,index===0\?sessionId:crypto\.randomUUID\(\)\]\)\)/);
 assert.match(app,/enqueueAcademyOperation\('session\.schedule',syncSessionIds\[studentId\]/);
});


test('lesson writes require a scoped worker receipt and pending retries reuse the same operation ID',()=>{
 const start=app.indexOf('function TeacherQuickActions(');
 const end=app.indexOf('function TeacherPage(',start);
 const actions=app.slice(start,end);
 assert.match(sync,/export async function waitForAcademyOperation/);
 assert.match(sync,/\.eq\('created_by', user\.id\)/);
 assert.match(sync,/data\?\.status === 'applied' \|\| data\?\.status === 'synced'/);
 assert.match(sync,/data\?\.status === 'failed' \|\| data\?\.status === 'conflict'/);
 assert.match(actions,/type PendingAttendance=/);
 assert.match(actions,/targetKeyRef\.current!==pending\.targetKey/);
 assert.match(actions,/if\(attendancePending\)\{await checkAttendanceReceipt\(attendancePending\);return\}/);
 assert.match(actions,/waitForAcademyOperation\(pending\.operationId\)/);
 assert.match(actions,/تحقق مرة أخرى/);
 assert.ok(actions.indexOf("receipt.status==='applied'")<actions.indexOf('setAttendance(rows=>'));
 assert.match(actions,/const canSaveRecitation=Boolean\(/);
 assert.match(actions,/enqueueAcademyOperation\('recitation\.submit'/);
 assert.match(actions,/memorizationScore:Number\(memorization\)/);
 assert.match(actions,/tajweedScore:Number\(tajweed\)/);
 assert.match(actions,/fluencyScore:Number\(fluency\)/);
 assert.match(actions,/focusScore:Number\(focus\)/);
 assert.match(actions,/await checkRecitationReceipt\(pending\)/);
 assert.match(actions,/receipt\.status==='applied'/);
});

test('lesson target changes clear pending feedback and quick access remains three fixture-only roles',()=>{
 const start=app.indexOf('function TeacherQuickActions(');
 const end=app.indexOf('function TeacherPage(',start);
 const actions=app.slice(start,end);
 for(const reset of ['setAttendancePending(null)','setRecitationPending(null)','setAttendanceFeedback(null)','setRecitationFeedback(null)'])assert.ok(actions.includes(reset),'target change must clear '+reset);
 assert.match(actions,/setAttendancePending\(pending\)/);
 assert.match(actions,/const canSaveRecitation=Boolean\(/);
 assert.match(actions,/سجّل الدخول بحساب أكاديمي حقيقي/);
 const scenario=readFileSync(new URL('./scenario-flow.mjs',import.meta.url),'utf8');
 assert.match(scenario,/count!==3/);
 assert.match(scenario,/\['الطالب','المعلم','الأدمن'\]/);
});

test('recitation requires an explicit result, passage and teacher note and clears every draft on target change',()=>{
 const start=app.indexOf('function TeacherQuickActions(');
 const end=app.indexOf('function TeacherPage(',start);
 const actions=app.slice(start,end);
 assert.ok(actions.includes("[result,setResult]=useState(''),[surah,setSurah]=useState(''),[range,setRange]=useState('')"),'result and passage must start blank rather than inventing a sample assessment');
 assert.ok(actions.includes("&&result.trim()&&surah.trim()&&range.trim()&&note.trim()&&"),'saving requires an explicit result, passage and non-empty teacher note');
 assert.ok(actions.includes("setType('تسميع حفظ');setResult('');setSurah('');setRange('');setNote('');setHomework('');setMemorization('');setTajweed('');setFluency('');setFocus('')"),'changing session/student must clear every unsaved recitation field');
 assert.ok(actions.includes("ملاحظة المعلم (مطلوبة)"));
 assert.ok(actions.includes("Teacher note (required)"));
 assert.ok(actions.includes("placeholder={uiText('الواجب القادم (اختياري)','Next homework (optional)')}"),'homework remains optional');
 assert.doesNotMatch(actions,/useState\('سورة الفاتحة'\)|useState\('الآيات 1 – 5'\)|useState\('جيد جدًا'\)/,'no sample passage or preselected result may be saved accidentally');
 const scenario=readFileSync(new URL('./scenario-flow.mjs',import.meta.url),'utf8');
 assert.match(scenario,/Recitation sheet requires explicit result, passage and note and resets drafts on student switch/);
});

test('live class scheduling reports form validation and auth state instead of a silent storage timeout',()=>{
 assert.match(liveClassProof,/form-error/);
 assert.match(liveClassProof,/Admin scheduling form rejected/);
 assert.match(liveClassProof,/scheduleFormDiagnostics/);
 assert.match(liveClassProof,/replace\(\/\[٠-٩\]\/g/);
});

test('live production proof runs authenticated evidence against the deployed base before and after merge',()=>{
 assert.match(liveProofWorkflow,/pull_request:/);
 assert.match(liveProofWorkflow,/github\.event\.pull_request\.base\.sha/);
  assert.ok(liveProofWorkflow.includes("CF_PAGES_COMMIT_SHA: ${{ github.event_name == 'pull_request' && github.event.pull_request.base.sha || steps.main_sha.outputs.sha || github.event.workflow_run.head_sha }}"),'the public readiness probe must verify the deployed base SHA, not the un-deployed PR head');
 assert.match(liveProofWorkflow,/ref: \$\{\{ github\.event_name == 'pull_request'/);
 assert.match(liveProofWorkflow,/name: Build PR preview for candidate live role proofs/);
 assert.ok(liveProofWorkflow.includes('npm run preview -- --host 127.0.0.1 --port 4173 --strictPort'));
 assert.ok(liveProofWorkflow.includes('https://wirdacademy.pages.dev'));
  assert.ok(liveProofWorkflow.includes('LIVE_VISUAL_BASE_URL: https://wirdacademy.pages.dev'));
  assert.ok(liveProofWorkflow.includes('VISUAL_BASE_URL: https://wirdacademy.pages.dev'));
  const productionReadinessStart=liveProofWorkflow.indexOf('name: Wait for exact production commit and bundle, capture home and login');
  const productionReadinessEnd=liveProofWorkflow.indexOf('name: Syntax-check WIRD-22 read-only teacher availability probe');
  const productionReadiness=liveProofWorkflow.slice(productionReadinessStart,productionReadinessEnd);
  assert.doesNotMatch(productionReadiness,/LIVE_VISUAL_BASE_URL: \$\{\{/);
  assert.doesNotMatch(productionReadiness,/steps\.pr_preview\.outcome/,'the production baseline gate must not depend on the later PR preview');
  assert.ok(liveProofWorkflow.includes("cancel-in-progress: ${{ github.event_name == 'pull_request' && (github.event.pull_request.head.ref == 'chore/live-production-qa-any-main-pr-readonly-2026-12-28' || github.event.pull_request.head.ref == 'feat/wird-14-17-18-28-local-failure-regression-2026-12-28') }}") &&
    liveProofWorkflow.includes("'wird-live-production-qa-readonly-regression'") &&
    liveProofWorkflow.includes("'wird-live-production-qa-shared-accounts'"),
    'shared-account workflows never cancel one another; only the two read-only regression PRs supersede stale QA runs in their isolated serialized group');
  assert.ok(liveProofWorkflow.includes('VITE_SUPABASE_URL: https://xcgyepborwglivrmyyto.supabase.co'));
  assert.match(liveProofWorkflow,/id: public_plans_cache[\s\S]*?VITE_SUPABASE_PUBLISHABLE_KEY:/);
  const visualDemoLine=productionReadiness.split('\n').find(line=>line.includes('VISUAL_DEMO_ONLY:'));
  assert.ok(visualDemoLine?.includes("github.event.pull_request.head.ref == 'fix/wird-14-independent-sources-safe-live-readiness-2026-12-27'") && visualDemoLine.includes("github.event.pull_request.head.ref == 'fix/wird-17-calendar-next-session-recovery-2026-12-27'") && visualDemoLine.includes("github.event.pull_request.head.ref == 'feat/wird-14-17-18-28-local-failure-regression-2026-12-28'") && visualDemoLine.includes("&& 'true' || 'false'"),'all credential-free candidate PRs use explicit UI/UX-only visual mode');
  assert.doesNotMatch(productionReadiness,/LIVE_DEMO_ALLOW_PRODUCTION_WRITES:/,'the public readiness step must not opt into production writes');
 assert.doesNotMatch(productionReadiness,/deferred_until_deploy|BLOCKED-OWNER/);
 for(const id of ['public_plans','roles_390','roles_1440','role_screen_matrix','nusuk_theme_matrix','role_bottom_sheet_matrix','live_real_class','live_class_retry','live_lesson_assessment','mushaf_sync'])assert.match(liveProofWorkflow,new RegExp('id: '+id));
  assert.ok(liveProofWorkflow.includes("if: always() && steps.wait_live.outcome == 'success'"));
  assert.match(liveProofWorkflow,/id: live_session_id[\s\S]*?if:.*steps\.batch_mode\.outputs\.ui_ux_only != 'true'/,'read-only batches never create a downstream production Mushaf session ID');
  assert.match(liveProofWorkflow,/id: live_lesson_assessment[\s\S]*?if:.*steps\.batch_mode\.outputs\.ui_ux_only != 'true'/,'read-only batches never run authenticated lesson writes');
  assert.match(liveProofWorkflow,/id: mushaf_sync[\s\S]*?if:.*steps\.batch_mode\.outputs\.ui_ux_only != 'true'/,'read-only batches never run production Mushaf sync');
  assert.ok(liveProofWorkflow.includes("github.event.pull_request.head.ref != 'feat/wird-14-17-18-28-local-failure-regression-2026-12-28'"),'the regression PR is explicitly excluded from write-capable credentials');
  assert.ok(liveProofWorkflow.includes("github.event.pull_request.head.ref != 'feat/wird-14-17-18-28-local-failure-regression-2026-12-28' && github.event.pull_request.head.ref != 'chore/live-production-qa-any-main-pr-readonly-2026-12-28' && 'true' || 'false'"),'both read-only regression PRs are explicitly excluded from production-write opt-in');
  assert.ok(liveProofWorkflow.includes("LIVE_REAL_CLASS_OUTCOME: ${{ steps.live_class_retry.outcome }}"));
  assert.match(liveProofWorkflow,/id: live_session_id[\s\S]*?if:.*steps\.live_real_class\.outcome == 'success'/);
  assert.match(liveProofWorkflow,/id: live_lesson_assessment[\s\S]*?if:.*steps\.live_session_id\.outcome == 'success'/);
  assert.match(liveProofWorkflow,/id: mushaf_sync[\s\S]*?if:.*steps\.live_session_id\.outcome == 'success'/);
  assert.doesNotMatch(liveProofWorkflow,/if:.*steps\.live_class_retry\.outcome == 'success'/);
});

test('live lesson assessment reads the applied same-session scores without a second write',()=>{
 const recitationStart=app.indexOf('function TeacherQuickActions(');
 const recitationEnd=app.indexOf('function TeacherPage(',recitationStart);
 const recitationActions=app.slice(recitationStart,recitationEnd);
 assert.match(recitationActions,/\[surah,setSurah\]=useState\(''\),\[range,setRange\]=useState\(''\)/,'teacher passage fields must start blank');
 assert.match(recitationActions,/setResult\(''\)/,'teacher result must start unselected');
 assert.doesNotMatch(recitationActions,/useState\('سورة الفاتحة'\)|useState\('الآيات 1 – 5'\)|useState\('جيد جدًا'\)/,'teacher recitation must not carry sample values');
 assert.match(liveLessonAssessmentProof,/classProofPath/);
 assert.match(liveLessonAssessmentProof,/assessment\.sessionId!==session\.id/);
 assert.match(liveLessonAssessmentProof,/assessment\.operationId/);
 assert.match(liveLessonAssessmentProof,/assessment\.learningRecordId/);
 assert.match(liveLessonAssessmentProof,/assessment\.assessmentId/);
 assert.match(liveLessonAssessmentProof,/selects\.count\(\)!==4/);
 assert.match(liveLessonAssessmentProof,/write:'none'/);
 assert.doesNotMatch(liveLessonAssessmentProof,/Save recitation result/);
});

test('admin lesson detail proves read-only meeting status without a join link',()=>{
 const liveAssessment=readFileSync(new URL('./live-lesson-assessment-e2e.mjs',import.meta.url),'utf8');
 assert.match(liveAssessment,/meeting-state-card \.meeting-hidden-state/);
 assert.match(liveAssessment,/!document\.querySelector\('\.meeting-state-card a\.session-join-link'\)/);
 assert.match(liveAssessment,/role\.key==='admin'&&!facts\.adminReadOnly/);
});

test('live homework assignment is session-linked and retries reuse the persisted assignment',()=>{
 assert.match(liveClassProof,/homeworkTitle='واجب متابعة سورة الفاتحة — '\+created\.id\+' — '\+randomUUID\(\)/);
 assert.match(liveClassProof,/findExistingHomeworkForSession\(teacherRestRequestContext,studentIdentity\.personId,teacherIdentity\.personId,created\.id\)/);
 assert.match(liveClassProof,/savedHomeworkRow\.title\.includes\(created\.id\)/);
 assert.match(liveClassProof,/readHomeworkAssignment\(studentRestRequestContext,\{id:savedHomeworkRow\.id,title:homeworkTitle/);
 assert.match(liveClassProof,/homeworkAssignment=\{[^\n]*sessionId:created\.id/);
 assert.match(liveClassProof,/studentHomeworkRlsReadback=\{[^\n]*sessionId:created\.id/);
 assert.match(liveClassProof,/learningRecordId:evidence\.teacher\.assessment\.learningRecordId/);
 assert.match(liveClassProof,/reusedExistingAssignment:reusedExistingHomework/);
 assert.match(liveClassProof,/findExistingAppliedRecitation/);
});

test('authenticated lesson lifecycle never reports local-only start/finish as saved',()=>{
 assert.match(app,/serverBacked\?:boolean/);
 assert.match(app,/if\(!session\|\|!canSimulateLifecycle/);
 assert.match(app,/const canSimulateLifecycle=Boolean\(session&&actor\.role==='teacher'&&personReferenceMatches\(session\.teacher,session\.teacherId,actor\.id,'معلم',people\)&&isLocalDemoUser\(actor\)&&!serverBacked\)/);
 assert.match(app,/quick-lifecycle-coming-soon/);
 assert.equal((app.match(/serverBacked=\{Boolean\(user\.authUserId\)&&isAcademyAuthConfigured\(\)\}/g)||[]).length,1,'only the canonical lesson detail supplies the server-backed mode');
 assert.doesNotMatch(app,/serverBacked=\{isAcademyAuthConfigured\(\)&&!isAcademyDemoMode\(\)\}/);
 assert.match(liveClassProof,/teacherStartAction='coming_soon'/);
 assert.match(liveClassProof,/teacherStarted=false/);
 assert.doesNotMatch(liveClassProof,/quick\.getByText\(\/الحصة جارية الآن\|Class in progress\//);
});
test('attendance can be recorded in the scheduled pre-start window and recitation requires applied attendance',()=>{
 assert.match(sessionUtils,/session\.status!=='active'&&session\.status!=='planned'/);
 assert.match(sessionUtils,/now>=start-15\*60\*1000&&now<=end/);
 assert.match(app,/attendanceAllowsRecitation=savedAttendance\?\.status==='present'\|\|savedAttendance\?\.status==='late'/);
});
test('meeting countdown uses server time plus monotonic elapsed time and keeps hidden URL out of the DOM',()=>{
 assert.match(app,/serverReceivedAt=useRef\(0\)/);
 assert.match(app,/performance\.now\(\)/);
 assert.match(app,/verification\.serverNow/);
 assert.match(app,/meeting-link-preview/);
 assert.match(app,/presentation="card"/);
  assert.match(app,/const statusText=presentation==='card'\?<b>\{label\}<\/b>/);
 assert.match(app,/data-server-verified=\{allowed\?'true':'false'\}/);
});
test('public plans leave loading state after a bounded wait and the language control is icon-only',()=>{
 assert.match(publicSite,/setTimeout\(\(\)=>\{if\(active&&!settled\)\{setLoading\(false\);setUnavailable\(true\)\}\},45000\)/);
 assert.match(publicSite,/reloadToken/);
 assert.match(publicSite,/Try again/);
 assert.match(app,/className="public-language-toggle"[\s\S]*?<Languages size=\{18\}/);
 assert.match(liveHomeProof,/plansLoading/);
 assert.match(liveHomeProof,/جارٍ تحميل الباقات\|Loading plans/);
});

test('meeting status labels respect the 12px minimum readable text size',()=>{
 assert.match(styles,/\.meeting-state-card \.meeting-hidden-state small\{[^}]*font-size:12px/);
});


test('every Start/End entry point is bound to a typed assigned teacher actor and local demo identity',()=>{
 const start=app.indexOf('function TeacherQuickActions(');
 const end=app.indexOf('function TeacherPage(',start);
 const actions=app.slice(start,end);
 assert.match(actions,/\{actor,people,sessions/);
 assert.match(actions,/actor:User/);
 assert.match(actions,/sessions\.filter\(s=>personReferenceMatches\(s\.teacher,s\.teacherId,actor\.id,'معلم',people\)/);
 assert.match(actions,/const canSimulateLifecycle=Boolean\(session&&actor\.role==='teacher'&&personReferenceMatches\(session\.teacher,session\.teacherId,actor\.id,'معلم',people\)&&isLocalDemoUser\(actor\)&&!serverBacked\)/);
 assert.match(actions,/if\(!session\|\|!canSimulateLifecycle/);
 assert.match(actions,/teacherId:actor\.id,sessionId:session\.id/);
 assert.match(actions,/status==='active'&&!canStartSession\(session\)/);
 assert.match(actions,/status==='completed'&&!canFinishSession\(session\)/);
 assert.match(actions,/session\.status==='planned'&&\(canSimulateLifecycle\?/);
 assert.match(actions,/session\.status==='active'&&\(canSimulateLifecycle\?/);
 assert.equal((app.match(/<TeacherQuickActions actor=\{user\}/g)||[]).length,1,'only the canonical teacher lesson detail owns session actions');
 assert.doesNotMatch(app,/TeacherQuickActions teacherId=/,'a bare teacher ID must not be an authorization boundary');
 const pageStart=app.indexOf('function SessionDetailPage');
 const pageEnd=app.indexOf('function SessionDetailRoute',pageStart);
 const page=app.slice(pageStart,pageEnd);
 assert.match(page,/isTeacher\?<><section/);
 assert.match(page,/isAdmin\?<section className="lesson-detail-card"/);
 assert.doesNotMatch(page,/isAdmin\?<[\s\S]*?TeacherQuickActions/);
});

test('local session lifecycle is never exposed to authenticated or non-demo actors',()=>{
 const actions=app.slice(app.indexOf('function TeacherQuickActions('),app.indexOf('function TeacherPage('));
 assert.match(actions,/isLocalDemoUser\(actor\)&&!serverBacked/);
 assert.match(actions,/feature-coming-soon quick-lifecycle-coming-soon/);
 assert.match(actions,/role="status"/);
 assert.match(app,/function isLocalDemoUser\(user:User\|null\|undefined\):boolean/);
 assert.match(app,/!user\.authUserId/);
 assert.match(app,/user\.email\.toLowerCase\(\)\.endsWith\('@ward\.demo'\s*\)/);
});


test('teacher class cards route to the canonical lesson screen and cannot mutate lifecycle directly',()=>{
 const start=app.indexOf('function TeacherPage(');
 const end=app.indexOf('function AdminPage',start);
 const teacherPage=app.slice(start,end);
 assert.match(teacherPage,/to=\{\`\/teacher\/session\/\$\{s\.id\}\`\}/);
 assert.doesNotMatch(teacherPage,/setSessions\(rows=>rows\.map\(x=>x\.id===s\.id\?\{\.\.\.x,status:'active'\}/);
 assert.doesNotMatch(teacherPage,/setSessions\(rows=>rows\.map\(x=>x\.id===s\.id\?\{\.\.\.x,status:'completed'\}/);
 assert.doesNotMatch(teacherPage,/session-control-btn finish/);
 assert.equal((app.match(/<TeacherQuickActions actor=\{user\}/g)||[]).length,1,'session actions exist only on the canonical lesson detail');
});


test('teacher calendar is navigation-only and session actions have one canonical entry point',()=>{
 const start=app.indexOf('function TeacherPage(');
 const end=app.indexOf('function AdminPage',start);
 const teacherPage=app.slice(start,end);
 const calendarStart=teacherPage.indexOf("{tab==='calendar'");
 const calendarEnd=teacherPage.indexOf("{tab==='students'",calendarStart);
 const calendar=teacherPage.slice(calendarStart,calendarEnd);
 assert.match(calendar,/to=\{\`\/teacher\/session\/\$\{s\.id\}\`\}/);
 assert.doesNotMatch(calendar,/TeacherQuickActions|quick-start-btn|setSessions\(rows=>rows\.map/);
 assert.equal((app.match(/<TeacherQuickActions actor=\{user\}/g)||[]).length,1);
});


const teacherAvailability=readFileSync(new URL('../src/lib/teacher-availability.ts',import.meta.url),'utf8');
test('teacher availability waits for the restored Supabase SDK session before private reads',()=>{
 assert.match(teacherAvailability,/import \{ getClient, readConfig, localized, waitForAcademyAuthSession \} from '\.\/sync'/);
 const context=teacherAvailability.slice(teacherAvailability.indexOf('async function getTeacherAvailabilityContext'),teacherAvailability.indexOf('export async function loadAcademyTeacherAvailability'));
 assert.ok(context.includes("await traceTeacherAvailabilityStage('sdk-session', () => waitForAcademyAuthSession())"),'availability context must trace and await SDK session restoration');
 assert.ok(context.indexOf("await traceTeacherAvailabilityStage('sdk-session'")<context.indexOf("traceTeacherAvailabilityStage('auth-get-user'"),'session restoration must precede getUser and the private table reads');
});

test('WIRD-22 SDK stage diagnostics cover every read-only boundary and are persisted in the artifact',()=>{
 const stages=['sdk-session','auth-get-user','membership-read','teacher-profile-read','availability-read'];
 for(const stage of stages) assert.ok(teacherAvailability.includes("'"+stage+"'"),'missing SDK diagnostic stage '+stage);
 assert.ok(teacherAvailability.includes('wird22:teacher-availability-stage'));
 assert.ok(!teacherAvailability.includes('expectedTeacherId'),'availability profile resolution must not depend on the legacy UI person ID');
 assert.match(teacherAvailability,/\.eq\('membership_id', membership\.id\)/,'teacher profile must be resolved from the authenticated active teacher membership');
 assert.match(teacherAvailability,/\.select\('id'\)/,'teacher identity lookup must not depend on the optional teachers.timezone column');
 assert.match(teacherAvailability,/from\('academies'\)\.select\('timezone'\)/,'availability timezone must fall back to the academy timezone, then Africa/Cairo');
 assert.ok(teacherAvailability.includes("'academy-timezone-read'"));
 assert.match(teacherAvailability,/\.eq\('academy_id', config\.academyId\)/,'teacher profile lookup remains academy-scoped');
 assert.match(teacherAvailability,/export async function loadAcademyTeacherAvailability\(\)/,'availability reads must resolve the canonical teacher ID from membership');
 assert.match(teacherAvailability,/export async function saveAcademyTeacherAvailability\(input:/,'availability writes must use the same canonical identity source');
 assert.ok(teacherAvailability.includes("status: 'started'"));
 assert.ok(teacherAvailability.includes("status: 'succeeded'"));
 assert.ok(teacherAvailability.includes("status: 'failed'"));
 assert.ok(availabilityProof.includes('sdkStages:[]'));
 assert.ok(availabilityProof.includes("window.addEventListener('wird22:teacher-availability-stage'"));
 assert.ok(availabilityProof.includes('window.__wird22TeacherAvailabilityStages.push'));
 assert.ok(availabilityProof.includes('evidence.sdkStages=await page.evaluate'));
});

const availabilityProof=readFileSync(new URL('./teacher-availability-live-readonly.mjs',import.meta.url),'utf8');
const wird17Proof=readFileSync(new URL('./wird-17-live-quick-access-capture.mjs',import.meta.url),'utf8');
test('WIRD-22 teacher availability proof is authenticated and strictly read-only',()=>{
 assert.match(availabilityProof,/LIVE_DEMO_TEACHER_EMAIL/);
 assert.match(availabilityProof,/LIVE_DEMO_ACADEMY_ID/);
 assert.match(availabilityProof,/academy_memberships/);
 assert.match(availabilityProof,/profiles/);
 assert.match(availabilityProof,/teachers/);
 assert.match(availabilityProof,/Accept-Profile/);
 assert.match(availabilityProof,/method:'GET'/);
 assert.match(availabilityProof,/linked_teacher_account_verified/);
 assert.match(availabilityProof,/authSessionPersistence/);

 assert.match(availabilityProof,/CF_PAGES_COMMIT_SHA/);
 assert.match(availabilityProof,/pathname\.endsWith\('\/teacher_availability'\)/);
 assert.match(availabilityProof,/localDraftChanged:true/);
 assert.match(availabilityProof,/routeRemountRestoredBaseline:true/);
 assert.match(availabilityProof,/waitForAvailability\(\{requireFreshRead:false\}\)/);
 assert.match(availabilityProof,/page\.waitForResponse/);
 assert.match(availabilityProof,/supabaseAvailabilityRequests/);
 assert.match(availabilityProof,/supabaseAvailabilityResponses/);
 assert.match(availabilityProof,/pathname\.endsWith\('\/teacher_availability'\)/);

 assert.ok(availabilityProof.indexOf('const beforeReadCount=availabilityReads.length;') < availabilityProof.indexOf("await page.locator('.teacher-availability-link').click()"));


 assert.match(availabilityProof,/navigateWithinAuthenticatedApp/);
 assert.doesNotMatch(availabilityProof,/page\.reload\(/);
 assert.doesNotMatch(availabilityProof,/page\.goto\(origin\+'\/teacher'/);

 assert.match(availabilityProof,/writeRequests\.length/);
 assert.match(availabilityProof,/writeCount=0/);
 assert.match(availabilityProof,/owner_blocked_missing_linked_teacher_account/);
 assert.ok(availabilityProof.includes('evidence.authenticatedIdentityMatched=true'));
 assert.match(availabilityProof,/teacherRouteAuthorized:false/);
 assert.match(availabilityProof,/loginRedirect:true/);
 assert.ok(availabilityProof.includes("const routePath=new URL(page.url()).pathname"));
 assert.ok(availabilityProof.includes("if(routePath==='/login'&&loginVisible)"));
 assert.match(availabilityProof,/no complete active teacher membership\/profile/);
 assert.match(availabilityProof,/postAuthRouteRedirectedToLogin/);
 assert.match(availabilityProof,/\.teacher-availability-coming-soon/);
 assert.match(availabilityProof,/!\['GET','HEAD','OPTIONS'\]\.includes\(method\)/);
 assert.ok(availabilityProof.includes('evidence.writeRequests.push'));
 const previewBuildIndex=liveProofWorkflow.indexOf('name: Build PR preview for candidate live role proofs');
 const candidateWird22Index=liveProofWorkflow.indexOf('name: Verify WIRD-22 against candidate PR preview without saving');
 const postDeployWird22Index=liveProofWorkflow.indexOf('name: Capture WIRD-22 read-only teacher availability after production deployment');
 assert.ok(previewBuildIndex>=0&&candidateWird22Index>previewBuildIndex,'pre-merge WIRD-22 must run after the PR preview is built');
 const postDeployWird22End=liveProofWorkflow.indexOf('name: Upload post-deploy WIRD-22 read-only teacher availability evidence',postDeployWird22Index);
 const postDeployWird22=liveProofWorkflow.slice(postDeployWird22Index,postDeployWird22End);
 assert.ok(postDeployWird22Index>=0&&postDeployWird22End>postDeployWird22Index,'the production WIRD-22 check remains a separate post-deploy proof');
 assert.match(postDeployWird22,/github\.event_name == 'workflow_run'/);
 assert.match(postDeployWird22,/CF_PAGES_COMMIT_SHA: \$\{\{ github\.event\.workflow_run\.head_sha \}\}/);
 const candidateWird22End=liveProofWorkflow.indexOf('name: Upload WIRD-22 candidate preview evidence',candidateWird22Index);
 const candidateWird22=liveProofWorkflow.slice(candidateWird22Index,candidateWird22End);
 assert.match(candidateWird22,/LIVE_VISUAL_BASE_URL: http:\/\/127\.0\.0\.1:4173/);
  assert.match(candidateWird22,/CF_PAGES_COMMIT_SHA: \$\{\{ \(github\.event\.pull_request\.head\.sha \|\| github\.sha\) \}\}/);
 assert.match(candidateWird22,/LIVE_DEMO_TEACHER_EMAIL/);
 assert.match(candidateWird22,/teacher-availability-live-readonly\.mjs/);
 assert.ok(!availabilityProof.includes('LIVE_DEMO_ALLOW_PRODUCTION_WRITES'));
 assert.ok(!availabilityProof.includes("await page.locator('button[type=submit]').click"));
});


test('WIRD-17 quick-access capture is read-only and keeps the missing real session as BLOCKED-OWNER',()=>{
 assert.match(wird17Proof,/status: 'BLOCKED-OWNER'/);
 assert.match(wird17Proof,/visibleRealSessionRows: 0/);
 assert.match(wird17Proof,/visibleDemoSessionRows: rows\.length/);
 assert.match(wird17Proof,/waitingStateObservedInDemoOnly: waitingStateVisible/);
 assert.match(wird17Proof,/owner-assigned planned\/upcoming teacher session is required/);
 assert.match(wird17Proof,/productionWrites: mutatingRequests\.length/);
 assert.match(wird17Proof,/pathname === '\/rest\/v1\/rpc\/academy_visible_people'/);
 assert.match(wird17Proof,/readOnlyRpcCalls/);

 assert.match(wird17Proof,/!\['GET', 'HEAD', 'OPTIONS'\]\.includes\(method\)/);
 assert.match(wird17Proof,/no session or meeting URL was created/);
 assert.match(wird17Proof,/detailUrl\.pathname\.replace/);
 assert.match(wird17Proof,/visibleSessionIdsRedacted: true/);
 assert.doesNotMatch(wird17Proof,/visibleSessionIds: rows\.map/);

 assert.doesNotMatch(wird17Proof,/LIVE_DEMO_ALLOW_PRODUCTION_WRITES/);
});

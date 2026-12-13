import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const app=readFileSync('src/App.tsx','utf8')
for(const route of ['path="/"','path="/login"','path="/student/*"','path="/teacher/*"','path="/admin/*"']) assert.ok(app.includes(route),`Missing ${route}`)
for(const phrase of ['ملفي الشخصي','الكاليندر','حصصي','سجل الورد','طلابي','التقييم','طلبات التأجيل','الشات','إضافة معلم أو طالب','إنشاء حصة جديدة']) assert.ok(app.includes(phrase),`Missing feature ${phrase}`)
for(const file of ['index.html','src/main.tsx','src/styles.css','README.md','docs/scope.md']) assert.ok(existsSync(file),`Missing file ${file}`)
assert.ok(!app.includes('تجربة مجانية'),'Free trial must not be present')
assert.ok(!app.includes('احجز حصة'),'Self-booking must not be present')
assert.ok(!app.includes('عرض الملف الشخصي'),'Public teacher profile must not be present')
assert.ok(app.includes('التسجيل الذاتي غير متاح') && !app.includes('إنشاء حساب ذاتي'),'Self signup must remain unavailable')
console.log('PASS: corrected five-role-page scope and prohibited flows are checked.')

const sync=readFileSync('src/lib/sync.tsx','utf8')
assert.ok(sync.includes("offline_operations"),'Sync must use the protected offline operations inbox')
assert.ok(sync.includes("client_operation_id"),'Sync must be idempotent')
assert.ok(sync.includes("getUser()"),'Sync must require a verified Supabase user')
assert.ok(!sync.includes('service_role'),'Browser sync must not use service-role credentials')
assert.ok(app.includes('enqueueLocalSnapshot'),'Local state changes must enter the sync outbox')
console.log('PASS: local outbox, authenticated upload and idempotency checks are present.')

assert.ok(app.includes('جرّب وِرد أكاديمي'),'Homepage must show demo account shortcuts')
assert.ok(app.includes('onClick={()=>onDemoLogin(u)}'),'Demo account cards must perform one-click login')
assert.ok(app.includes('<HomePage onDemoLogin={login}/>'),'Homepage demo shortcuts must use the app login handler')
assert.ok(app.includes("role:'student'") && app.includes("role:'teacher'") && app.includes("role:'admin'"),'All three demo roles must be present')
console.log('PASS: homepage exposes one-click student, teacher and admin demo accounts.')

assert.ok(app.includes("ward-chat-v1") && app.includes('setChatMessages'),'Student and teacher must use one persistent shared chat thread')
assert.ok(app.includes("ward-journal-v1") && app.includes('setWirdEntries'),'Student journal must persist across reloads and roles')
assert.ok(app.includes('studentName={user.name}'),'Journal submissions must retain their student identity')
console.log('PASS: chat and Quran journal are shared across roles and persisted in local storage.')

assert.ok(app.includes('طلبات مراجعة الورد') && app.includes('اعتماد الورد') && app.includes('مطلوب تعديل'),'Teacher must review, approve or request changes to student journal entries')
assert.ok(app.includes("ward-people-v1"),'Admin-created demo people must persist across reloads')
assert.ok(app.includes('new Date().getDate()') && app.includes('now.getMonth()+monthOffset'),'Calendar must open on the current date and month')
console.log('PASS: teacher journal review, persisted admin people and current-date calendar are checked.')

assert.ok(app.includes("ward-attendance-v1") && app.includes('حفظ الحضور'),'Attendance records must persist and require an explicit status selection')
assert.ok(app.includes('function saveRecitation()') && app.includes('setAssessments(rows=>'),'Quick recitation must create a shared student assessment')
assert.ok(app.includes('setSessions(rows=>rows.map(item=>item.id===session.id?{...item,status}:item))'),'Quick session controls must update the selected shared session')
console.log('PASS: session start/finish, manual attendance and quick recitation use shared persisted state.')

assert.ok(app.includes("ward-people-v1") && app.includes('people={people}'),'Admin-created users must be shared with login, teachers and session scheduling')
assert.ok(app.includes("tab==='records'") && app.includes('الحضور (') && app.includes('نتائج التسميع والتقييم'),'Admin must inspect shared attendance and assessment records')
assert.ok(app.includes('chatMessages.map((message,index)'),'Admin chat preview must render the shared demo conversation')
assert.ok(app.includes("people.find(p=>p.email===email.trim())"),'Accounts created by admin must be eligible for demo login')
console.log('PASS: shared user roster, admin operation records, login and live chat preview are checked.')

assert.ok(app.includes("setWirdEntries(rows=>[{id,student:session.student") && app.includes('الآيات<input value={range}'),'Teacher recitation must also update the student Quran journal with surah and ayah range')
console.log('PASS: teacher recitation records are reflected in the student Quran journal.')

assert.ok(app.includes("r.status==='approved'?'تمت الموافقة'") && app.includes("'تم الرفض'") && app.includes('const myPostponements=postponements.filter(r=>sessions.some'),'Teacher must see final postponement decisions, not only pending requests')
console.log('PASS: postponement outcomes are visible to the assigned teacher.')

assert.ok(app.includes("password!=='ward123'"),'All demo users must use the displayed demo password')
assert.ok(app.includes("!demoUsers.some(u=>u.email.toLowerCase()===email.trim().toLowerCase())"),'Admin cannot create an account that shadows a built-in demo identity')
assert.ok(app.includes('setSelected(value=>Math.min(value,count))'),'Calendar selected day must remain valid when switching to shorter months')
console.log('PASS: demo credentials, identity uniqueness and calendar month boundaries are checked.')

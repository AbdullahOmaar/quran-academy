import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const app=readFileSync('src/App.tsx','utf8')
for(const route of ['path="/"','path="/login"','path="/student/*"','path="/teacher/*"','path="/admin/*"']) assert.ok(app.includes(route),`Missing ${route}`)
for(const phrase of ['ملفي الشخصي','الكاليندر','حصصي','سجل الورد','طلابي','التقييم','طلبات التأجيل','الشات','إضافة معلم أو طالب','إنشاء حصة جديدة']) assert.ok(app.includes(phrase),`Missing feature ${phrase}`)
for(const file of ['index.html','src/main.tsx','src/styles.css','README.md','docs/scope.md']) assert.ok(existsSync(file),`Missing file ${file}`)
assert.ok(!app.includes('تجربة مجانية'),'Free trial must not be present')
assert.ok(!app.includes('احجز حصة'),'Self-booking must not be present')
assert.ok(!app.includes('عرض الملف الشخصي'),'Public teacher profile must not be present')
assert.ok(!app.includes('إنشاء حساب'),'Self signup must not be present')
console.log('PASS: corrected five-role-page scope and prohibited flows are checked.')

const sync=readFileSync('src/lib/sync.tsx','utf8')
assert.ok(sync.includes("offline_operations"),'Sync must use the protected offline operations inbox')
assert.ok(sync.includes("client_operation_id"),'Sync must be idempotent')
assert.ok(sync.includes("getUser()"),'Sync must require a verified Supabase user')
assert.ok(!sync.includes('service_role'),'Browser sync must not use service-role credentials')
assert.ok(app.includes('enqueueLocalSnapshot'),'Local state changes must enter the sync outbox')
console.log('PASS: local outbox, authenticated upload and idempotency checks are present.')

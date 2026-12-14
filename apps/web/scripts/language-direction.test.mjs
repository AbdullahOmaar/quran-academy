import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')
const i18n = readFileSync(new URL('../src/i18n.ts', import.meta.url), 'utf8')

test('language preference is restored and applied to the full document', () => {
  assert.match(app, /useState<Language>\(readLanguage\)/)
  assert.match(app, /document\.documentElement\.lang=language/)
  assert.match(app, /document\.documentElement\.dir=direction/)
  assert.match(app, /document\.body\.dir=direction/)
  assert.match(app, /localStorage\.setItem\('ward-language-v1',language\)/)
  assert.match(i18n, /localStorage\.getItem\('ward-language-v1'\)/)
})

test('English direction overrides the legacy RTL shell rules without changing app-bar control order', () => {
  assert.ok(styles.includes(':root[dir="ltr"] #academy-drawer.sidebar{'))
  assert.ok(styles.includes(':root[dir="ltr"] .app-main{'))
  assert.ok(styles.includes(':root[dir="ltr"] .app-topbar>.top-actions{'))
  assert.match(app, /className="top-actions"><Link/)
})

test('the language control switches both ways without a route reload', () => {
  assert.match(app, /setLanguage\(value=>value==='ar'\?'en':'ar'\)/)
  assert.match(app, /className="top-translate-toggle"/)
})

test('English LTR anchors the desktop drawer to the left and slides it in from the left on mobile', () => {
  assert.ok(styles.includes(':root[dir="ltr"] #academy-drawer.sidebar{'))
  assert.ok(styles.includes('left:0!important;'))
  assert.ok(styles.includes('transform:translate3d(-110%,0,0)!important;'))
  assert.ok(styles.includes(':root[dir="ltr"] .app-main{margin-right:0!important;margin-left:255px!important;'))
})

test('English app shell translates shared drawer and greeting labels', () => {
  assert.match(app, /t\('common\.mainMenu'\)/)
  assert.match(app, /t\('common\.preferences'\)/)
  assert.match(app, /t\('common\.profile'\)/)
  assert.match(app, /t\('common\.welcome'\)/)
})


test('calendar controls, dates, and weekday labels follow the selected language', () => {
  const calendar = app.slice(app.indexOf('function CalendarView('), app.indexOf('\nfunction Journal(', app.indexOf('function CalendarView(')))
  assert.match(calendar, /const locale=language==='en'\?'en-US':'ar-EG'/)
  assert.match(calendar, /localizedDays=language==='en'\?\['Sun','Mon','Tue','Wed','Thu','Fri','Sat'\]:weekDays/)
  assert.match(calendar, /tr\('تقويم','Calendar'\)/)
  assert.match(calendar, /tr\('اليوم','Today'\)/)
  assert.match(calendar, /formatCalendarDate\(selected,\{month:'long',year:'numeric'\}\)/)
  assert.doesNotMatch(calendar, /toLocaleDateString\('ar-EG'/)
})

test('calendar localizes numeric time and date output while retaining 24-hour time values', () => {
  const calendar = app.slice(app.indexOf('function CalendarView('), app.indexOf('\nfunction Journal(', app.indexOf('function CalendarView(')))
  assert.match(calendar, /digits\(s\.time\)/)
  assert.match(calendar, /language==='en'\?String\(value\):formatDigits\(value\)/)
  assert.match(calendar, /formatCalendarSessionDate/)
})

test('Zoom join controls never expose an invalid URL and explain availability separately', () => {
  const calendar = app.slice(app.indexOf('function CalendarView('), app.indexOf('\nfunction Journal(', app.indexOf('function CalendarView(')))
  assert.match(calendar, /isValidZoomUrl\(s\.meetingUrl\)/)
  assert.match(calendar, /canJoinSession\(s\)/)
  assert.match(calendar, /A valid Zoom link has not been set for this class\./)
  assert.match(calendar, /The Zoom link becomes available 15 minutes before class/)
  assert.match(calendar, /rel="noopener noreferrer"/)
})


test('every literal Arabic Empty title and description has an English pair', () => {
  const emptyBlock = i18n.match(/const emptyStateEnglish: Record<string, string> = \{([\s\S]*?)\n\}/)?.[1] ?? ''
  const translated = new Set([...emptyBlock.matchAll(/^\s*'((?:\\.|[^'])*)'\s*:/gm)].map(match => match[1]))
  const emptyProps = [...app.matchAll(/<Empty\b([^>]*)\/?>/g)].map(match => match[1])
  const arabicLiterals = emptyProps.flatMap(props => [...props.matchAll(/\b(?:title|desc)="([^"]+)"/g)].map(match => match[1])).filter(value => /[\u0600-\u06ff]/.test(value))
  assert.ok(arabicLiterals.length > 0, 'Expected role empty-state copy to be audited')
  assert.deepEqual([...new Set(arabicLiterals.filter(value => !translated.has(value)))], [])
})

test('Empty renders copy from the active language and preserves Arabic as the source language', () => {
  assert.match(app, /function Empty\(\{title,desc\}:[^}]+\}\)\{const \{language\}=useAcademyLanguage\(\);return/)
  assert.match(app, /localizeEmptyText\(language,title\)/)
  assert.match(app, /localizeEmptyText\(language,desc\)/)
  assert.match(i18n, /language === 'en' \? \(emptyStateEnglish\[value\] \?\? value\) : value/)
})


test('student, teacher, and admin overview dashboards localize visible copy in English', () => {
  assert.match(app, /function StudentPage\([\s\S]*?const \{language\}=useAcademyLanguage\(\);const tr=/)
  assert.match(app, /function TeacherPage\([\s\S]*?const \{language\}=useAcademyLanguage\(\);const tr=/)
  assert.match(app, /function AdminPage\([\s\S]*?const \{language\}=useAcademyLanguage\(\);const tr=/)
  for (const pair of [
    ["مساحة الطالب","Student space"], ["ملخص رحلتك التعليمية.","A summary of your learning journey."],
    ["الحصص القادمة","Upcoming classes"], ["نسبة الحضور","Attendance rate"],
    ["مساحة المعلم","Teacher space"], ["طلابك المرتبطون بحصص","Students assigned to your classes"],
    ["إدارة الأكاديمية","Academy administration"], ["نظرة عامة","Overview"],
    ["الفواتير غير المسددة","Unpaid invoices"], ["يحتاج متابعة","Needs attention"]
  ]) {
    assert.ok(app.includes("tr('" + pair[0] + "','" + pair[1] + "')"), "Missing dashboard translation pair: " + pair.join(" / "))
  }
})


test('persisted language is applied before the application module mounts', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.match(html, /localStorage\.getItem\('ward-language-v1'\)/)
  assert.match(html, /document\.documentElement\.lang = language/)
  assert.match(html, /document\.documentElement\.dir = direction/)
  assert.ok(html.indexOf('localStorage.getItem') < html.indexOf('src="\/src\/main.tsx"'))
})


test('teacher and admin workflow actions expose English copy in the localization pass', () => {
  const requiredPairs = [
    "tr('الانضمام إلى Zoom','Join Zoom')",
    "tr('رابط Zoom غير متاح بعد','Zoom link is not available yet')",
    "tr('طلب تأجيل حصة','Request a class postponement')",
    "tr('الحصة','Class')",
    "tr('التاريخ البديل','Proposed date')",
    "tr('الوقت البديل','Proposed time')",
    "tr('سبب التأجيل','Reason for postponement')",
    "tr('إرسال طلب التأجيل','Send postponement request')",
    "tr('طلباتك السابقة','Your previous requests')",
    "tr('الحفظ','Memorization')",
    "tr('التجويد','Tajweed')",
    "tr('الطلاقة','Fluency')",
    "tr('التركيز','Focus')",
    "tr('محادثة تجريبية · محفوظة على هذا الجهاز','Demo conversation · saved on this device')",
    "tr('حاضر','Present')",
    "tr('غائب','Absent')",
    "tr('متأخر','Late')",
    "tr('معتذر','Excused')",
    "tr('بدء الحصة','Start class')",
    "tr('إنهاء الحصة','Finish class')",
    "tr('تقييم طالب','Assess a student')",
    "tr('تقييم طالب بعد الحصة','Assess student after class')",
    "tr('الحصة المكتملة','Completed class')",
    "tr('الطالب','Student')",
    "tr('لا يمكن تقييم الطالب قبل تسجيل حضوره في الحصة المكتملة.','A student can only be assessed after attendance is recorded for a completed class.')",
    "tr('لا توجد حصص مكتملة متاحة للتقييم حتى الآن.','There are no completed classes available for assessment yet.')",
    "tr('التقدير العام','Overall rating')",
    "tr('ملاحظات المعلم','Teacher notes')",
    "tr('الواجب القادم','Next assignment')",
    "tr('حفظ التقييم','Save assessment')",
    "tr('بانتظار المراجعة','Awaiting review')",
    "tr('اعتماد الورد','Approve Wird')",
    "tr('طلب تعديل','Request a change')",
    "tr('المحادثة مع','Conversation with')",
    "tr('فتح الملف الشخصي','Open profile')",
    "tr('متوسط التقييم المسجل','Recorded average rating')",
    "tr('فتح سجل التقييم','Open assessment history')",
    "tr('إضافة طالب أو معلم','Add a student or teacher')",
    "tr('إضافة معلم أو طالب','Add a teacher or student')",
    "tr('الاسم','Name')",
    "tr('البريد الإلكتروني','Email address')",
    "tr('رقم الهاتف المصري','Egyptian phone number')",
    "tr('نوع الحساب','Account type')",
    "tr('طالب','Student')",
    "tr('معلم','Teacher')",
    "tr('إنشاء الحساب','Create account')",
    "tr('إنشاء حلقة','Create group')",
    "tr('إنشاء حلقة جديدة','Create a new group')",
    "tr('اسم الحلقة','Group name')",
    "tr('السعة القصوى للطلاب','Maximum student capacity')",
    "tr('المحفّظ','Quran teacher')",
    "tr('الطلاب','Students')",
    "tr('على الكمبيوتر استخدم Ctrl أو Cmd لاختيار أكثر من طالب.','On desktop, use Ctrl or Cmd to select multiple students.')",
    "tr('نوع الحلقة','Group type')",
    "tr('أونلاين','Online')",
    "tr('حضوري','In person')",
    "tr('هجين','Hybrid')",
    "tr('أيام الحلقة','Group days')",
    "tr('الوقت','Time')",
    "tr('المدة بالدقائق','Duration in minutes')",
    "tr('رابط Zoom للحلقة','Group Zoom link')",
    "tr('إنشاء الحلقة','Create group')",
    "tr('تحديث رابط Zoom','Update Zoom link')",
    "tr('فتح رابط Zoom','Open Zoom link')",
    "tr('إنشاء حصة','Create class')",
    "tr('إنشاء حصة جديدة','Create a new class')",
    "tr('الحلقة','Group')",
    "tr('حصة فردية بدون حلقة','One-to-one class without a group')",
    "tr('عنوان الحصة','Class title')",
    "tr('المعلم','Teacher')",
    "tr('التاريخ','Date')",
    "tr('نوع الحصة','Class type')",
    "tr('رابط Zoom (مطلوب للأونلاين والهجين)','Zoom link (required for online and hybrid)')",
    "tr('إنشاء الحصة','Create class')",
    "tr('تُضاف الحصة لكل طلاب الحلقة وتظهر في تقويمهم وتقويم المحفّظ. يجب أن يوافق التاريخ أحد أيام الحلقة، ويُستخدم رابط Zoom للحصص الأونلاين والهجينة.','The class is added to every group member’s calendar and the teacher’s calendar. The date must match a group day. A Zoom link is used for online and hybrid classes.')",
    "tr('إلغاء','Cancel')",
    "tr('موافقة وتحديث الموعد','Approve and update schedule')",
    "tr('رفض','Reject')",
    "tr('عرض إداري','Admin view')",
    "tr('الاطلاع الإداري على المحادثات مخصص للإشراف وحماية سير العملية التعليمية.','Administrative chat access is reserved for supervision and safeguarding the learning process.')",
    "tr('الدفع الإلكتروني المباشر غير مفعّل؛ هذه المرحلة تسجل إثبات التحويل اليدوي ولا تخصم أي مبلغ تلقائيًا.','Direct online payments are not enabled. This stage records manual transfer proof and does not deduct any amount automatically.')",
    "tr('شهادة إنجاز','Certificate of achievement')",
    "tr('تاريخ الإصدار:','Issue date:')",
    "tr('طباعة الشهادة','Print certificate')",
    "tr('إرسال إشعار','Send notification')",
    "tr('المستلم','Recipient')",
    "tr('كل الأكاديمية','Entire academy')",
    "tr('عنوان الإشعار','Notification title')",
    "tr('نص الإشعار','Notification message')",
    "tr('إصدار فاتورة','Create invoice')",
    "tr('المبلغ بالجنيه','Amount (EGP)')",
    "tr('تاريخ الاستحقاق','Due date')",
    "tr('تأكيد الاستلام','Confirm receipt')",
    "tr('رفض الإثبات وإعادة الإرسال','Reject proof and request resubmission')",
    "tr('لا يوجد تكامل مع بوابة دفع أو خصم بنكي. تأكيد الاستلام إجراء إداري يدوي فقط.','There is no payment-gateway or bank-debit integration. Receipt confirmation is an administrative action only.')",
    "tr('إصدار شهادة','Issue certificate')",
    "tr('عنوان الإنجاز','Achievement title')",
    "tr('إصدار الشهادة','Issue certificate')",
    "tr('طباعة','Print')"
  ]
  for (const pair of requiredPairs) assert.ok(app.includes(pair), `Missing translation pair: ${pair}`)
})


test('dynamic review metadata is localized without translating user-provided names', () => {
  assert.ok(app.includes("tr('متوسط التقييم','Average rating')"))
  assert.ok(app.includes("tr('تقييمًا','reviews')"))
  assert.ok(app.includes("tr('المعلم:','Teacher:')"))
})

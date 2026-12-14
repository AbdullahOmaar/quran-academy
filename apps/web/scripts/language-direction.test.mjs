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
    assert.ok(app.includes("uiText('" + pair[0] + "','" + pair[1] + "')"), "Missing dashboard translation pair: " + pair.join(" / "))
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
    "uiText('الانضمام إلى Zoom','Join Zoom')",
    "uiText('رابط Zoom غير متاح بعد','Zoom link is not available yet')",
    "uiText('طلب تأجيل حصة','Request a class postponement')",
    "uiText('الحصة','Class')",
    "uiText('التاريخ البديل','Proposed date')",
    "uiText('الوقت البديل','Proposed time')",
    "uiText('سبب التأجيل','Reason for postponement')",
    "uiText('إرسال طلب التأجيل','Send postponement request')",
    "uiText('طلباتك السابقة','Your previous requests')",
    "uiText('الحفظ','Memorization')",
    "uiText('التجويد','Tajweed')",
    "uiText('الطلاقة','Fluency')",
    "uiText('التركيز','Focus')",
    "uiText('محادثة تجريبية · محفوظة على هذا الجهاز','Demo conversation · saved on this device')",
    "uiText('حاضر','Present')",
    "uiText('غائب','Absent')",
    "uiText('متأخر','Late')",
    "uiText('معتذر','Excused')",
    "uiText('بدء الحصة','Start class')",
    "uiText('إنهاء الحصة','Finish class')",
    "uiText('تقييم طالب','Assess a student')",
    "uiText('تقييم طالب بعد الحصة','Assess student after class')",
    "uiText('الحصة المكتملة','Completed class')",
    "uiText('الطالب','Student')",
    "uiText('لا يمكن تقييم الطالب قبل تسجيل حضوره في الحصة المكتملة.','A student can only be assessed after attendance is recorded for a completed class.')",
    "uiText('لا توجد حصص مكتملة متاحة للتقييم حتى الآن.','There are no completed classes available for assessment yet.')",
    "uiText('التقدير العام','Overall rating')",
    "uiText('ملاحظات المعلم','Teacher notes')",
    "uiText('الواجب القادم','Next assignment')",
    "uiText('حفظ التقييم','Save assessment')",
    "uiText('بانتظار المراجعة','Awaiting review')",
    "uiText('اعتماد الورد','Approve Wird')",
    "uiText('طلب تعديل','Request a change')",
    "uiText('المحادثة مع','Conversation with')",
    "uiText('فتح الملف الشخصي','Open profile')",
    "uiText('متوسط التقييم المسجل','Recorded average rating')",
    "uiText('فتح سجل التقييم','Open assessment history')",
    "uiText('إضافة طالب أو معلم','Add a student or teacher')",
    "uiText('إضافة معلم أو طالب','Add a teacher or student')",
    "uiText('الاسم','Name')",
    "uiText('البريد الإلكتروني','Email address')",
    "uiText('رقم الهاتف المصري','Egyptian phone number')",
    "uiText('نوع الحساب','Account type')",
    "uiText('طالب','Student')",
    "uiText('معلم','Teacher')",
    "uiText('إنشاء الحساب','Create account')",
    "uiText('إنشاء حلقة','Create group')",
    "uiText('إنشاء حلقة جديدة','Create a new group')",
    "uiText('اسم الحلقة','Group name')",
    "uiText('السعة القصوى للطلاب','Maximum student capacity')",
    "uiText('المحفّظ','Quran teacher')",
    "uiText('الطلاب','Students')",
    "uiText('على الكمبيوتر استخدم Ctrl أو Cmd لاختيار أكثر من طالب.','On desktop, use Ctrl or Cmd to select multiple students.')",
    "uiText('نوع الحلقة','Group type')",
    "uiText('أونلاين','Online')",
    "uiText('حضوري','In person')",
    "uiText('هجين','Hybrid')",
    "uiText('أيام الحلقة','Group days')",
    "uiText('الوقت','Time')",
    "uiText('المدة بالدقائق','Duration in minutes')",
    "uiText('رابط Zoom للحلقة','Group Zoom link')",
    "uiText('إنشاء الحلقة','Create group')",
    "uiText('تحديث رابط Zoom','Update Zoom link')",
    "uiText('فتح رابط Zoom','Open Zoom link')",
    "uiText('إنشاء حصة','Create class')",
    "uiText('إنشاء حصة جديدة','Create a new class')",
    "uiText('الحلقة','Group')",
    "uiText('حصة فردية بدون حلقة','One-to-one class without a group')",
    "uiText('عنوان الحصة','Class title')",
    "uiText('المعلم','Teacher')",
    "uiText('التاريخ','Date')",
    "uiText('نوع الحصة','Class type')",
    "uiText('رابط Zoom (مطلوب للأونلاين والهجين)','Zoom link (required for online and hybrid)')",
    "uiText('إنشاء الحصة','Create class')",
    "uiText('تُضاف الحصة لكل طلاب الحلقة وتظهر في تقويمهم وتقويم المحفّظ. يجب أن يوافق التاريخ أحد أيام الحلقة، ويُستخدم رابط Zoom للحصص الأونلاين والهجينة.','The class is added to every group member’s calendar and the teacher’s calendar. The date must match a group day. A Zoom link is used for online and hybrid classes.')",
    "uiText('إلغاء','Cancel')",
    "uiText('موافقة وتحديث الموعد','Approve and update schedule')",
    "uiText('رفض','Reject')",
    "uiText('عرض إداري','Admin view')",
    "uiText('الاطلاع الإداري على المحادثات مخصص للإشراف وحماية سير العملية التعليمية.','Administrative chat access is reserved for supervision and safeguarding the learning process.')",
    "uiText('الدفع الإلكتروني المباشر غير مفعّل؛ هذه المرحلة تسجل إثبات التحويل اليدوي ولا تخصم أي مبلغ تلقائيًا.','Direct online payments are not enabled. This stage records manual transfer proof and does not deduct any amount automatically.')",
    "uiText('شهادة إنجاز','Certificate of achievement')",
    "uiText('تاريخ الإصدار:','Issue date:')",
    "uiText('طباعة الشهادة','Print certificate')",
    "uiText('إرسال إشعار','Send notification')",
    "uiText('المستلم','Recipient')",
    "uiText('كل الأكاديمية','Entire academy')",
    "uiText('عنوان الإشعار','Notification title')",
    "uiText('نص الإشعار','Notification message')",
    "uiText('إصدار فاتورة','Create invoice')",
    "uiText('المبلغ بالجنيه','Amount (EGP)')",
    "uiText('تاريخ الاستحقاق','Due date')",
    "uiText('تأكيد الاستلام','Confirm receipt')",
    "uiText('رفض الإثبات وإعادة الإرسال','Reject proof and request resubmission')",
    "uiText('لا يوجد تكامل مع بوابة دفع أو خصم بنكي. تأكيد الاستلام إجراء إداري يدوي فقط.','There is no payment-gateway or bank-debit integration. Receipt confirmation is an administrative action only.')",
    "uiText('إصدار شهادة','Issue certificate')",
    "uiText('عنوان الإنجاز','Achievement title')",
    "uiText('إصدار الشهادة','Issue certificate')",
    "uiText('طباعة','Print')"
  ]
  for (const pair of requiredPairs) assert.ok(app.includes(pair), `Missing translation pair: ${pair}`)
})


test('dynamic review metadata is localized without translating user-provided names', () => {
  assert.ok(app.includes("uiText('متوسط التقييم','Average rating')"))
  assert.ok(app.includes("uiText('تقييمًا','reviews')"))
  assert.ok(app.includes("uiText('المعلم:','Teacher:')"))
})

import test from 'node:test'
import { readStyleSource } from './style-source.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../src/ScheduleWaitingState.tsx', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../src/lib/session-utils.ts', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../src/WirdEmpty.tsx', import.meta.url), 'utf8')
const adminOperations = readFileSync(new URL('../src/AdminOperationsCenter.tsx', import.meta.url), 'utf8')
const emptyComponent = readFileSync(new URL('../src/WirdEmpty.tsx', import.meta.url), 'utf8')
const styles = readStyleSource()
const designSystem = readFileSync(new URL('../src/design-system.css', import.meta.url), 'utf8')
const i18n = readFileSync(new URL('../src/i18n.ts', import.meta.url), 'utf8')
const languagePicker = readFileSync(new URL('../src/components/LanguagePicker.tsx', import.meta.url), 'utf8')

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
  assert.match(app, /className="top-actions"><button className="top-avatar top-avatar-button"/)
})

test('the language control offers explicit Arabic and English choices without a route reload', () => {
  assert.match(app, /LanguagePicker language=\{language\} setLanguage=\{setLanguage\}/)
  assert.match(languagePicker, /className="top-translate-toggle"/)
  assert.match(languagePicker, /className="notification-popover language-popover"/)
  assert.match(languagePicker, /setLanguage\('ar'\)/)
  assert.match(languagePicker, /setLanguage\('en'\)/)
  assert.match(languagePicker, /aria-pressed=\{language==='ar'\}/)
  assert.match(languagePicker, /aria-pressed=\{language==='en'\}/)
})

test('English LTR anchors the desktop drawer to the left and slides it in from the left on mobile', () => {
  assert.ok(styles.includes(':root[dir="ltr"] #academy-drawer.sidebar{'))
  assert.ok(styles.includes('left:0!important;'))
  assert.ok(styles.includes('transform:translate3d(-110%,0,0)!important;'))
  assert.match(designSystem, /\.app-shell>\.app-main\s*\{(?=[^}]*width:100%!important)(?=[^}]*margin:0!important)[^}]*\}/s)
  assert.doesNotMatch(designSystem, /\.app-shell>\.app-main\s*\{[^}]*margin:\s*0\s+255px/)
  assert.doesNotMatch(designSystem, /\.app-shell>\.app-main\{margin-right:225px!important/)
  assert.doesNotMatch(designSystem, /@media\(min-width:1051px\)\{html\[dir="ltr"\] \.app-main\{margin-left:255px\}\}/)
  assert.doesNotMatch(styles, /:root\[dir="ltr"\]\s*\.app-main\s*\{[^}]*margin-left:255px!important/s)
})

test('English app shell translates the shared drawer while the Nusuk app bar stays icon-only', () => {
  assert.match(app, /t\('common\.mainMenu'\)/)
  assert.match(app, /t\('common\.preferences'\)/)
  assert.match(app, /className="side-user-details drawer-profile-link"/)
  assert.doesNotMatch(app, /t\('common\.profile'\)/)
  assert.match(app, /className="top-actions"/)
  assert.doesNotMatch(app, /t\('common\.welcome'\)|top-date|topbar-greeting|topbar-username/)
})


test('calendar controls, dates, and weekday labels follow the selected language', () => {
  const calendar = app.slice(app.indexOf('function CalendarView('), app.indexOf('\nfunction Journal(', app.indexOf('function CalendarView(')))
  assert.match(calendar, /const locale=language==='en'\?'en-US':'ar-EG'/)
  assert.match(calendar, /localizedDays=language==='en'\?\['Sun','Mon','Tue','Wed','Thu','Fri','Sat'\]:weekDays/)
  assert.match(calendar, /uiText\('تقويم','Calendar'\)/)
  assert.match(calendar, /uiText\('اليوم','Today'\)/)
  assert.match(calendar, /formatCalendarDate\(selected,\{month:'long',year:'numeric'\}\)/)
  assert.doesNotMatch(calendar, /toLocaleDateString\('ar-EG'/)
})

test('calendar localizes numeric time and date output while retaining 24-hour time values', () => {
  const calendar = app.slice(app.indexOf('function CalendarView('), app.indexOf('\nfunction Journal(', app.indexOf('function CalendarView(')))
  assert.match(calendar, /digits\(s\.time\)/)
  assert.match(calendar, /formatLocaleDigits\(value,language\)/)
  assert.match(calendar, /formatCalendarSessionDate/)
})

test('Zoom and Google Meet join controls remain hidden until server verification succeeds', () => {
  const calendar = app.slice(app.indexOf('function CalendarView('), app.indexOf('\nfunction Journal(', app.indexOf('function CalendarView(')))
  assert.match(app, /function MeetingJoinControl\(\{session,role,presentation='inline'\}:/)
  assert.match(app, /verifyAcademySessionMeetingJoin\(session\.id\)/)
  assert.match(app, /canJoinSession\(session,verification\)/)
  assert.match(app, /meetingJoinLabel\(\)/)
  assert.match(app, /meetingStateLabel\(session,verification,false\)/)
  assert.match(app, /isValidMeetingUrl\(value:string,provider\?:'zoom'\|'meet'\)/)
  assert.match(calendar, /<MeetingJoinControl session=\{s\} role=\{role\}\/\>/)
  assert.ok(app.includes("uiText('بانتظار رابط المعلم','Waiting for the teacher link')") && app.includes("uiText('الرابط يظهر قبل الحصة بـ15 دقيقة','The link appears 15 minutes before class')"))
  assert.doesNotMatch(calendar, /href=\{s\.meetingUrl\}/)
  assert.match(app, /rel="noopener noreferrer"/)
})


test('every literal Arabic Empty title and description has an English pair', () => {
  const emptyBlock = i18n.match(/const emptyStateEnglish: Record<string, string> = \{([\s\S]*?)\n\}/)?.[1] ?? ''
  const translated = new Set([...emptyBlock.matchAll(/^\s*'((?:\\.|[^'])*)'\s*:/gm)].map(match => match[1]))
  const emptyProps = [...app.matchAll(/<(?:Wird)?Empty\b([^>]*)\/?>/g)].map(match => match[1])
  const localizedPairs = emptyProps.flatMap(props => [...props.matchAll(/\b(?:title|desc)=\{uiText\('([^']+)','([^']+)'\)\}/g)].map(match => ({ ar: match[1], en: match[2] })))
  const legacyArabicLiterals = emptyProps.flatMap(props => [...props.matchAll(/\b(?:title|desc)="([^"]+)"/g)].map(match => match[1])).filter(value => /[\u0600-\u06ff]/.test(value))
  assert.ok(emptyProps.length > 0, 'Expected role empty-state components to be audited')
  assert.deepEqual(legacyArabicLiterals.filter(value => !translated.has(value)), [])
  assert.ok(localizedPairs.every(pair => pair.en.trim().length > 0), 'Every localized empty-state title/description must have English copy')
})

test('WirdEmpty renders copy from the active language and preserves Arabic as the source language', () => {
  assert.match(emptyComponent, /desc\.trim\(\)\|\|fallback/)
  assert.match(emptyComponent, /const fallback=language==='en'\?'More details will appear here when available\.'/)
  assert.match(emptyComponent, /localizeEmptyText\(language,title\)/)
  assert.match(i18n, /language === 'en' \? \(emptyStateEnglish\[value\] \?\? value\) : value/)
})


test('student, teacher, and admin overview dashboards localize visible copy in English', () => {
  for (const [component, nextComponent] of [['StudentPage','TeacherPage'],['TeacherPage','AdminPage'],['AdminPage','App']]) {
    const componentStart = app.indexOf('function ' + component + '(')
    const componentEnd = nextComponent === 'App' ? app.lastIndexOf('export default function App(') : app.indexOf('function ' + nextComponent + '(', componentStart + 1)
    assert.ok(componentStart >= 0 && componentEnd > componentStart && app.slice(componentStart, componentEnd).includes('uiText('), component + ' must use the shared active-language translation helper')
  }
  for (const pair of [
    ["مساحة الطالب","Student space"], ["ملخص رحلتك التعليمية.","Your learning journey."],
    ["الحصص القادمة","Upcoming classes"], ["نسبة الحضور","Attendance rate"],
    ["مساحة المعلم","Teacher space"], ["طلابك المرتبطون بحصص","Students assigned to your classes"],
    ["إدارة الأكاديمية","Academy administration"], ["نظرة عامة","Overview"],
    ["يحتاج متابعة","Needs attention"]
  ]) {
    assert.ok(app.includes("uiText('" + pair[0] + "','" + pair[1] + "')"), "Missing dashboard translation pair: " + pair.join(" / "))
  }
  assert.ok(adminOperations.includes("tx('فواتير غير مسددة','Unpaid invoices')"), 'Unpaid invoice copy remains translated in the dedicated operations center, not duplicated on the compact overview')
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
    "uiText('انضم الآن','Join now')",
    "uiText('حصة حضورية','In-person class')",
    "uiText('بانتظار رابط المعلم','Waiting for the teacher link')",
    "uiText('الرابط يظهر قبل الحصة بـ15 دقيقة','The link appears 15 minutes before class')",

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
    "uiText('محادثة محفوظة على هذا الجهاز','Conversation saved on this device')",
    "uiText('حاضر','Present')",
    "uiText('غائب','Absent')",
    "uiText('متأخر','Late')",
    "uiText('معتذر','Excused')",
    "uiText('بدء الحصة','Start class')",
    "uiText('إنهاء الحصة','End class')",
    "uiText('تقييم طالب','Assess student')",
    "uiText('تقييم طالب بعد الحصة','Post-class student assessment')",
    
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
    "uiText('تحديث رابط الاجتماع','Update meeting link')",
    "uiText('انضم الآن','Join now')",
    "uiText('إنشاء حصة','Create class')",
    "uiText('إنشاء حصة جديدة','Create a new class')",
    "uiText('الحلقة','Group')",
    "uiText('حصة فردية بدون حلقة','One-to-one class without a group')",
    "uiText('عنوان الحصة','Class title')",
    "uiText('المعلم','Teacher')",
    "uiText('التاريخ','Date')",
    "uiText('نوع الحصة','Class type')",
    "uiText('رابط Google Meet','Google Meet URL')",
    "uiText('إنشاء الحصة','Create class')",
    "uiText('تظهر الحصة في تقويم الطلاب والمحفّظ. اختر يومًا من أيام الحلقة.','Classes appear on the group and teacher calendars. Choose a group day.')",
    "uiText('إلغاء','Cancel')",
    "uiText('موافقة وتحديث الموعد','Approve and update schedule')",
    "uiText('رفض','Reject')",
    "uiText('عرض إداري','Admin view')",
    "uiText('الاطلاع الإداري على المحادثات مخصص للإشراف وحماية سير العملية التعليمية.','Administrative chat access is reserved for supervision and safeguarding the learning process.')",
    "uiText('الدفع الإلكتروني المباشر غير متاح بعد. يمكنك إرسال إثبات التحويل اليدوي لمراجعته، دون أي خصم تلقائي.','Direct online payment is not available yet. You can submit a manual transfer proof for review; no automatic debit takes place.')",
    "uiText('شهادة إنجاز','Certificate of achievement')",
    "uiText('تاريخ الإصدار:','Issue date:')",
    "uiText('طباعة الشهادة','Print certificate')",
    "uiText('إرسال إشعار','Send notification')",
    "uiText('المستلم','Recipient')",
    "uiText('كل الأكاديمية','Entire academy')",
    "uiText('عنوان الإشعار','Alert title')",
    "uiText('نص الإشعار','Alert message')",
    "uiText('إصدار فاتورة','Create invoice')",
    "uiText('المبلغ','Amount')",
    "uiText('رمز العملة (3 أحرف)','Currency code (3 letters)')",
    "uiText('تاريخ الاستحقاق','Due date')",
    "uiText('تأكيد الاستلام','Confirm receipt')",
    "uiText('رفض الإثبات وإعادة الإرسال','Reject proof and request resubmission')",
    "uiText('لا يوجد دفع إلكتروني؛ تأكيد الاستلام يدوي من الإدارة.','No online payment; the admin confirms receipts manually.')",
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


test('role route headings, descriptions, placeholders, and accessibility labels are localized', () => {
  const pairs = [
    "uiText('صورة الملف الشخصي','Profile photo')",
    "uiText('الإشعارات','Notifications')",
    "uiText('إغلاق القائمة','Close menu')",
    "uiText('التعلم والمتابعة','Learning and progress')",
    "uiText('حصصي','My classes')",
    "uiText('الحصص القادمة والسابقة المسجلة على حسابك.','Your upcoming and previous scheduled classes.')",
    "uiText('الحصص القادمة','Upcoming classes')",
    "text('لا توجد حصص قادمة','No upcoming classes')",
    "text('لا توجد حصص في هذا اليوم','No classes on this day')",
    "text('يمكنك الانتقال إلى أقرب حصة قادمة.','Select the next scheduled class to view its date and time.')",
    "text('ستظهر الحصة القادمة هنا بعد إسنادها إلى حسابك. وتظل الحصص السابقة ظاهرة في قسمها أدناه.','Your next class will appear here once assigned to your account. Previous classes remain listed below.')",
    "uiText('الحصص السابقة','Previous classes')",
    "uiText('لا توجد حصص سابقة','No previous classes')",
    "uiText('ستظهر الحصص بعد إتمامها.','Completed classes will appear here.')",
    "uiText('طلب تأجيل حصة','Request a class postponement')",
    "uiText('اكتب سبب طلب التأجيل.','Explain why you are requesting a postponement.')",
    "text('لا توجد حصة قابلة للتأجيل','No class available to postpone')",
    "text('يظهر نموذج التأجيل فقط لحصة حقيقية مجدولة. ستتمكن من إرسال الطلب بعد إسناد حصة بحالة مجدولة إلى حسابك.','The postponement form is available only for a real scheduled class. You can request a change once a planned class is assigned to your account.')",
    "uiText('متابعة مستواك','Track your progress')",
    "uiText('التقييمات','Assessments')",
    "uiText('هنا تظهر تقييمات معلمك المسجلة بعد الحصص؛ لا يتيح حساب الطالب إنشاء أو تعديل تقييم أكاديمي.','Your teacher’s assessments appear here after classes. Student accounts cannot create or edit academic assessments.')",
    "uiText('تقييمات المعلم','Teacher assessments')",
    "uiText('لا توجد تقييمات بعد','No assessments yet')",
    "uiText('سيظهر تقييم المعلم هنا بعد تسجيله.','Your teacher’s assessment will appear here once recorded.')",
    "uiText('رسائل المحادثة','Chat messages')",
    "uiText('لا توجد رسائل بعد','No messages yet')",
    "uiText('ابدأ المحادثة برسالة جديدة.','Start the conversation with a new message.')",
    "uiText('اكتب رسالتك هنا...','Write your message...')",
    "uiText('اكتب رسالة','Write a message')",
    "uiText('إرسال الرسالة','Send message')",
    "uiText('إدارة الحصة','Run the lesson')",
    "uiText('حصصي المسندة','My assigned classes')",
    "uiText('قائمة الطلاب','Student list')",
    "uiText('طلابي','My students')",
    "uiText('الطلاب المسندون إليك من إدارة الأكاديمية.','Students assigned to you by the academy administration.')",
    "uiText('لا يوجد طلاب مسندون','No students assigned')",
    "uiText('ستظهر هنا أسماء الطلاب المرتبطين بحصصك.','Students linked to your classes will appear here.')",
    "uiText('متابعة الأداء','Performance tracking')",
    "uiText('تقييم الطلاب','Student assessments')",
    "uiText('التقييم والواجب.','Assessment and homework.')",
    "uiText('الحفظ، التجويد، التركيز، نقاط التحسن...','Memorization, Tajweed, focus, areas to improve...')",
    "uiText('المطلوب مراجعته قبل الحصة القادمة.','What should be reviewed before the next class.')",
    "uiText('لا توجد أوراد معلقة','No Wird entries awaiting review')",
    "uiText('ستظهر هنا أوراد الطلاب الجديدة للمراجعة.','New student Wird entries awaiting review will appear here.')",
    "uiText('آراء الطلاب','Student feedback')",
    "uiText('تقييم المعلم','Teacher rating')",
    "uiText('آراء الطلاب بعد إتمام الحصص.','Student feedback after completed classes.')",
    "uiText('أحدث التقييمات','Latest assessments')",
    "uiText('ستظهر آراء الطلاب هنا بعد تقييمهم للحصص المكتملة.','Student feedback will appear here after they review completed classes.')",
    "uiText('التواصل','Communication')",
    "uiText('الشات','Chat')",
    "uiText('رسائل الطلاب ومتابعة استفساراتهم.','Student messages and follow-up questions.')",
    "uiText('لا يوجد طلاب للمراسلة','No students to message')",
    "uiText('ستظهر محادثات الطلاب المرتبطين بحصصك.','Conversations with students assigned to your classes will appear here.')",
    "uiText('إدارة الأكاديمية','Academy administration')",
    "uiText('إدارة الحسابات','Account management')",
    "uiText('المستخدمون','Users')",
    "uiText('أنشئ حسابات المعلمين والطلاب؛ لا يوجد تسجيل ذاتي.','Create teacher and student accounts. Self-registration is disabled.')",
    "uiText('الاسم بالكامل','Full name')",
    "uiText('تنظيم الحلقات','Group management')",
    "uiText('الحلقات والجداول','Groups and schedules')",
    "uiText('أنشئ الحلقة وحدد المحفّظ والطلاب ونوعها وأيامها ورابط الاجتماع عند الحاجة. تُستخدم بيانات الحلقة عند إنشاء الحصص.','Create a group and choose its teacher, students, type, days, and meeting link when needed. Group details are used when scheduling classes.')",
    "uiText('مثال: حلقة النور','Example: Al-Noor group')",
    "uiText('جدول الأكاديمية','Academy schedule')",
    "uiText('الكاليندر العام','Academy calendar')",
    "uiText('عرض كل حصص الأكاديمية حسب اليوم والأسبوع والشهر.','View all academy classes by day, week, or month.')",
    "uiText('جدولة التعليم','Class scheduling')",
    "uiText('إنشاء وإدارة الحصص','Create and manage classes')",
    "uiText('الأدمن ينشئ الحصة ويربطها بالطالب والمعلم.','Admins create classes and assign students and teachers.')",
    "uiText('مثال: حفظ سورة البقرة','Example: Memorize Surah Al-Baqarah')",
    "uiText('إدارة الطلبات','Request management')",
    "uiText('الموافقة على التأجيل','Postponement approvals')",
    "uiText('راجع سبب الطلب وقرر الموافقة أو الرفض. القرار من صلاحيات الأدمن.','Review the reason and approve or reject the request. This decision is restricted to admins.')",
    "uiText('طلبات التأجيل','Postponement requests')",
    "uiText('لا توجد طلبات','No requests')",
    "uiText('ستظهر هنا طلبات التأجيل التي يرسلها الطلاب.','Student postponement requests will appear here.')",
    "uiText('متابعة التشغيل','Operations monitoring')",
    "uiText('سجلات الأكاديمية','Academy records')",
    "uiText('مراجعة الحضور والتسميع والورد وتقييمات المعلمين من السجلات المشتركة.','Review attendance, recitation, Wird, and teacher assessments from shared records.')",
    "uiText('لا توجد سجلات حضور','No attendance records')",
    "uiText('ستظهر هنا الحالات التي يسجلها المعلم يدويًا.','Statuses recorded manually by teachers will appear here.')",
    "uiText('لا توجد تقييمات','No assessments')",
    "uiText('ستظهر نتائج التسميع والتقييم بعد تسجيلها.','Recitation and assessment results will appear here once recorded.')",
    "uiText('سجل الورد فارغ','Wird journal is empty')",
    "uiText('ستظهر إدخالات الطلاب هنا.','Student entries will appear here.')",
    "uiText('لا توجد تقييمات معلمين','No teacher assessments')",
    "uiText('ستظهر آراء الطلاب بعد تقييم الحصص المكتملة.','Student reviews will appear here after completed classes are rated.')",
    "uiText('الإشراف والتواصل','Supervision and communication')",
    "uiText('عرض محادثات الأكاديمية ومتابعة التواصل بين الطلاب والمعلمين.','Review academy conversations and communication between students and teachers.')",
    "uiText('الحساب المالي','Finance')",
    "uiText('المدفوعات والفواتير','Payments and invoices')",
    "uiText('راجع مستحقاتك وأرسل مرجع التحويل لمراجعته من الإدارة.','Review your dues and submit a transfer reference for administrative review.')",
    "uiText('فواتيرك','Your invoices')",
    "uiText('رقم مرجع التحويل / InstaPay','Transfer reference / InstaPay')",
    "uiText('لا توجد فواتير','No invoices')",
    "uiText('ستظهر الفواتير التي تصدرها إدارة الأكاديمية هنا.','Invoices issued by the academy will appear here.')",
    "uiText('إنجازاتك','Your achievements')",
    "uiText('الشهادات','Certificates')",
    "uiText('الشهادات التي أصدرتها إدارة الأكاديمية باسمك.','Certificates issued to you by the academy.')",
    "uiText('لا توجد شهادات بعد','No certificates yet')",
    "uiText('ستظهر شهاداتك هنا عند إصدارها من الإدارة.','Your certificates will appear here once issued by the administration.')",
    "uiText('التواصل مع المستخدمين','User communication')",
    "uiText('إرسال الإشعارات','Send notifications')",
    "uiText('أرسل تنبيهًا لكل الأكاديمية أو لطالب أو معلم محدد.','Send an alert to the entire academy or to a specific student or teacher.')",
    "uiText('الإشعارات المرسلة','Sent notifications')",
    "uiText('لا توجد إشعارات','No notifications')",
    "uiText('ابدأ بإرسال أول إشعار.','Send your first notification to get started.')",
    "uiText('الشؤون المالية','Financial affairs')",
    "uiText('الدفع والفواتير','Payments and billing')",
    "uiText('أنشئ فاتورة وسجّل مراجعة إثباتات التحويل يدويًا.','Create an invoice and manually review transfer proofs.')",
    "uiText('الفواتير وإثباتات الدفع','Invoices and payment proofs')",
    "uiText('أنشئ فاتورة للطالب لبدء متابعة الدفع.','Create an invoice for a student to start tracking payment.')",
    "uiText('إنجازات الطلاب','Student achievements')",
    "uiText('معيار الإصدار: حصة مكتملة واحدة على الأقل وتقييم معلم مرتبط بها.','Issuance criteria: at least one completed class and a linked teacher assessment.')",
    "uiText('الشهادات الصادرة','Issued certificates')",
    "uiText('لم تصدر شهادات','No certificates issued')",
    "uiText('ستظهر الشهادات هنا بعد إصدارها.','Issued certificates will appear here.')",
    "uiText('جارٍ تحميل وِرد أكاديمي','Loading Wird Academy')"
  ]
  for (const pair of pairs) assert.ok(app.includes(pair), `Missing route translation: ${pair}`)
})


test('session status and delivery mode labels follow the active language', () => {
  assert.ok(app.includes("function sessionStatusLabel(status:SessionRecord['status']){const labels=readLanguage()==='en'?{planned:'Scheduled',active:'In progress',completed:'Completed',cancelled:'Cancelled'}"))
  assert.ok(app.includes("function sessionModeLabel(mode:SessionRecord['mode']){const labels=readLanguage()==='en'?{online:'Online',hybrid:'Hybrid',in_person:'In person'}"))
})

import { useSyncExternalStore } from 'react'
export type Language = 'ar' | 'en'
export type TranslationKey =
  | 'theme.light' | 'theme.dark' | 'language.ar' | 'language.en'
  | 'reminders.enable' | 'reminders.enabled' | 'reminders.blocked' | 'reminders.permission'
  | 'nav.overview' | 'nav.profile' | 'nav.calendar' | 'nav.classes' | 'nav.journal' | 'nav.evaluations' | 'nav.chat' | 'nav.students' | 'nav.reviews' | 'nav.people' | 'nav.sessions' | 'nav.postponements' | 'nav.records' | 'nav.payments' | 'nav.certificates' | 'nav.groups' | 'nav.notifications' | 'nav.reports' | 'nav.studentEvaluations'
  | 'common.logout' | 'common.notifications' | 'common.close' | 'common.markRead' | 'common.noNotifications' | 'common.welcome' | 'common.mainMenu' | 'common.preferences' | 'common.profile' | 'common.addOrChangePhoto' | 'common.closeMenu' | 'common.openMenu' | 'common.theme' | 'common.remindersOff' | 'common.remindersOn' | 'common.enabled' | 'common.disabled'
  | 'reminders.title' | 'reminders.body'
  | 'public.login' | 'public.homeEyebrow' | 'public.homeTitle' | 'public.homeDescription' | 'public.enterAcademy' | 'public.trust' | 'public.artTitle' | 'public.artSubtitle' | 'public.tryWard' | 'public.demoHeading' | 'public.demoDescription' | 'public.demoBadge' | 'public.demoTry' | 'public.demoNote' | 'public.featureLearning' | 'public.featureLearningDesc' | 'public.featureSchedule' | 'public.featureScheduleDesc' | 'public.featureJourney' | 'public.featureJourneyDesc' | 'public.featureCommunication' | 'public.featureCommunicationDesc' | 'public.footer'
  | 'login.welcomeBack' | 'login.title' | 'login.description' | 'login.eyebrow' | 'login.heading' | 'login.intro' | 'login.email' | 'login.password' | 'login.submit' | 'login.noSelfSignup' | 'login.demoAccounts' | 'login.demoPassword' | 'login.errorAuth' | 'login.errorSetup' | 'login.errorCredentials' | 'login.forgotPassword'
  | 'recovery.eyebrow' | 'recovery.title' | 'recovery.description' | 'recovery.updateTitle' | 'recovery.updateDescription' | 'recovery.newPassword' | 'recovery.confirmPassword' | 'recovery.sendButton' | 'recovery.updateButton' | 'recovery.working' | 'recovery.checking' | 'recovery.sent' | 'recovery.updated' | 'recovery.passwordMin' | 'recovery.passwordMismatch' | 'recovery.error' | 'recovery.backToLogin'

export const translations: Record<Language, Record<TranslationKey, string>> = {
  ar: {
    'theme.light':'الوضع الفاتح','theme.dark':'الوضع الداكن','language.ar':'العربية','language.en':'English',
    'reminders.enable':'تفعيل تذكير الحصة','reminders.enabled':'تذكير الحصص مفعّل','reminders.blocked':'إشعارات المتصفح محظورة','reminders.permission':'اسمح بإشعارات المتصفح لتلقي التذكير',
    'nav.overview':'نظرة عامة','nav.profile':'ملفي الشخصي','nav.calendar':'التقويم','nav.classes':'حصصي','nav.journal':'سجل الورد','nav.evaluations':'التقييمات','nav.chat':'المحادثات','nav.students':'طلابي','nav.reviews':'التقييم','nav.people':'المستخدمون','nav.sessions':'الحصص','nav.postponements':'طلبات التأجيل','nav.records':'سجلات التشغيل','nav.payments':'المدفوعات','nav.certificates':'الشهادات','nav.groups':'الحلقات','nav.notifications':'الإشعارات','nav.reports':'التقارير','nav.studentEvaluations':'تقييم الطلاب',
    'common.logout':'تسجيل الخروج','common.notifications':'الإشعارات','common.close':'إغلاق','common.markRead':'تحديد كمقروء','common.noNotifications':'لا توجد إشعارات حتى الآن.','common.welcome':'مرحبًا','common.mainMenu':'القائمة الرئيسية','common.preferences':'التفضيلات','common.profile':'الملف الشخصي','common.addOrChangePhoto':'إضافة أو تغيير صورة الملف الشخصي','common.closeMenu':'إغلاق القائمة','common.openMenu':'فتح القائمة','common.theme':'تغيير الوضع','common.remindersOff':'إيقاف تذكير الحصص','common.remindersOn':'تفعيل تذكير الحصص','common.enabled':'مفعّل','common.disabled':'متوقف',
    'reminders.title':'موعد الحصة قريب','reminders.body':'تبدأ حصتك بعد 15 دقيقة.',
    'public.login':'دخول الأكاديمية','public.homeEyebrow':'أكاديمية متخصصة في تعليم القرآن الكريم','public.homeTitle':'رحلتك مع القرآن\nتبدأ بوِرد','public.homeDescription':'بيئة تعليمية تجمع الطالب والمعلم في رحلة واضحة؛ حصص منظمة، ومتابعة مستمرة، وسجلّ يوثّق كل خطوة في طريق الحفظ والإتقان.','public.enterAcademy':'الدخول إلى الأكاديمية','public.trust':'منصة تعليمية بإدارة أكاديمية ومتابعة موثوقة','public.artTitle':'خطوة ثابتة كل يوم','public.artSubtitle':'تعلم · حفظ · مراجعة · إتقان','public.tryWard':'جرّب وِرد أكاديمي','public.demoHeading':'اختار حساب وابدأ التجربة','public.demoDescription':'حسابات تجريبية جاهزة؛ الدخول مباشر بدون إدخال بيانات.','public.demoBadge':'بيئة تجريبية','public.demoTry':'جرّب كـ','public.demoNote':'هذه حسابات عرض ببيانات تجريبية وليست حسابات مستخدمين حقيقية.','public.featureLearning':'تعليم منظم','public.featureLearningDesc':'حصص ومتابعة بإشراف المعلم','public.featureSchedule':'مواعيد واضحة','public.featureScheduleDesc':'تقويم موحد للحصص والتأجيلات','public.featureJourney':'رحلة قرآنية','public.featureJourneyDesc':'حفظ ومراجعة وإتقان','public.featureCommunication':'تواصل مباشر','public.featureCommunicationDesc':'قنوات تواصل بين الطالب والمعلم والإدارة','public.footer':'وِردٌ يتجدد، وأثرٌ يبقى.',
    'login.welcomeBack':'مرحبًا بعودتك','login.title':'أهلًا بك في وِرد أكاديمي','login.description':'تابع رحلتك التعليمية من مكان واحد، وارجع إلى حصصك وسجل وردك وتواصلك.','login.eyebrow':'بوابة الدخول','login.heading':'تسجيل الدخول','login.intro':'أدخل بيانات الحساب التي وفرتها لك إدارة الأكاديمية.','login.email':'البريد الإلكتروني','login.password':'كلمة المرور','login.submit':'دخول','login.noSelfSignup':'التسجيل الذاتي غير متاح. الحسابات ينشئها الأدمن فقط.','login.demoAccounts':'حسابات العرض التجريبية','login.demoPassword':'كلمة المرور للحسابات التجريبية: ward123','login.errorAuth':'تعذر تسجيل الدخول إلى الأكاديمية.','login.errorSetup':'تسجيل الدخول الأكاديمي غير مهيأ في هذه البيئة.','login.errorCredentials':'بيانات الدخول غير صحيحة.','login.forgotPassword':'نسيت كلمة المرور؟',
    'recovery.eyebrow':'استعادة الحساب','recovery.title':'استعادة كلمة المرور','recovery.description':'اكتب بريد حسابك وسنرسل رابطًا آمنًا لإعادة تعيين كلمة المرور.','recovery.updateTitle':'اختر كلمة مرور جديدة','recovery.updateDescription':'اكتب كلمة مرور جديدة لا تقل عن 8 أحرف.','recovery.newPassword':'كلمة المرور الجديدة','recovery.confirmPassword':'تأكيد كلمة المرور','recovery.sendButton':'إرسال رابط الاستعادة','recovery.updateButton':'حفظ كلمة المرور الجديدة','recovery.working':'جارٍ التنفيذ...','recovery.checking':'جارٍ التحقق من رابط الاستعادة...','recovery.sent':'إذا كان البريد مسجلًا، فسيصلك رابط آمن لإعادة تعيين كلمة المرور.','recovery.updated':'تم تحديث كلمة المرور. يمكنك تسجيل الدخول الآن.','recovery.passwordMin':'كلمة المرور يجب ألا تقل عن 8 أحرف.','recovery.passwordMismatch':'كلمتا المرور غير متطابقتين.','recovery.error':'تعذر إكمال استعادة كلمة المرور.','recovery.backToLogin':'العودة إلى تسجيل الدخول'
  },
  en: {
    'theme.light':'Light mode','theme.dark':'Dark mode','language.ar':'العربية','language.en':'English',
    'reminders.enable':'Enable class reminders','reminders.enabled':'Class reminders enabled','reminders.blocked':'Browser notifications are blocked','reminders.permission':'Allow browser notifications to receive reminders',
    'nav.overview':'Overview','nav.profile':'My profile','nav.calendar':'Calendar','nav.classes':'My classes','nav.journal':'Wird journal','nav.evaluations':'Evaluations','nav.chat':'Messages','nav.students':'My students','nav.reviews':'Reviews','nav.people':'People','nav.sessions':'Sessions','nav.postponements':'Reschedule requests','nav.records':'Activity records','nav.payments':'Payments','nav.certificates':'Certificates','nav.groups':'Groups','nav.notifications':'Notifications','nav.reports':'Reports','nav.studentEvaluations':'Student evaluations',
    'common.logout':'Log out','common.notifications':'Notifications','common.close':'Close','common.markRead':'Mark as read','common.noNotifications':'No notifications yet.','common.welcome':'Welcome','common.mainMenu':'Main menu','common.preferences':'Preferences','common.profile':'My profile','common.addOrChangePhoto':'Add or change profile photo','common.closeMenu':'Close menu','common.openMenu':'Open menu','common.theme':'Change theme','common.remindersOff':'Turn off class reminders','common.remindersOn':'Enable class reminders','common.enabled':'Enabled','common.disabled':'Disabled',
    'reminders.title':'Your class is coming up','reminders.body':'Your class starts in 15 minutes.',
    'public.login':'Academy login','public.homeEyebrow':'A dedicated academy for learning the Quran','public.homeTitle':'Your Quran journey\nstarts with Wird','public.homeDescription':'A guided learning environment that brings students and teachers together through organized lessons, ongoing follow-up, and a record of every step toward memorization and mastery.','public.enterAcademy':'Enter the academy','public.trust':'A trusted learning platform managed by the academy','public.artTitle':'One steady step every day','public.artSubtitle':'Learn · Memorize · Review · Excel','public.tryWard':'Try Wird Academy','public.demoHeading':'Choose an account to explore','public.demoDescription':'Ready-to-use demo accounts. Sign in instantly without entering credentials.','public.demoBadge':'Demo environment','public.demoTry':'Continue as','public.demoNote':'These are demo accounts with sample data, not real user accounts.','public.featureLearning':'Structured learning','public.featureLearningDesc':'Lessons and follow-up with a teacher','public.featureSchedule':'Clear scheduling','public.featureScheduleDesc':'One calendar for lessons and rescheduling','public.featureJourney':'A Quran journey','public.featureJourneyDesc':'Memorization, review, and mastery','public.featureCommunication':'Direct communication','public.featureCommunicationDesc':'Communication between students, teachers, and the academy','public.footer':'A Wird renewed, an impact that remains.',
    'login.welcomeBack':'Welcome back','login.title':'Welcome to Wird Academy','login.description':'Continue your learning journey in one place. Return to your lessons, Wird journal, and conversations.','login.eyebrow':'Sign in','login.heading':'Log in','login.intro':'Enter the account details provided by the academy administration.','login.email':'Email address','login.password':'Password','login.submit':'Sign in','login.noSelfSignup':'Self-registration is unavailable. Accounts are created by the academy admin.','login.demoAccounts':'Demo accounts','login.demoPassword':'Demo account password: ward123','login.errorAuth':'Unable to sign in to the academy.','login.errorSetup':'Academy sign-in is not configured in this environment.','login.errorCredentials':'The email or password is incorrect.','login.forgotPassword':'Forgot password?',
    'recovery.eyebrow':'Account recovery','recovery.title':'Reset your password','recovery.description':'Enter your account email and we will send a secure password reset link.','recovery.updateTitle':'Choose a new password','recovery.updateDescription':'Enter a new password with at least 8 characters.','recovery.newPassword':'New password','recovery.confirmPassword':'Confirm password','recovery.sendButton':'Send recovery link','recovery.updateButton':'Save new password','recovery.working':'Working...','recovery.checking':'Checking recovery link...','recovery.sent':'If the email is registered, a secure password reset link will be sent.','recovery.updated':'Your password has been updated. You can sign in now.','recovery.passwordMin':'Password must contain at least 8 characters.','recovery.passwordMismatch':'The passwords do not match.','recovery.error':'Could not complete password recovery.','recovery.backToLogin':'Back to sign in'
  }
}

const emptyStateEnglish: Record<string, string> = {
  'لا توجد حصص قادمة':'No upcoming classes',
  'تواصل مع إدارة الأكاديمية عند الحاجة.':'Contact the academy administration if you need help.',
  'لا توجد حصص سابقة':'No past classes',
  'ستظهر الحصص بعد إتمامها.':'Completed classes will appear here.',
  'لا توجد حصة قابلة للتأجيل':'No class available to reschedule',
  'يمكنك طلب تأجيل الحصص المجدولة فقط.':'Only scheduled classes can be rescheduled.',
  'لا توجد تقييمات بعد':'No reviews yet',
  'سيظهر تقييم المعلم هنا بعد تسجيله.':'Your teacher’s review will appear here once submitted.',
  'لا توجد رسائل بعد':'No messages yet',
  'ابدأ المحادثة برسالة جديدة.':'Start the conversation with a new message.',
  'لا توجد حصص مسندة':'No assigned classes',
  'أنشئ حصة من لوحة الإدارة لتظهر هنا.':'A class created by the academy admin will appear here.',
  'لا يوجد طلاب مسندون':'No students assigned',
  'ستظهر هنا أسماء الطلاب المرتبطين بحصصك.':'Students assigned to your classes will appear here.',
  'لا توجد أوراد معلقة':'No Wird entries awaiting review',
  'ستظهر هنا أوراد الطلاب الجديدة للمراجعة.':'New student Wird entries will appear here for review.',
  'ستظهر آراء الطلاب هنا بعد تقييمهم للحصص المكتملة.':'Student feedback will appear here after they review completed classes.',
  'لا يوجد طلاب للمراسلة':'No students to message',
  'ستظهر محادثات الطلاب المرتبطين بحصصك.':'Conversations with students assigned to your classes will appear here.',
  'لا توجد طلبات':'No requests yet',
  'ستظهر هنا طلبات التأجيل التي يرسلها الطلاب.':'Rescheduling requests submitted by students will appear here.',
  'لا توجد سجلات حضور':'No attendance records',
  'ستظهر هنا الحالات التي يسجلها المعلم يدويًا.':'Attendance statuses recorded by the teacher will appear here.',
  'لا توجد تقييمات':'No assessments yet',
  'ستظهر نتائج التسميع والتقييم بعد تسجيلها.':'Recitation and assessment results will appear here once recorded.',
  'سجل الورد فارغ':'Your Wird journal is empty',
  'ستظهر إدخالات الطلاب هنا.':'Student entries will appear here.',
  'لا توجد تقييمات معلمين':'No teacher reviews yet',
  'ستظهر آراء الطلاب بعد تقييم الحصص المكتملة.':'Student reviews will appear after completed classes are rated.',
  'لا توجد فواتير':'No invoices yet',
  'ستظهر الفواتير التي تصدرها إدارة الأكاديمية هنا.':'Invoices issued by the academy administration will appear here.',
  'لا توجد شهادات بعد':'No certificates yet',
  'ستظهر شهاداتك هنا عند إصدارها من الإدارة.':'Your certificates will appear here when issued by the administration.',
  'لا توجد إشعارات':'No notifications yet',
  'ابدأ بإرسال أول إشعار.':'Send your first notification to get started.',
  'أنشئ فاتورة للطالب لبدء متابعة الدفع.':'Create a student invoice to start tracking payment.',
  'لم تصدر شهادات':'No certificates have been issued',
  'ستظهر الشهادات هنا بعد إصدارها.':'Certificates will appear here once issued.'
}

export function localizeEmptyText(language: Language, value: string): string {
  return language === 'en' ? (emptyStateEnglish[value] ?? value) : value
}

export function translate(language: Language, key: TranslationKey): string {
  return translations[language][key] ?? translations.ar[key] ?? key
}

export function readLanguage(): Language {
  try { return localStorage.getItem('ward-language-v1') === 'en' ? 'en' : 'ar' } catch { return 'ar' }
}

const subscribeLanguage = (onStoreChange: () => void) => {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener('ward-language-updated', onStoreChange)
  return () => window.removeEventListener('ward-language-updated', onStoreChange)
}

/** Subscribe UI surfaces that read the active locale outside App's private language hook. */
export function useLanguage(): Language {
  return useSyncExternalStore(subscribeLanguage, readLanguage, () => 'ar')
}


/** Test-only pseudo locale. It is intentionally excluded from Language and production selectors. */
export type TestLanguage = Language | 'qps'

export function translateTestLocale(language:TestLanguage,key:TranslationKey):string{
  if(language!=='qps')return translate(language,key)
  const source=translations.en[key]
  return '［'+source.replace(/[aeiou]/gi,letter=>letter+letter)+'］'
}

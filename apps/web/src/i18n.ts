export type Language = 'ar' | 'en'
export type TranslationKey =
  | 'theme.light' | 'theme.dark' | 'language.ar' | 'language.en'
  | 'reminders.enable' | 'reminders.enabled' | 'reminders.blocked' | 'reminders.permission'
  | 'nav.overview' | 'nav.profile' | 'nav.calendar' | 'nav.classes' | 'nav.journal' | 'nav.evaluations' | 'nav.chat' | 'nav.students' | 'nav.reviews' | 'nav.people' | 'nav.sessions' | 'nav.postponements' | 'nav.records' | 'nav.payments' | 'nav.certificates' | 'nav.groups' | 'nav.notifications' | 'nav.reports' | 'nav.studentEvaluations'
  | 'common.logout' | 'common.notifications' | 'common.close' | 'common.markRead' | 'common.noNotifications' | 'common.welcome' | 'common.mainMenu' | 'common.preferences' | 'common.profile' | 'common.addOrChangePhoto' | 'common.closeMenu' | 'common.openMenu' | 'common.theme' | 'common.remindersOff' | 'common.remindersOn' | 'common.enabled' | 'common.disabled'
  | 'reminders.title' | 'reminders.body'

export const translations: Record<Language, Record<TranslationKey, string>> = {
  ar: {
    'theme.light':'الوضع الفاتح','theme.dark':'الوضع الداكن','language.ar':'العربية','language.en':'English',
    'reminders.enable':'تفعيل تذكير الحصة','reminders.enabled':'تذكير الحصص مفعّل','reminders.blocked':'إشعارات المتصفح محظورة','reminders.permission':'اسمح بإشعارات المتصفح لتلقي التذكير',
    'nav.overview':'نظرة عامة','nav.profile':'ملفي الشخصي','nav.calendar':'التقويم','nav.classes':'حصصي','nav.journal':'سجل الورد','nav.evaluations':'التقييمات','nav.chat':'المحادثات','nav.students':'طلابي','nav.reviews':'التقييم','nav.people':'المستخدمون','nav.sessions':'الحصص','nav.postponements':'طلبات التأجيل','nav.records':'سجلات التشغيل','nav.payments':'المدفوعات','nav.certificates':'الشهادات','nav.groups':'الحلقات','nav.notifications':'الإشعارات','nav.reports':'التقارير','nav.studentEvaluations':'تقييم الطلاب',
    'common.logout':'تسجيل الخروج','common.notifications':'الإشعارات','common.close':'إغلاق','common.markRead':'تحديد كمقروء','common.noNotifications':'لا توجد إشعارات حتى الآن.','common.welcome':'مرحبًا','common.mainMenu':'القائمة الرئيسية','common.preferences':'التفضيلات','common.profile':'الملف الشخصي','common.addOrChangePhoto':'إضافة أو تغيير صورة الملف الشخصي','common.closeMenu':'إغلاق القائمة','common.openMenu':'فتح القائمة','common.theme':'تغيير الوضع','common.remindersOff':'إيقاف تذكير الحصص','common.remindersOn':'تفعيل تذكير الحصص','common.enabled':'مفعّل','common.disabled':'متوقف',
    'reminders.title':'موعد الحصة قريب','reminders.body':'تبدأ حصتك بعد 15 دقيقة.'
  },
  en: {
    'theme.light':'Light mode','theme.dark':'Dark mode','language.ar':'العربية','language.en':'English',
    'reminders.enable':'Enable class reminders','reminders.enabled':'Class reminders enabled','reminders.blocked':'Browser notifications are blocked','reminders.permission':'Allow browser notifications to receive reminders',
    'nav.overview':'Overview','nav.profile':'My profile','nav.calendar':'Calendar','nav.classes':'My classes','nav.journal':'Wird journal','nav.evaluations':'Evaluations','nav.chat':'Messages','nav.students':'My students','nav.reviews':'Reviews','nav.people':'People','nav.sessions':'Sessions','nav.postponements':'Reschedule requests','nav.records':'Activity records','nav.payments':'Payments','nav.certificates':'Certificates','nav.groups':'Groups','nav.notifications':'Notifications','nav.reports':'Reports','nav.studentEvaluations':'Student evaluations',
    'common.logout':'Log out','common.notifications':'Notifications','common.close':'Close','common.markRead':'Mark as read','common.noNotifications':'No notifications yet.','common.welcome':'Welcome','common.mainMenu':'Main menu','common.preferences':'Preferences','common.profile':'My profile','common.addOrChangePhoto':'Add or change profile photo','common.closeMenu':'Close menu','common.openMenu':'Open menu','common.theme':'Change theme','common.remindersOff':'Turn off class reminders','common.remindersOn':'Enable class reminders','common.enabled':'Enabled','common.disabled':'Disabled',
    'reminders.title':'Your class is coming up','reminders.body':'Your class starts in 15 minutes.'
  }
}

export function translate(language: Language, key: TranslationKey): string {
  return translations[language][key] ?? translations.ar[key] ?? key
}

export function readLanguage(): Language {
  try { return localStorage.getItem('ward-language-v1') === 'en' ? 'en' : 'ar' } catch { return 'ar' }
}

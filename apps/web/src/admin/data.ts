// Admin dashboard (owner order 2026-12-10 20:01) — 12 sections, demo data
// layer over schema quran_academy until each section wires to its table/RPC.
export type AdminSectionId =
  | 'overview' | 'academies' | 'branches' | 'memberships' | 'users' | 'halaqat'
  | 'students' | 'teachers' | 'recitation' | 'attendance' | 'finance'
  | 'reports' | 'live' | 'settings';

export interface AdminSection {
  id: AdminSectionId; label: string; icon: string; hint: string;
  action: string; columns: [string, string, string];
  rows: { name: string; detail: string; status: string; tone: 'ok' | 'warn' | 'bad' | 'info' }[];
}

export const ADMIN_SECTIONS: AdminSection[] = [
  { id: 'overview', label: 'نظرة عامة', icon: '◈', hint: 'اليوم في لمحة', action: 'حلقات اليوم', columns: ['البند', 'التفاصيل', 'الحالة'], rows: [] },
  { id: 'academies', label: 'الأكاديميات', icon: '⬢', hint: 'المستأجرون وخططهم', action: 'إضافة أكاديمية', columns: ['الأكاديمية', 'الخطة والطلاب', 'الحالة'], rows: [
    { name: 'أكاديمية أ', detail: 'خطة النمو · ٦٦ طالبًا · فرعان', status: 'نشطة', tone: 'ok' },
    { name: 'أكاديمية ب', detail: 'خطة البداية · ٢٤ طالبًا · فرع واحد', status: 'نشطة', tone: 'ok' },
    { name: 'محفّظ مستقل — الشيخ كريم', detail: 'مساحة محفّظ · ١٨ طالبًا', status: 'تجريبي', tone: 'info' },
  ]},
  { id: 'branches', label: 'الفروع', icon: '⌂', hint: 'المواقع والقاعات', action: 'إضافة فرع', columns: ['الفرع', 'القاعات والحلقات', 'الحالة'], rows: [
    { name: 'الفرع الرئيسي', detail: 'قاعتان · ٢ حلقة اليوم · مدينة نصر', status: 'يعمل', tone: 'ok' },
    { name: 'فرع أونلاين', detail: 'حصص حية · حلقة الضحى ٧:٣٠ م', status: 'يعمل', tone: 'ok' },
    { name: 'فرع التجمع', detail: 'يفتح يناير · بانتظار التجهيز', status: 'قريبًا', tone: 'warn' },
  ]},
  { id: 'memberships', label: 'العضويات والصلاحيات', icon: '⚿', hint: 'الأدوار ونطاق كل عضو', action: 'دعوة عضو', columns: ['العضو', 'الدور والنطاق', 'الحالة'], rows: [
    { name: 'بودي', detail: 'مالك · كل الفروع · كل الصلاحيات', status: 'نشط', tone: 'ok' },
    { name: 'الشيخ محمود حسن', detail: 'محفّظ · حلقاته فقط', status: 'نشط', tone: 'ok' },
    { name: 'الأستاذة سارة إبراهيم', detail: 'محفّظة · حلقاتها فقط', status: 'نشطة', tone: 'ok' },
    { name: 'مساعد إداري', detail: 'مساعد · قراءة داخل فرعه فقط', status: 'نشط', tone: 'info' },
    { name: 'ولي أمر — يوسف ومريم', detail: 'ولي أمر · أبناؤه عبر أكاديميتين', status: 'نشط', tone: 'ok' },
  ]},
  { id: 'users', label: 'قائمة المستخدمين', icon: '♙', hint: 'كل أعضاء الأكاديمية وأرقام التواصل وأدوارهم', action: 'إضافة مستخدم', columns: ['المستخدم', 'الدور ورقم الهاتف', 'الحالة'], rows: [] },
  { id: 'halaqat', label: 'الحلقات', icon: '◎', hint: 'الجدول والسعة', action: 'إضافة حلقة', columns: ['الحلقة', 'المحفّظ والموعد', 'الحالة'], rows: [
    { name: 'حلقة الفجر', detail: 'الشيخ محمود · ٤:٣٠ م · قاعة ١ · ٨/١٢', status: 'اليوم', tone: 'ok' },
    { name: 'حلقة النور', detail: 'الأستاذة سارة · ٦:٠٠ م · قاعة ٢ · ١٢/١٢', status: 'مكتملة العدد', tone: 'warn' },
    { name: 'حلقة الضحى', detail: 'الشيخ كريم · ٧:٣٠ م · أونلاين · ١٠/١٥', status: 'اليوم', tone: 'ok' },
  ]},
  { id: 'students', label: 'الطلاب', icon: '✦', hint: 'الملفات والخطط', action: 'إضافة طالب', columns: ['الطالب', 'الحلقة والخطة', 'الحالة'], rows: [
    { name: 'يوسف أحمد', detail: 'حلقة الفجر · الملك ١-١٥ · حضور ٩٤٪', status: 'نشط', tone: 'ok' },
    { name: 'مريم خالد', detail: 'حلقة النور · النبأ ١-٢٠ · حضور ٨٨٪', status: 'نشطة', tone: 'ok' },
    { name: 'عمر سامي', detail: 'حلقة الفجر · الكهف ١-٢٥ · حضور ٧١٪', status: 'يحتاج متابعة', tone: 'bad' },
    { name: 'فاطمة علي', detail: 'حلقة الضحى · يس ١-٣٠ · حضور ٩٦٪', status: 'نشطة', tone: 'ok' },
  ]},
  { id: 'teachers', label: 'المحفّظون', icon: '❋', hint: 'الفريق والأحمال', action: 'دعوة محفّظ', columns: ['المحفّظ', 'الحلقات والطلاب', 'الحالة'], rows: [
    { name: 'الشيخ محمود حسن', detail: '٣ حلقات · ٢٦ طالبًا · حصتان اليوم', status: 'متاح', tone: 'ok' },
    { name: 'الأستاذة سارة إبراهيم', detail: 'حلقتان · ٢٢ طالبًا · حصتان اليوم', status: 'متاحة', tone: 'ok' },
    { name: 'الشيخ كريم عادل', detail: 'حلقتان · ١٨ طالبًا · حصة اليوم', status: 'أونلاين', tone: 'info' },
  ]},
  { id: 'recitation', label: 'التسميع', icon: '♪', hint: 'اعتماد ومسودات', action: 'تسجيل تسميع', columns: ['الطالب', 'المقدار والتقدير', 'الحالة'], rows: [
    { name: 'يوسف أحمد', detail: 'الملك ١-١٥ · ممتاز · الشيخ محمود', status: 'معتمد', tone: 'ok' },
    { name: 'مريم خالد', detail: 'النبأ ١-٢٠ · بانتظار دورها', status: 'في الانتظار', tone: 'warn' },
    { name: 'عمر سامي', detail: 'الكهف ١-٢٥ · مسودة على الجهاز', status: 'مسودة', tone: 'info' },
  ]},
  { id: 'attendance', label: 'الحضور', icon: '✓', hint: 'حضور وغياب اليوم', action: 'تسجيل حضور', columns: ['الحلقة', 'الحاضرون', 'الحالة'], rows: [
    { name: 'حلقة الفجر', detail: 'حضر ٨ من ٨ · لا غياب', status: 'مكتمل', tone: 'ok' },
    { name: 'حلقة النور', detail: 'حضر ٩ من ١٢ · غائب بعذر ١', status: 'جارٍ', tone: 'warn' },
    { name: 'حلقة الضحى', detail: 'لم تبدأ بعد · ٧:٣٠ م', status: 'لاحقًا', tone: 'info' },
  ]},
  { id: 'finance', label: 'الماليات', icon: '◍', hint: 'اشتراكات وفواتير', action: 'إصدار فاتورة', columns: ['البند', 'المبلغ', 'الحالة'], rows: [
    { name: 'اشتراكات ديسمبر', detail: '٦١ مدفوعة من ٦٦ · ١٨٬٣٠٠ ج.م', status: '٩٢٪ محصّل', tone: 'ok' },
    { name: 'متأخرات', detail: '٥ أسر · متأخرة ٧ أيام', status: 'تذكير واتساب', tone: 'bad' },
    { name: 'إثباتات دفع بانتظار التأكيد', detail: '٣ إثباتات · ٩٠٠ ج.م', status: 'مراجعة', tone: 'warn' },
  ]},
  { id: 'reports', label: 'التقارير', icon: '▦', hint: 'حضور وتقدم ونمو', action: 'تصدير تقرير', columns: ['التقرير', 'المؤشر', 'الحالة'], rows: [
    { name: 'الحضور الشهري', detail: '٨٩٪ · +٣٪ عن نوفمبر', status: 'جاهز', tone: 'ok' },
    { name: 'التسميعات المعتمدة', detail: '٢٤ هذا الأسبوع', status: 'جاهز', tone: 'ok' },
    { name: 'نمو الطلاب', detail: '+٤ طلاب هذا الأسبوع', status: 'جاهز', tone: 'info' },
    { name: 'طلاب يحتاجون متابعة', detail: '٣ طلاب حضورهم أقل من ٨٥٪', status: 'متابعة', tone: 'warn' },
  ]},
  { id: 'live', label: 'إشراف الحصص الحية', icon: '◉', hint: 'حضور حي بتدقيق', action: 'فتح الإشراف', columns: ['الحصة', 'المحفّظ والحاضرون', 'الحالة'], rows: [
    { name: 'حلقة الضحى — أونلاين', detail: 'الشيخ كريم · تبدأ ٧:٣٠ م · رابط المحفّظ عنوان لا صلاحية', status: 'مجدولة', tone: 'info' },
    { name: 'حصة تجريبية — طالب جديد', detail: 'الأستاذة سارة · غدًا ٥:٠٠ م', status: 'مجدولة', tone: 'info' },
    { name: 'سجل إشراف الأمس', detail: 'دخول مشرف واحد موثق بالتدقيق', status: 'موثق', tone: 'ok' },
  ]},
  { id: 'settings', label: 'الإعدادات', icon: '⚙', hint: 'الهوية والتنبيهات', action: 'حفظ الإعدادات', columns: ['الإعداد', 'القيمة', 'الحالة'], rows: [
    { name: 'هوية الأكاديمية', detail: 'وِرد · عاجي وذهبي وأخضر هادئ', status: 'مفعلة', tone: 'ok' },
    { name: 'تنبيهات واتساب لأولياء الأمور', detail: 'تقرير اليوم + تذكير اشتراك', status: 'مفعلة', tone: 'ok' },
    { name: 'وضع عدم الاتصال للمحفّظ', detail: 'مسودات تسميع تُزامن لاحقًا', status: 'مفعل', tone: 'ok' },
    { name: 'النسخ الاحتياطي', detail: 'يومي · آخر نسخة اليوم', status: 'سليم', tone: 'info' },
  ]},
];

export const ADMIN_KPIS = [
  { label: 'طلاب نشطون', value: '٦٦', hint: 'زاد ٤ هذا الأسبوع' },
  { label: 'حلقات اليوم', value: '٣', hint: 'واحدة أونلاين' },
  { label: 'حضور اليوم', value: '٨٩٪', hint: '١٧ من ٢٠ حتى الآن' },
  { label: 'محصّل ديسمبر', value: '٩٢٪', hint: '٥ متأخرات فقط' },
];

// Admin ops (owner order 2026-12-11 04:14, ten big tasks): packages and
// payment, teacher dues, minor protection and quality, reports.
export interface Pkg { id: string; name: string; sessions: number; priceEgp: number; mode: 'فردي' | 'جماعي' }
export const PACKAGES: Pkg[] = [
  { id: 'p8', name: 'باقة ٨ حصص فردي', sessions: 8, priceEgp: 1200, mode: 'فردي' },
  { id: 'p12', name: 'باقة ١٢ حصة فردي', sessions: 12, priceEgp: 1650, mode: 'فردي' },
  { id: 'g12', name: 'باقة ١٢ حصة جماعي', sessions: 12, priceEgp: 750, mode: 'جماعي' },
  { id: 'g16', name: 'باقة ١٦ حصة جماعي', sessions: 16, priceEgp: 900, mode: 'جماعي' },
];
export const PAYMENT_METHODS = [
  { id: 'instapay', label: 'إنستاباي', state: 'إثبات دفع يراجعه الأدمن' },
  { id: 'wallet', label: 'محفظة إلكترونية', state: 'إثبات دفع يراجعه الأدمن' },
  { id: 'card', label: 'بطاقة بنكية', state: 'قريبًا' },
] as const;

export interface Due { teacher: string; sessions: number; rateEgp: number; paid: boolean }
export const initialDues: Due[] = [
  { teacher: 'الشيخ محمود حسن', sessions: 42, rateEgp: 90, paid: false },
  { teacher: 'الأستاذة سارة علي', sessions: 36, rateEgp: 85, paid: false },
  { teacher: 'الشيخ كريم سامي', sessions: 28, rateEgp: 95, paid: true },
];
export const dueAmount = (d: Due) => d.sessions * d.rateEgp;
export const duesOutstanding = (ds: Due[]) => ds.filter((d) => !d.paid).reduce((s, d) => s + dueAmount(d), 0);

export const SAFEGUARDING_RULES = [
  'موافقة ولي الأمر شرط قبل أول حصة لقاصر',
  'لا تواصل خاص خارج المنصة بين محفّظ وقاصر',
  'رابط الحصة عنوان لا صلاحية — الدخول بالحساب فقط',
  'دخول المشرف لأي حصة حي موثق في سجل التدقيق',
  'بلاغ حماية يصل الأدمن فورًا ولا يظهر للمحفّظ المبلَّغ عنه',
];
export interface SafeguardReport { id: string; about: string; status: 'جديد' | 'قيد المراجعة' | 'مغلق' }
export const initialReports: SafeguardReport[] = [
  { id: 'r1', about: 'بلاغ ولي أمر — تأخر بدء حصة جماعية', status: 'جديد' },
  { id: 'r2', about: 'ملاحظة جودة — صوت منخفض في عينة تلاوة', status: 'قيد المراجعة' },
];

export const REPORT_ROWS = [
  ['الحضور الشهري', '٨٩٪', '+٣٪ عن نوفمبر'],
  ['التسميعات المعتمدة', '٢٤ هذا الأسبوع', 'ممتاز ٩ · جيد جدًا ١١'],
  ['نمو الطلاب', '+٤ هذا الأسبوع', '٦٦ طالبًا نشطًا'],
  ['تحصيل الاشتراكات', '٩٢٪', '٥ متأخرات'],
  ['مستحقات المحفّظين المستحقة', '٦٬٨٤٠ ج.م', 'محفّظان بانتظار الصرف'],
] as const;
export function reportsCsv(): string {
  return ['التقرير,المؤشر,التفاصيل', ...REPORT_ROWS.map((r) => r.join(','))].join('\n');
}

// Session balance ledger (Gee: movements log, never edited directly;
// cancel >=12h refunds, late cancel / unexcused absence deducts,
// excused absence earns a makeup). Certificates + online supervision.
export type MovementKind = 'شراء باقة' | 'حصة معتمدة' | 'إلغاء مبكر — استرداد' | 'إلغاء متأخر — خصم' | 'غياب بعذر — تعويض' | 'غياب بلا عذر — خصم';
export interface Movement { id: number; student: string; kind: MovementKind; delta: number; note: string }
export const initialMovements: Movement[] = [
  { id: 1, student: 'يوسف أحمد', kind: 'شراء باقة', delta: 12, note: 'باقة ١٢ فردي' },
  { id: 2, student: 'يوسف أحمد', kind: 'حصة معتمدة', delta: -1, note: 'الملك ١-١٥' },
  { id: 3, student: 'يوسف أحمد', kind: 'إلغاء مبكر — استرداد', delta: 0, note: 'أُلغيت قبل ٢٤ ساعة، لم يُخصم' },
  { id: 4, student: 'مريم خالد', kind: 'شراء باقة', delta: 12, note: 'باقة ١٢ جماعي' },
  { id: 5, student: 'مريم خالد', kind: 'غياب بعذر — تعويض', delta: 0, note: 'حصة تعويضية مجدولة' },
];
export const balanceOf = (ms: Movement[], student: string) =>
  ms.filter((m) => m.student === student).reduce((s, m) => s + m.delta, 0);

export function cancelMovement(student: string, hoursBefore: number, id: number): Movement {
  return hoursBefore >= 12
    ? { id, student, kind: 'إلغاء مبكر — استرداد', delta: 0, note: `أُلغيت قبل ${hoursBefore} ساعة — الرصيد محفوظ` }
    : { id, student, kind: 'إلغاء متأخر — خصم', delta: -1, note: `أُلغيت قبل ${hoursBefore} ساعة فقط — خُصمت حصة` };
}
export function absenceMovement(student: string, excused: boolean, id: number): Movement {
  return excused
    ? { id, student, kind: 'غياب بعذر — تعويض', delta: 0, note: 'حصة تعويضية تستحق الجدولة' }
    : { id, student, kind: 'غياب بلا عذر — خصم', delta: -1, note: 'خُصمت حصة من الرصيد' };
}

export interface Certificate { student: string; scope: string; grade: string; issued: boolean }
export const initialCertificates: Certificate[] = [
  { student: 'يوسف أحمد', scope: 'اختبار جزء تبارك', grade: 'ممتاز ٩٦٪', issued: false },
  { student: 'فاطمة علي', scope: 'اختبار جزء عمّ', grade: 'ممتاز ٩٨٪', issued: true },
  { student: 'مريم خالد', scope: 'اختبار سورة النبأ', grade: 'جيد جدًا ٨٩٪', issued: false },
];
export function certificateText(c: Certificate): string {
  return `شهادة وِرد أكاديمي\nتشهد الأكاديمية بأن ${c.student} اجتاز ${c.scope} بتقدير ${c.grade}.`;
}

export interface OnlineHalaqa { name: string; teacher: string; time: string; present: string; state: 'حية الآن' | 'مجدولة' }
export const ONLINE_HALAQAT: OnlineHalaqa[] = [
  { name: 'حلقة الضحى — أونلاين', teacher: 'الشيخ كريم سامي', time: '٧:٣٠ م', present: '٩/١٠ حاضرون', state: 'حية الآن' },
  { name: 'حصة فردية — يوسف أحمد', teacher: 'الشيخ محمود حسن', time: '٨:٠٠ م', present: 'واحد لواحد', state: 'مجدولة' },
];

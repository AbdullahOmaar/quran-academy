// Demo data — realistic academy operations until schema/RLS approval (QOS-004).
export interface Student { id: string; name: string; halaqa: string; plan: string; progress: number; attendance: number; status: 'نشط' | 'متابعة' }
export interface Halaqa { id: string; name: string; teacher: string; time: string; room: string; students: number; surah: string; attendanceDone: number }
export interface Teacher { id: string; name: string; halaqat: number; students: number; todaySessions: number }

export const students: Student[] = [
  { id: 's1', name: 'يوسف أحمد', halaqa: 'حلقة الفجر', plan: 'الملك ١-١٥', progress: 62, attendance: 94, status: 'نشط' },
  { id: 's2', name: 'مريم خالد', halaqa: 'حلقة النور', plan: 'النبأ ١-٢٠', progress: 45, attendance: 88, status: 'نشط' },
  { id: 's3', name: 'عمر سامي', halaqa: 'حلقة الفجر', plan: 'الكهف ١-٢٥', progress: 78, attendance: 71, status: 'متابعة' },
  { id: 's4', name: 'فاطمة علي', halaqa: 'حلقة الضحى', plan: 'يس ١-٣٠', progress: 33, attendance: 96, status: 'نشط' },
  { id: 's5', name: 'حمزة محمود', halaqa: 'حلقة النور', plan: 'عبس ١-١٦', progress: 51, attendance: 82, status: 'نشط' },
  { id: 's6', name: 'نور الهدى', halaqa: 'حلقة الضحى', plan: 'الرحمن ١-٢٠', progress: 69, attendance: 90, status: 'نشط' },
];

export const halaqat: Halaqa[] = [
  { id: 'h1', name: 'حلقة الفجر', teacher: 'الشيخ محمود حسن', time: '٤:٣٠ م', room: 'قاعة ١', students: 8, surah: 'سورة الملك', attendanceDone: 8 },
  { id: 'h2', name: 'حلقة النور', teacher: 'الأستاذة سارة إبراهيم', time: '٦:٠٠ م', room: 'قاعة ٢', students: 12, surah: 'جزء عمّ', attendanceDone: 9 },
  { id: 'h3', name: 'حلقة الضحى', teacher: 'الشيخ كريم عادل', time: '٧:٣٠ م', room: 'أونلاين', students: 10, surah: 'سورة يس', attendanceDone: 0 },
];

export const teachers: Teacher[] = [
  { id: 't1', name: 'الشيخ محمود حسن', halaqat: 3, students: 26, todaySessions: 2 },
  { id: 't2', name: 'الأستاذة سارة إبراهيم', halaqat: 2, students: 22, todaySessions: 2 },
  { id: 't3', name: 'الشيخ كريم عادل', halaqat: 2, students: 18, todaySessions: 1 },
];

export const kpis = [
  { label: 'طلاب نشطون', value: '٦٦', hint: '+٤ هذا الأسبوع' },
  { label: 'حلقات اليوم', value: '٣', hint: 'واحدة أونلاين' },
  { label: 'حضور اليوم', value: '٨٩٪', hint: '١٧ من ٢٠ حتى الآن' },
  { label: 'تسميعات معتمدة', value: '٢٤', hint: 'هذا الأسبوع' },
];

// Teacher media review (owner demo model 2026-12-11): teachers are created
// by admin only; ijaza, intro video, recitation sample and teaching method
// are reviewed by admin, and the profile is published only when every
// required item is approved. Students see approved teachers only.
export type MediaKind = 'إجازة' | 'فيديو تعريفي' | 'عينة تلاوة وأحكام' | 'طريقة الشرح';
export type MediaStatus = 'بانتظار المراجعة' | 'معتمد' | 'مرفوض' | 'يحتاج تعديل';
export interface MediaItem { id: string; teacher: string; kind: MediaKind; title: string; status: MediaStatus; note?: string }

export const REQUIRED_KINDS: MediaKind[] = ['إجازة', 'فيديو تعريفي', 'عينة تلاوة وأحكام', 'طريقة الشرح'];

export const initialMedia: MediaItem[] = [
  { id: 'm1', teacher: 'الشيخ محمود حسن', kind: 'إجازة', title: 'إجازة حفص عن عاصم — مستند', status: 'معتمد' },
  { id: 'm2', teacher: 'الشيخ محمود حسن', kind: 'فيديو تعريفي', title: 'فيديو تعريفي — دقيقتان', status: 'بانتظار المراجعة' },
  { id: 'm3', teacher: 'الشيخ محمود حسن', kind: 'عينة تلاوة وأحكام', title: 'تلاوة الملك ١-١٥ مع شرح مخارج', status: 'بانتظار المراجعة' },
  { id: 'm4', teacher: 'الشيخ محمود حسن', kind: 'طريقة الشرح', title: 'طريقة التسميع والتصحيح الفردي', status: 'معتمد' },
  { id: 'm5', teacher: 'الأستاذة سارة علي', kind: 'إجازة', title: 'إجازة شعبة — مستند', status: 'بانتظار المراجعة' },
  { id: 'm6', teacher: 'الأستاذة سارة علي', kind: 'فيديو تعريفي', title: 'فيديو تعريفي — نور البيان', status: 'بانتظار المراجعة' },
  { id: 'm7', teacher: 'الأستاذة سارة علي', kind: 'عينة تلاوة وأحكام', title: 'عينة صوتية — أحكام النون الساكنة', status: 'يحتاج تعديل', note: 'جودة الصوت منخفضة' },
  { id: 'm8', teacher: 'الأستاذة سارة علي', kind: 'طريقة الشرح', title: 'خطة نور البيان للأطفال', status: 'معتمد' },
  { id: 'm9', teacher: 'الشيخ كريم سامي', kind: 'إجازة', title: 'إجازة ورش — مستند', status: 'معتمد' },
  { id: 'm10', teacher: 'الشيخ كريم سامي', kind: 'فيديو تعريفي', title: 'فيديو تعريفي — عربية للأعاجم', status: 'معتمد' },
  { id: 'm11', teacher: 'الشيخ كريم سامي', kind: 'عينة تلاوة وأحكام', title: 'عينة تلاوة ورش', status: 'معتمد' },
  { id: 'm12', teacher: 'الشيخ كريم سامي', kind: 'طريقة الشرح', title: 'منهج العربية لغير الناطقين', status: 'معتمد' },
];

export function decide(items: MediaItem[], id: string, status: MediaStatus, note?: string): MediaItem[] {
  return items.map((x) => (x.id === id ? { ...x, status, note } : x));
}

export function teacherPublished(items: MediaItem[], teacher: string): boolean {
  return REQUIRED_KINDS.every((kind) => items.some((x) => x.teacher === teacher && x.kind === kind && x.status === 'معتمد'));
}

export function pendingCount(items: MediaItem[]): number {
  return items.filter((x) => x.status === 'بانتظار المراجعة').length;
}

export const TEACHER_MEDIA_KEY = 'wird-teacher-media';

export function loadMediaItems(): MediaItem[] {
  if (typeof window === 'undefined') return initialMedia;
  try {
    const saved = window.localStorage.getItem(TEACHER_MEDIA_KEY);
    if (!saved) return initialMedia;
    const parsed = JSON.parse(saved) as MediaItem[];
    return Array.isArray(parsed) ? parsed : initialMedia;
  } catch {
    return initialMedia;
  }
}

export function saveMediaItems(items: MediaItem[]): void {
  if (typeof window !== 'undefined') window.localStorage.setItem(TEACHER_MEDIA_KEY, JSON.stringify(items));
}

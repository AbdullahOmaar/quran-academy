export type ProfilePostStatus = 'بانتظار المراجعة' | 'معتمد' | 'مرفوض' | 'يحتاج تعديل';

export interface ProfilePost {
  id: string;
  teacher: string;
  body: string;
  createdAt: string;
  status: ProfilePostStatus;
  note?: string;
}

export const PROFILE_POSTS_KEY = 'wird-profile-posts';

export const initialProfilePosts: ProfilePost[] = [
  { id: 'post-1', teacher: 'الشيخ كريم سامي', body: 'من جمال التلاوة أن نعطي كل حرف حقه ومستحقه. تذكير لطيف بمراجعة أحكام النون الساكنة.', createdAt: 'منذ يومين', status: 'معتمد' },
  { id: 'post-2', teacher: 'الشيخ كريم سامي', body: 'مقطع قصير من درس مخارج الحروف — نبدأ بالتدرّج حتى تثبت الصفة.', createdAt: 'منذ أسبوع', status: 'معتمد' },
  { id: 'post-3', teacher: 'الشيخ محمود حسن', body: 'خطة مراجعة سورة الملك لهذا الأسبوع.', createdAt: 'اليوم', status: 'بانتظار المراجعة' },
  { id: 'post-4', teacher: 'الأستاذة سارة علي', body: 'نشاط مبسط للأطفال للتدريب على الحروف.', createdAt: 'أمس', status: 'بانتظار المراجعة' },
];

export function loadProfilePosts(): ProfilePost[] {
  if (typeof window === 'undefined') return initialProfilePosts;
  try {
    const saved = window.localStorage.getItem(PROFILE_POSTS_KEY);
    if (!saved) return initialProfilePosts;
    const parsed = JSON.parse(saved) as ProfilePost[];
    return Array.isArray(parsed) ? parsed : initialProfilePosts;
  } catch {
    return initialProfilePosts;
  }
}

export function saveProfilePosts(posts: ProfilePost[]): void {
  if (typeof window !== 'undefined') window.localStorage.setItem(PROFILE_POSTS_KEY, JSON.stringify(posts));
}

export function decideProfilePost(posts: ProfilePost[], id: string, status: ProfilePostStatus, note?: string): ProfilePost[] {
  return posts.map((post) => post.id === id ? { ...post, status, note } : post);
}

export function approvedProfilePosts(posts: ProfilePost[], teacher: string): ProfilePost[] {
  return posts.filter((post) => post.teacher === teacher && post.status === 'معتمد');
}

import { useState } from 'react';
import { tokens } from '../tokens';
import { decide, loadMediaItems, pendingCount, saveMediaItems, teacherPublished, type MediaItem, type MediaStatus } from './media';
import { decideProfilePost, loadProfilePosts, saveProfilePosts, type ProfilePost, type ProfilePostStatus } from './profile-posts';

const C = tokens.color;
const hairline = `1px solid ${C.border}`;
const btn: React.CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };
const tone: Record<MediaStatus, React.CSSProperties> = {
  'معتمد': { background: '#e9f4ee', color: C.success },
  'بانتظار المراجعة': { background: '#faf1e2', color: C.warning },
  'مرفوض': { background: '#faeaea', color: C.danger },
  'يحتاج تعديل': { background: '#faeaea', color: C.danger },
};
const postTone: Record<ProfilePostStatus, React.CSSProperties> = tone;

export default function MediaReview() {
  const [items, setItems] = useState<MediaItem[]>(loadMediaItems);
  const [posts, setPosts] = useState<ProfilePost[]>(loadProfilePosts);
  const [notice, setNotice] = useState('');
  const teachers = [...new Set(items.map((x) => x.teacher))];
  const act = (item: MediaItem, status: MediaStatus) => {
    const next = decide(items, item.id, status, status === 'يحتاج تعديل' ? 'طلب الأدمن تعديلًا قبل النشر' : undefined);
    setItems(next); saveMediaItems(next);
    setNotice(teacherPublished(next, item.teacher)
      ? `اكتمل اعتماد ${item.teacher} — ملفه التعريفي متاح للطلاب.`
      : `${item.kind} — ${item.teacher}: ${status}. لن يظهر المحتوى قبل استيفاء الاعتمادات المطلوبة.`);
  };
  const actPost = (post: ProfilePost, status: ProfilePostStatus) => {
    const next = decideProfilePost(posts, post.id, status, status === 'يحتاج تعديل' ? 'طلبت الإدارة تعديل المنشور' : undefined);
    setPosts(next); saveProfilePosts(next);
    setNotice(`تم تحديث حالة منشور ${post.teacher}: ${status}.`);
  };

  return (
    <section aria-label="مراجعة محتوى الملفات التعريفية" style={{ background: C.surface, border: hairline, borderRadius: 16, padding: 20, marginBottom: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>مراجعة محتوى الملفات التعريفية</h2>
          <p style={{ margin: '4px 0 0', color: C.muted, fontSize: 14 }}>لا يظهر للطلاب فيديو أو إجازة أو عينة تلاوة أو منشور إلا بعد اعتماد الإدارة.</p>
        </div>
        <span style={{ ...tone['بانتظار المراجعة'], borderRadius: 6, padding: '4px 12px', fontSize: 13, fontWeight: 600, height: 'fit-content' }}>
          {pendingCount(items) + posts.filter((p) => p.status === 'بانتظار المراجعة').length} بانتظار المراجعة
        </span>
      </div>

      <h3 style={{ margin: '22px 0 8px', fontSize: 17 }}>الإجازات والفيديو والعينات</h3>
      {teachers.map((teacher) => (
        <div key={teacher} style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <strong>{teacher}</strong>
            <span style={{ borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 600,
              ...(teacherPublished(items, teacher) ? { background: '#f7ecd2', color: '#8a6d2f' } : { background: '#eef2ef', color: C.muted }) }}>
              {teacherPublished(items, teacher) ? 'الملف منشور للطلاب ✓' : 'الملف غير مكتمل'}</span>
          </div>
          {items.filter((x) => x.teacher === teacher).map((x) => (
            <article key={x.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: '12px 0', borderTop: hairline }}>
              <div><strong style={{ fontSize: 14 }}>{x.title}</strong><span style={{ display: 'block', color: C.muted, fontSize: 12 }}>{x.kind}{x.note ? ` · ${x.note}` : ''}</span></div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ ...tone[x.status], borderRadius: 6, padding: '3px 9px', fontSize: 12, fontWeight: 600 }}>{x.status}</span>
                {x.status !== 'معتمد' && <button onClick={() => act(x, 'معتمد')} style={{ ...btn, border: 0, background: C.interactive, color: '#fff' }}>اعتماد</button>}
                {x.status === 'بانتظار المراجعة' && <>
                  <button onClick={() => act(x, 'يحتاج تعديل')} style={{ ...btn, border: hairline, background: C.surface, color: C.text }}>طلب تعديل</button>
                  <button onClick={() => act(x, 'مرفوض')} style={{ ...btn, border: hairline, background: C.surface, color: C.danger }}>رفض</button>
                </>}
              </div>
            </article>
          ))}
        </div>
      ))}

      <h3 style={{ margin: '24px 0 8px', fontSize: 17 }}>منشورات المعلمين</h3>
      {posts.map((post) => (
        <article key={post.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: '12px 0', borderTop: hairline }}>
          <div style={{ flex: '1 1 260px' }}>
            <strong style={{ fontSize: 14 }}>{post.teacher} · {post.createdAt}</strong>
            <p style={{ margin: '4px 0', color: C.muted, fontSize: 13, lineHeight: 1.7 }}>{post.body}</p>
            {post.note && <span style={{ color: C.danger, fontSize: 12 }}>{post.note}</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ ...postTone[post.status], borderRadius: 6, padding: '3px 9px', fontSize: 12, fontWeight: 600 }}>{post.status}</span>
            {post.status !== 'معتمد' && <button onClick={() => actPost(post, 'معتمد')} style={{ ...btn, border: 0, background: C.interactive, color: '#fff' }}>نشر</button>}
            {post.status === 'بانتظار المراجعة' && <>
              <button onClick={() => actPost(post, 'يحتاج تعديل')} style={{ ...btn, border: hairline, background: C.surface, color: C.text }}>طلب تعديل</button>
              <button onClick={() => actPost(post, 'مرفوض')} style={{ ...btn, border: hairline, background: C.surface, color: C.danger }}>رفض</button>
            </>}
          </div>
        </article>
      ))}
      {notice && <p role="status" style={{ margin: '14px 0 0', color: C.success, fontWeight: 600 }}>✓ {notice}</p>}
    </section>
  );
}

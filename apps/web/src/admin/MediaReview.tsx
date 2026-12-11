import { useState } from 'react';
import { tokens } from '../tokens';
import { decide, initialMedia, pendingCount, teacherPublished, type MediaItem, type MediaStatus } from './media';

// Gee design + Quran.com reference palette (owner preference): calm canvas,
// white cards radius 16, buttons 10, gold only for approved achievement.
const C = tokens.color;
const hairline = `1px solid ${C.border}`;
const btn: React.CSSProperties = { height: 44, padding: '0 16px', borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' };
const tone: Record<MediaStatus, React.CSSProperties> = {
  'معتمد': { background: '#e9f4ee', color: C.success },
  'بانتظار المراجعة': { background: '#faf1e2', color: C.warning },
  'مرفوض': { background: '#faeaea', color: C.danger },
  'يحتاج تعديل': { background: '#faeaea', color: C.danger },
};

export default function MediaReview() {
  const [items, setItems] = useState<MediaItem[]>(initialMedia);
  const [notice, setNotice] = useState('');
  const teachers = [...new Set(items.map((x) => x.teacher))];
  const act = (item: MediaItem, status: MediaStatus) => {
    const next = decide(items, item.id, status, status === 'يحتاج تعديل' ? 'طلب الأدمن تعديلًا قبل النشر' : undefined);
    setItems(next);
    setNotice(teacherPublished(next, item.teacher)
      ? `اكتمل اعتماد ${item.teacher} — صفحته منشورة الآن للطلاب.`
      : `${item.kind} — ${item.teacher}: ${status}. الصفحة لا تُنشر قبل اعتماد كل المطلوب.`);
  };
  return (
    <section aria-label="مراجعة ميديا المحفظين" style={{ background: C.surface, border: hairline, borderRadius: 16, padding: 20, marginBottom: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>مراجعة ميديا المحفّظين والموافقة</h2>
          <p style={{ margin: '4px 0 0', color: C.muted, fontSize: 14 }}>
            المحفّظ يُنشأ عبر الأدمن فقط، وصفحته لا تظهر للطالب قبل اعتماد الإجازة والفيديو التعريفي وعينة التلاوة وطريقة الشرح.
          </p>
        </div>
        <span style={{ ...tone['بانتظار المراجعة'], borderRadius: 6, padding: '4px 12px', fontSize: 13, fontWeight: 600, height: 'fit-content' }}>
          {pendingCount(items)} بانتظار المراجعة
        </span>
      </div>
      {teachers.map((teacher) => (
        <div key={teacher} style={{ marginTop: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{teacher}</h3>
            <span style={{ borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 600,
              ...(teacherPublished(items, teacher) ? { background: '#f7ecd2', color: '#8a6d2f' } : { background: '#eef2ef', color: C.muted }) }}>
              {teacherPublished(items, teacher) ? 'منشور للطلاب ✓' : 'غير منشور بعد'}
            </span>
          </div>
          {items.filter((x) => x.teacher === teacher).map((x) => (
            <article key={x.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: '12px 0', borderTop: hairline }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span aria-hidden style={{ width: 72, height: 48, borderRadius: 10, background: C.primary, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 18 }}>
                  {x.kind === 'إجازة' ? '▤' : '▶'}
                </span>
                <span>
                  <strong style={{ fontSize: 15 }}>{x.title}</strong>
                  <span style={{ display: 'block', color: C.muted, fontSize: 13 }}>
                    {x.kind}{x.note ? ` · ${x.note}` : ''}
                  </span>
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ ...tone[x.status], borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 600 }}>{x.status}</span>
                {x.status !== 'معتمد' && (
                  <button onClick={() => act(x, 'معتمد')} style={{ ...btn, border: 0, background: C.interactive, color: '#fff' }}>اعتماد</button>
                )}
                {x.status === 'بانتظار المراجعة' && (
                  <>
                    <button onClick={() => act(x, 'يحتاج تعديل')} style={{ ...btn, border: hairline, background: C.surface, color: C.text }}>طلب تعديل</button>
                    <button onClick={() => act(x, 'مرفوض')} style={{ ...btn, border: hairline, background: C.surface, color: C.danger }}>رفض</button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      ))}
      {notice && <p role="status" style={{ margin: '14px 0 0', color: C.success, fontWeight: 600 }}>✓ {notice}</p>}
    </section>
  );
}

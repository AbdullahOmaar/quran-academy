import { useState } from 'react';
import { tokens } from '../tokens';

// Gee item 3: flat fixed top nav + persistent Quran player,
// Quran.com tokens (blue 0077D8, navy 00163D, canvas F5F5F6).
export const SURAHS = ['الفاتحة', 'البقرة', 'الكهف', 'يس', 'الملك'];
const LINKS: Record<string, string> = {
  'الرئيسية': '?demo', 'اكتشف المحفظين': '?demo', 'المحفظون': '?section=teachers',
  'الطلاب': '?section=students', 'الحلقات': '?section=halaqat', 'حلقاتي': '?booking',
  'طلابي': '?section=students', 'الجدول': '?section=halaqat', 'رحلتي التعليمية': '?app', 'المزيد': '?section=settings',
};

export default function Shell({ role = 'طالب' }: { role?: string }) {
  const [playing, setPlaying] = useState(false);
  const [surah, setSurah] = useState('البقرة');
  const tabs = role === 'أدمن'
    ? ['الرئيسية', 'المحفظون', 'الطلاب', 'الحلقات', 'المزيد']
    : role === 'محفظ'
      ? ['الرئيسية', 'طلابي', 'حلقاتي', 'الجدول', 'المزيد']
      : ['الرئيسية', 'اكتشف المحفظين', 'حلقاتي', 'رحلتي التعليمية', 'المزيد'];
  return (
    <div dir="rtl" style={{ fontFamily: tokens.font.ui }}>
      <header style={{ position: 'fixed', top: 0, insetInline: 0, height: 64, background: '#fff', borderBottom: `1px solid ${tokens.color.border}`, display: 'flex', alignItems: 'center', gap: 24, padding: '0 24px', zIndex: 10, boxSizing: 'border-box' }}>
        <strong style={{ color: tokens.color.text, fontSize: 20, whiteSpace: 'nowrap' }}>وِرد أكاديمي</strong>
        <nav aria-label="التنقل العلوي" style={{ display: 'flex', gap: 18, overflowX: 'auto' }}>
          {tabs.map((t, i) => (
            <a key={t} href={LINKS[t] ?? '?demo'} aria-current={i === 0 ? 'page' : undefined}
              style={{ color: i === 0 ? tokens.color.interactive : tokens.color.muted, textDecoration: 'none', fontWeight: i === 0 ? 700 : 400, borderBottom: i === 0 ? `2px solid ${tokens.color.interactive}` : 'none', paddingBottom: 4, whiteSpace: 'nowrap' }}>{t}</a>
          ))}
        </nav>
      </header>
      <footer aria-label="مشغل القرآن الثابت" style={{ position: 'fixed', bottom: 0, insetInline: 0, minHeight: 64, background: '#fff', borderTop: `1px solid ${tokens.color.border}`, display: 'flex', alignItems: 'center', gap: 16, padding: '8px 24px', zIndex: 10, boxSizing: 'border-box' }}>
        <button aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل'} aria-pressed={playing} onClick={() => setPlaying(!playing)}
          style={{ width: 44, height: 44, flexShrink: 0, borderRadius: '50%', border: 0, background: tokens.color.interactive, color: '#fff', cursor: 'pointer', fontSize: 16 }}>
          {playing ? '❚❚' : '▶'}
        </button>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600, color: tokens.color.text }}>مشغل القرآن {playing ? '· يعمل الآن' : ''}</div>
          <div style={{ color: tokens.color.muted, fontSize: 13 }}>سورة {surah} · اختر القارئ</div>
        </div>
        <select value={surah} onChange={(e) => setSurah(e.target.value)} aria-label="اختر السورة"
          style={{ marginInlineStart: 'auto', height: 44, borderRadius: 10, border: `1px solid ${tokens.color.border}`, fontFamily: 'inherit', fontSize: 15 }}>
          {SURAHS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </footer>
    </div>
  );
}

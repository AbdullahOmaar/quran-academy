import { useState } from 'react';
import { tokens } from '../tokens';
import Shell from './Shell';

export const SERVICES = ['تحفيظ', 'أحكام', 'مخارج', 'تطبيق عملي', 'نور البيان', 'عربية للأعاجم'];
const services = SERVICES;
const teachers = [
  { name: 'الشيخ محمود حسن', services: ['تحفيظ', 'تطبيق عملي'], ijaza: 'إجازة حفص عن عاصم', mode: 'فردي وجماعي' },
  { name: 'الأستاذة سارة علي', services: ['نور البيان', 'أحكام', 'مخارج'], ijaza: 'إجازة شعبة', mode: 'فردي' },
  { name: 'الشيخ كريم سامي', services: ['عربية للأعاجم', 'تحفيظ'], ijaza: 'إجازة ورش', mode: 'جماعي' },
];

export default function Demo() {
  const [filter, setFilter] = useState('الكل');
  const [sheet, setSheet] = useState(false);
  const shown = teachers.filter((t) => filter === 'الكل' || t.services.includes(filter));
  return (
    <main dir="rtl" style={{ minHeight: '100dvh', background: tokens.color.canvas, fontFamily: tokens.font.ui, padding: '88px 16px 88px', boxSizing: 'border-box', overflowX: 'hidden', maxWidth: '100vw' }}>
      <Shell />
      <section aria-label="ترشيح ذكي" style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: 16, padding: 16, marginBottom: 16 }}>
        <strong>ترشيح ذكي لك</strong>
        <p style={{ color: tokens.color.muted, margin: '6px 0 0' }}>بناءً على خدمة {filter} ومستواك، أنسب محفّظ معتمد: {shown[0]?.name ?? 'لا توجد نتيجة مطابقة'} · {shown[0]?.ijaza ?? ''}</p>
      </section>
      <h1 style={{ fontSize: 28, color: tokens.color.primary, margin: 0 }}>ابحث عن محفّظك</h1>
      <p style={{ color: tokens.color.muted }}>محفّظون معتمدون من إدارة الأكاديمية فقط</p><input placeholder="ابحث عن محفّظ" style={{ width: '100%', maxWidth: 640, height: 52, borderRadius: 12, border: `1px solid ${tokens.color.border}`, padding: '0 16px', boxSizing: 'border-box' }} />
      <div role="tablist" aria-label="فلاتر الخدمات" style={{ display: 'flex', gap: 4, flexWrap: 'nowrap', overflowX: 'auto', margin: '18px 0', background: '#F0F2F5', borderRadius: 999, padding: 4, maxWidth: '100%', boxSizing: 'border-box' }}>
        {['الكل', ...services].map((s) => (
          <button key={s} onClick={() => setFilter(s)} aria-pressed={filter === s}
            style={{ padding: '10px 16px', borderRadius: 999, border: '0', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all .25s cubic-bezier(.22,1,.36,1)', boxShadow: filter === s ? '0 2px 10px rgba(0,119,216,.35)' : 'none',
              background: filter === s ? tokens.color.interactive : '#fff', color: filter === s ? '#fff' : tokens.color.text }}>{s}</button>
        ))}
        <button onClick={() => setSheet(true)} style={{ padding: '10px 16px', borderRadius: 999, border: `1px solid ${tokens.color.interactive}`, background: '#fff', color: tokens.color.interactive, fontWeight: 700, cursor: 'pointer' }}>كل الفلاتر</button>
      </div>
      {sheet && (
        <div role="dialog" aria-label="كل الفلاتر" style={{ position: 'fixed', insetInline: 0, bottom: 0, background: '#fff', borderTop: `3px solid ${tokens.color.interactive}`, borderRadius: '20px 20px 0 0', padding: 24, zIndex: 30, boxShadow: '0 -8px 30px rgba(0,0,0,.15)' }}>
          <strong>كل الفلاتر</strong>
          <p style={{ color: tokens.color.muted }}>الخدمة · نوع الحلقة · اللغة · المستوى · إجازة معتمدة</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {services.map((x)=><button key={x} onClick={()=>setFilter(x)} style={{ padding: '8px 14px', borderRadius: 999, border: `1px solid ${tokens.color.border}`, background: filter===x?tokens.color.interactive:'#fff', color: filter===x?'#fff':tokens.color.text, cursor: 'pointer' }}>{x}</button>)}
          </div>
          <button onClick={()=>setSheet(false)} style={{ width: '100%', height: 48, marginTop: 16, border: 0, borderRadius: 10, background: tokens.color.interactive, color: '#fff', fontWeight: 700, cursor: 'pointer' }}>عرض النتائج ({shown.length})</button>
          <button onClick={()=>{setFilter('الكل');}} style={{ width: '100%', height: 44, marginTop: 8, border: 0, background: 'none', color: tokens.color.muted, cursor: 'pointer' }}>إعادة تعيين</button>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 24 }}>
        {shown.map((t) => (
          <section key={t.name} style={{ background: '#fff', border: `1px solid ${tokens.color.border}`, borderRadius: tokens.radius.card, padding: 24 }}>
            <img src="/profile.jpg" alt="" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }} />
            <h2 style={{ fontSize: 20, color: tokens.color.text }}>{t.name}</h2>
            <div style={{ color: tokens.color.gold, fontWeight: 600, fontSize: 13 }}>{t.ijaza} · محفّظ معتمد</div>
            <p style={{ color: tokens.color.muted, fontSize: 14 }}>{t.services.join(' · ')} · حلقات {t.mode}</p>
            
            <a href="?profiles" style={{ display: 'block', textAlign: 'center', padding: 12, borderRadius: tokens.radius.button, background: tokens.color.interactive, color: '#fff', fontWeight: 600, textDecoration: 'none' }}>عرض الملف</a>
          </section>
        ))}
        <button onClick={() => setSheet(true)} style={{ padding: '10px 16px', borderRadius: 999, border: `1px solid ${tokens.color.interactive}`, background: '#fff', color: tokens.color.interactive, fontWeight: 700, cursor: 'pointer' }}>كل الفلاتر</button>
      </div>
      {sheet && (
        <div role="dialog" aria-label="كل الفلاتر" style={{ position: 'fixed', insetInline: 0, bottom: 0, background: '#fff', borderTop: `3px solid ${tokens.color.interactive}`, borderRadius: '20px 20px 0 0', padding: 24, zIndex: 30, boxShadow: '0 -8px 30px rgba(0,0,0,.15)' }}>
          <strong>كل الفلاتر</strong>
          <p style={{ color: tokens.color.muted }}>الخدمة · نوع الحلقة · اللغة · المستوى · إجازة معتمدة</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {services.map((x)=><button key={x} onClick={()=>setFilter(x)} style={{ padding: '8px 14px', borderRadius: 999, border: `1px solid ${tokens.color.border}`, background: filter===x?tokens.color.interactive:'#fff', color: filter===x?'#fff':tokens.color.text, cursor: 'pointer' }}>{x}</button>)}
          </div>
          <button onClick={()=>setSheet(false)} style={{ width: '100%', height: 48, marginTop: 16, border: 0, borderRadius: 10, background: tokens.color.interactive, color: '#fff', fontWeight: 700, cursor: 'pointer' }}>عرض النتائج ({shown.length})</button>
          <button onClick={()=>{setFilter('الكل');}} style={{ width: '100%', height: 44, marginTop: 8, border: 0, background: 'none', color: tokens.color.muted, cursor: 'pointer' }}>إعادة تعيين</button>
        </div>
      )}
    </main>
  );
}

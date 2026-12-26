import { useMemo } from 'react'
import { useLanguage } from './i18n'
import { academyDateKey } from './lib/timezone'
import { deriveStudentLearningInsights } from './lib/student-learning-insights'
import StudentMonthlyRecapCard from './StudentMonthlyRecapCard'
import type { LearningAssessment, LearningAssessmentError, LearningPlanDay, StudentLearningPlan } from './lib/sync'

type Props = {
  studentId: string
  plans: StudentLearningPlan[]
  days: LearningPlanDay[]
  assessments: LearningAssessment[]
  errors: LearningAssessmentError[]
  academyTimezone?: string
}
const ar = (arabic: string, english: string) => document.documentElement.lang === 'en' ? english : arabic
const panel: React.CSSProperties = { border: '1px solid var(--line)', borderRadius: 16, padding: 16, background: 'var(--paper,#fffefa)', display: 'grid', gap: 12, minWidth: 0 }
const metric: React.CSSProperties = { border: '1px solid var(--line)', borderRadius: 12, padding: 12, minWidth: 0, display: 'grid', gap: 4 }
const muted: React.CSSProperties = { color: 'var(--muted)', fontSize: 12, margin: 0 }

export default function StudentLearningInsightsPanel({ studentId, plans, days, assessments, errors, academyTimezone }: Props) {
  useLanguage()
  const insights = useMemo(() => {
    if (!academyTimezone) return null
    try {
      return deriveStudentLearningInsights({
        studentId, plans, days, assessments, errors, academyTimezone,
        todayKey: academyDateKey(new Date(), academyTimezone),
      })
    } catch {
      return null
    }
  }, [studentId, plans, days, assessments, errors, academyTimezone])
  if (!insights) return <section style={panel} role="status"><h3 style={{ margin: 0 }}>{ar('ملخص رحلتك','Your learning summary')}</h3><p style={muted}>{ar('جارٍ انتظار توقيت الأكاديمية لعرض الورد وسلسلة الإنجاز بأمان.','Waiting for the academy timezone before showing your Wird and streak.')}</p></section>
  const unit = ({ ayah: ar('آية','ayahs'), page: ar('صفحة','pages'), juz: ar('جزء','juz'), minute: ar('دقيقة','minutes') } as Record<string,string>)[insights.today.unit] || ar('وحدة','units')
  const category = (value: string) => ({ forgetting: ar('نسيان','Forgetting'), tajweed: ar('تجويد','Tajweed'), articulation: ar('مخرج','Articulation'), pause: ar('وقف','Stopping'), other: ar('أخرى','Other') } as Record<string,string>)[value] || ar('أخرى','Other')
  return <section style={panel} aria-label={ar('ملخص رحلة الطالب','Student learning insights')}>
    <h3 style={{ margin: 0, fontSize: 17 }}>{ar('رحلتك مع الورد','Your Wird journey')}</h3>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(132px,1fr))', gap: 8 }}>
      <div style={metric}><small style={muted}>{ar('ورد النهاردة','Today’s Wird')}</small><strong>{insights.today.hasPlan ? insights.today.completed + ' / ' + insights.today.planned + ' ' + unit : ar('لا توجد خطة لليوم','No plan for today')}</strong><small style={muted}>{insights.today.hasPlan ? ar('إنجاز مسجل من الخطة','Recorded completion from your plan') : ar('لم يُسجّل ورد اليوم','No daily Wird recorded')}</small></div>
      <div style={metric}><small style={muted}>{ar('سلسلة الإنجاز','Completion streak')}</small><strong>{insights.streak} {ar('يوم','days')}</strong><small style={muted}>{ar('أيام متتالية مكتملة من السجل','Consecutive fully completed days')}</small></div>
      <div style={metric}><small style={muted}>{ar('أيام مكتملة هذا الشهر','Completed days this month')}</small><strong>{insights.month.completedDays}</strong><small style={muted}>{ar('من سجلات الخطة المحفوظة','From persisted plan records')}</small></div>
      <div style={metric}><small style={muted}>{ar('التقييمات هذا الشهر','Assessments this month')}</small><strong>{insights.month.assessments}</strong><small style={muted}>{insights.month.averageScore === null ? ar('لا يوجد متوسط تقييم بعد','No scored assessments yet') : ar('متوسط الدرجات','Average score') + ': ' + insights.month.averageScore.toFixed(1)}</small></div>
    </div>
    <div style={{ display: 'grid', gap: 7 }}>
      <h4 style={{ margin: 0 }}>{ar('محورا المراجعة المقترحان','Your two recurring review focuses')}</h4>
      {insights.focus.length ? insights.focus.map(item => <article key={item.key} style={{ display: 'grid', gap: 7, borderTop: '1px solid var(--line)', paddingTop: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'baseline' }}>
          <b>{category(item.category)}</b>
          <small style={muted}>{item.occurrences} {ar('سجل','records')} · {item.repeats} {ar('تكرار','repetitions')}</small>
        </div>
        {item.passages.length > 0 && <small style={muted}>{ar('مواضع للمراجعة: ','Passages to review: ')}{item.passages.map(passage => (passage.surahId ? ar('سورة ','Surah ') + passage.surahId : ar('موضع غير محدد','Unspecified passage')) + (passage.ayahNumber ? ' · ' + ar('آية ','Ayah ') + passage.ayahNumber : '')).join('، ')}</small>}
        {item.correctionPlan && <p style={{ margin: 0, lineHeight: 1.6 }}>{ar('خطة التصحيح من المعلم: ','Teacher correction guidance: ')}{item.correctionPlan}</p>}
      </article>) : <p style={muted}>{ar('لا توجد أخطاء متكررة مسجلة حتى الآن. ستظهر هنا أولويتان فقط عندما تدعمهما تقييماتك.','No recurring errors are recorded yet. Up to two priorities will appear when your assessments support them.')}</p>}
    </div>
    <div style={{ display: 'grid', gap: 7 }}>
      <h4 style={{ margin: 0 }}>{ar('خريطة الحفظ · 30 جزءًا','Memorization map · 30 juz')}</h4>
      <p style={muted}>{ar('قوة الحفظ لا تُعرض قبل توفر ربط موثوق بين الآيات والأجزاء وتقييمات معتمدة. كل الأجزاء أدناه غير مُقيّمة حاليًا.','Retention strength is withheld until trusted ayah-to-juz mapping and approved assessments are available. All juz below are currently unassessed.')}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,minmax(0,1fr))', gap: 6 }}>
        {insights.juz.map(item => <div key={item.number} title={ar('لم يُقيّم','Not assessed')} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '7px 2px', textAlign: 'center', minWidth: 0 }}><strong style={{ display: 'block', fontSize: 13 }}>{item.number}</strong><small style={{ ...muted, fontSize: 10 }}>{ar('غير مُقيّم','N/A')}</small></div>)}
      </div>
    </div>
    <div style={{ display: 'grid', gap: 8 }}>
      <h4 style={{ margin: 0 }}>{ar('شهرك في وِرد','Your month with Wird')}</h4>
      {insights.month.hasActivity
        ? <StudentMonthlyRecapCard monthKey={insights.month.monthKey} completedDays={insights.month.completedDays} completedAmount={insights.month.completedAmount} unit={unit} assessments={insights.month.assessments} averageScore={insights.month.averageScore}/>
        : <p style={muted}>{ar('لا توجد سجلات كافية لهذا الشهر لإنشاء ملخص صادق بعد.','There are not enough saved records this month to create an accurate recap yet.')}</p>}
    </div>
  </section>
}

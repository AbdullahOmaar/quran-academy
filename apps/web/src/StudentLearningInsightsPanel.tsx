import { useMemo, useState } from 'react'
import { useLanguage } from './i18n'
import { academyDateKey } from './lib/timezone'
import { resolveStudentInsightsSectionAvailability } from './lib/learning-load-state.mjs'
import { deriveStudentLearningInsights } from './lib/student-learning-insights'
import StudentMonthlyRecapCard from './StudentMonthlyRecapCard'
import WirdEmpty from './WirdEmpty'
import { WirdMascot } from './WirdMascotSlot'
import type { LearningAssessment, LearningAssessmentError, LearningPlanDay, StudentLearningPlan } from './lib/sync'

type Props = {
  studentId: string
  plans: StudentLearningPlan[]
  days: LearningPlanDay[]
  assessments: LearningAssessment[]
  errors: LearningAssessmentError[]
  academyTimezone?: string
  loadState: 'loading' | 'ready' | 'partial' | 'unavailable'
  sourceAvailability: { plans: boolean; assessments: boolean; errors: boolean }
  daysLoadState: 'loading' | 'ready' | 'unavailable'
  refreshing: boolean
  onRetry: () => void
}
const ar = (arabic: string, english: string) => document.documentElement.lang === 'en' ? english : arabic
const panel: React.CSSProperties = { border: '1px solid var(--line)', borderRadius: 16, padding: 16, background: 'var(--paper,#fffefa)', display: 'grid', gap: 12, minWidth: 0 }
const metric: React.CSSProperties = { border: '1px solid var(--line)', borderRadius: 12, padding: 12, minWidth: 0, display: 'grid', gap: 4 }
const muted: React.CSSProperties = { color: 'var(--muted)', fontSize: 12, margin: 0 }

export default function StudentLearningInsightsPanel({ studentId, plans, days, assessments, errors, academyTimezone, loadState, sourceAvailability, daysLoadState, refreshing, onRetry }: Props) {
  useLanguage()
  const [selectedJuz, setSelectedJuz] = useState<number | null>(null)
  const insightResult = useMemo(() => {
    if (!academyTimezone) return { insights: null, derivationFailed: false }
    try {
      return {
        insights: deriveStudentLearningInsights({
          studentId, plans, days, assessments, errors, academyTimezone,
          todayKey: academyDateKey(new Date(), academyTimezone),
        }),
        derivationFailed: false,
      }
    } catch {
      return { insights: null, derivationFailed: true }
    }
  }, [studentId, plans, days, assessments, errors, academyTimezone])
  const insights = insightResult.insights
  if (loadState === 'loading') return <section style={panel} aria-label={ar('ملخص رحلة الطالب','Student learning insights')}>
    <h3 style={{ margin: 0 }}>{ar('ملخص رحلتك','Your learning summary')}</h3>
    <div style={{ display: 'grid', justifyItems: 'center', gap: 8, padding: 12 }}>
      <WirdMascot variant="loading" />
      <p role="status" style={muted}>{ar('جارٍ تحميل سجلات رحلتك…','Loading your learning records…')}</p>
    </div>
  </section>
  if (loadState === 'unavailable' || insightResult.derivationFailed) return <section style={panel} aria-label={ar('ملخص رحلة الطالب','Student learning insights')}>
    <h3 style={{ margin: 0 }}>{ar('ملخص رحلتك','Your learning summary')}</h3>
    <div style={{ display: 'grid', justifyItems: 'center', gap: 8, padding: 12 }}>
      <WirdMascot variant="error" />
      <p role="alert" style={muted}>{ar('تعذر تحميل ملخص التعلّم الآن. لم تتغير سجلاتك؛ حاول مرة أخرى.','Your learning summary is unavailable right now. Your records were not changed; please try again.')}</p>
      {refreshing && <p role="status" style={muted}>{ar('جارٍ إعادة المحاولة دون إخفاء بياناتك السابقة…','Retrying while keeping your previous data visible…')}</p>}
      <button type="button" className="plain-link" onClick={onRetry}>{ar('إعادة المحاولة','Try again')}</button>
    </div>
  </section>
  if (!academyTimezone) return <section style={panel} aria-label={ar('ملخص رحلة الطالب','Student learning insights')}><h3 style={{ margin: 0 }}>{ar('ملخص رحلتك','Your learning summary')}</h3><WirdEmpty title={ar('بانتظار توقيت الأكاديمية','Waiting for academy time')} desc={ar('سيظهر وردك وسلسلة إنجازك بعد توافر توقيت الأكاديمية المعتمد.','Your Wird and streak will appear when the academy timezone is available.')} /></section>
  if (!insights) return <section style={panel} aria-label={ar('ملخص رحلة الطالب','Student learning insights')}><h3 style={{ margin: 0 }}>{ar('ملخص رحلتك','Your learning summary')}</h3><WirdMascot variant="error"/><p role="alert" style={muted}>{ar('تعذر تجهيز ملخص التعلّم الآن. حاول مرة أخرى.','The learning summary could not be prepared. Please try again.')}</p><button type="button" className="plain-link" onClick={onRetry}>{ar('إعادة المحاولة','Try again')}</button></section>
  const unit = ({ ayah: ar('آية','ayahs'), page: ar('صفحة','pages'), juz: ar('جزء','juz'), minute: ar('دقيقة','minutes') } as Record<string,string>)[insights.today.unit] || ar('وحدة','units')
  const numberLabel = (value: number) => new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-US' : 'ar-EG', { maximumFractionDigits: 1 }).format(value)
  const assessmentsAvailable = sourceAvailability.assessments
  const sectionAvailability = resolveStudentInsightsSectionAvailability(sourceAvailability, daysLoadState)
  const dailyAvailable = sectionAvailability.daily
  const juzAvailable = sectionAvailability.juz
  const focusAvailable = sectionAvailability.focus
  const monthlyAvailable = sectionAvailability.monthly
  const sourceState = (message: string, loading = false) => <div role={loading ? 'status' : 'alert'} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: 12, border: '1px solid var(--line)', borderRadius: 12 }}><WirdMascot variant={loading ? 'loading' : 'error'} /><span style={muted}>{message}</span>{!loading && <button type="button" className="plain-link" onClick={onRetry}>{ar('إعادة المحاولة','Try again')}</button>}</div>
  return <section style={panel} aria-label={ar('ملخص رحلة الطالب','Student learning insights')}>
    <h3 style={{ margin: 0, fontSize: 17 }}>{ar('رحلتك مع الورد','Your Wird journey')}</h3>
    {refreshing && <p role="status" style={muted}>{ar('جارٍ تحديث السجلات؛ تظل البيانات المحمّلة ظاهرة حتى يكتمل التحديث.','Refreshing records; loaded data stays visible until the update finishes.')}</p>}
    {loadState === 'partial' && <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: 10, border: '1px solid var(--line)', borderRadius: 10 }}><WirdMascot variant="error" /><span style={muted}>{ar('بعض سجلات التعلّم لم تكتمل؛ الأرقام المعروضة جزئية وقد تتغير بعد التحديث.','Some learning records did not load. The figures shown are partial and may change after refresh.')}</span><button type="button" className="plain-link" onClick={onRetry}>{ar('إعادة المحاولة','Retry')}</button></div>}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(132px,1fr))', gap: 8 }}>
      {dailyAvailable ? <>
        <div style={metric}><small style={muted}>{ar('ورد النهاردة','Today’s Wird')}</small><strong>{insights.today.hasPlan ? insights.today.completed + ' / ' + insights.today.planned + ' ' + unit : ar('لا توجد خطة لليوم','No plan for today')}</strong><small style={muted}>{insights.today.hasPlan ? ar('إنجاز مسجل من الخطة','Recorded completion from your plan') : ar('لم يُسجّل ورد اليوم','No daily Wird recorded')}</small></div>
        <div style={metric}><small style={muted}>{ar('سلسلة الإنجاز','Completion streak')}</small><strong>{insights.streak} {ar('يوم','days')}</strong><small style={muted}>{ar('أيام متتالية مكتملة من السجل','Consecutive fully completed days')}</small></div>
        <div style={metric}><small style={muted}>{ar('أيام مكتملة هذا الشهر','Completed days this month')}</small><strong>{insights.month.completedDays}</strong><small style={muted}>{ar('من سجلات الخطة المحفوظة','From persisted plan records')}</small></div>
      </> : sourceState(daysLoadState === 'loading' ? ar('جارٍ تحميل أيام الخطة؛ لن نعرضها كإنجاز صفري.','Loading plan days; they will not be shown as zero progress.') : ar('تعذر تحميل أيام الخطة. لم نحتسب الورد أو سلسلة الإنجاز كصفر.','Plan days are unavailable. Daily progress and streak are not counted as zero.'), daysLoadState === 'loading')}
      {assessmentsAvailable
        ? <div style={metric}><small style={muted}>{ar('التقييمات هذا الشهر','Assessments this month')}</small><strong>{insights.month.assessments}</strong><small style={muted}>{insights.month.averageScore === null ? ar('لا يوجد متوسط تقييم بعد','No scored assessments yet') : ar('متوسط الدرجات','Average score') + ': ' + insights.month.averageScore.toFixed(1)}</small></div>
        : sourceState(ar('بيانات التقييمات غير متاحة حاليًا؛ لن نعرضها كأنها صفر.','Assessment records are unavailable; they are not shown as zero.'))}
    </div>
    {juzAvailable ? (
    <div style={{ display: 'grid', gap: 7 }}>
      <h4 style={{ margin: 0 }}>{ar('خريطة الحفظ · 30 جزءًا','Memorization map · 30 juz')}</h4>
      <p style={muted}>{ar('التغطية ومتوسط الحفظ محسوبان من تقييمات المعلم المعتمدة فقط. افتح أي جزء لمعرفة التفاصيل.','Coverage and memorization average use approved teacher assessments only. Open a juz for details.')}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,minmax(0,1fr))', gap: 7 }}>
        {insights.juz.map(item => <button key={item.number} type="button" onClick={() => setSelectedJuz(item.number)} aria-haspopup="dialog" aria-label={ar('تفاصيل الجزء ','Juz details ') + item.number} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '9px 4px', textAlign: 'center', minWidth: 0, background: 'var(--card-bg,var(--paper,#fffefa))', color: 'inherit', display: 'grid', gap: 5, cursor: 'pointer' }}>
          <strong style={{ display: 'block', fontSize: 14 }}>{item.number}</strong>
          {item.assessed ? <><b style={{ fontSize: 12 }}>{numberLabel(item.coveragePercent)}%</b><small style={{ ...muted, fontSize: 10 }}>{ar('تغطية تقييم','assessed')}</small><span aria-hidden="true" style={{ height: 4, borderRadius: 9, background: 'var(--line)', overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: item.coveragePercent + '%', background: 'var(--ui-accent,#b48b3c)' }}/></span></> : <small style={{ ...muted, fontSize: 10 }}>{ar('غير مُقيّم','Not assessed')}</small>}
        </button>)}
      </div>
      {selectedJuz !== null && (
      <details className="form-disclosure" data-os223-presentation="sheet" open onToggle={event => { if (!event.currentTarget.open) setSelectedJuz(null) }} role="dialog" aria-modal="true" aria-label={ar('تفاصيل تقييم الجزء','Juz assessment details')}>
        <summary>{ar('تفاصيل الجزء ','Juz details ') + selectedJuz}</summary>
        <div className="panel" style={{ display: 'grid', gap: 12, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <strong>{ar('الجزء ','Juz ') + selectedJuz}</strong>
            <button type="button" className="btn outline small" onClick={() => setSelectedJuz(null)}>{ar('إغلاق','Close')}</button>
          </div>
          {(() => {
            const item = insights.juz.find(juz => juz.number === selectedJuz)
            if (!item) return null
            return <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>
                <div style={metric}><small style={muted}>{ar('تغطية التقييم','Assessment coverage')}</small><strong>{item.assessed ? numberLabel(item.coveragePercent) + '%' : ar('غير مُقيّم','Not assessed')}</strong><small style={muted}>{numberLabel(item.assessedVerseCount)} / {numberLabel(item.verseCount)} {ar('آية','verses')}</small></div>
                <div style={metric}><small style={muted}>{ar('متوسط درجة الحفظ','Average memorization score')}</small><strong>{item.averageMemorizationScore === null ? '—' : numberLabel(item.averageMemorizationScore) + ' / 5'}</strong><small style={muted}>{numberLabel(item.assessmentCount)} {ar('تقييم معتمد','approved assessments')}</small></div>
              </div>
              <div style={{ display: 'grid', gap: 6 }}>
                <b>{ar('نطاق الجزء','Juz verse ranges')}</b>
                {item.ranges.map(range => <small key={range.surahId} style={muted}>{ar('سورة رقم ','Surah ')}{range.surahId} · {ar('الآيات ','ayahs ')}{range.firstAyah}–{range.lastAyah}</small>)}
              </div>
              <p style={muted}>{ar('المصدر: تقييمات حفظ معتمدة من المعلم، مع إزالة تكرار الآيات المتداخلة. لا تُحتسب السجلات المعلقة أو المرفوضة أو غير المطابقة للرواية المدعومة.','Source: teacher-approved memorization assessments, with overlapping verses counted once. Pending, rejected, or unsupported-riwayah records are excluded.')}</p>
            </>
          })()}
        </div>
      </details>
       )}
    </div>
    ) : (
      <div style={{ display: 'grid', gap: 7 }}>
        <h4 style={{ margin: 0 }}>{ar('خريطة الحفظ · 30 جزءًا','Memorization map · 30 juz')}</h4>
        {sourceState(ar('خريطة الحفظ تنتظر بيانات التقييمات المعتمدة؛ لن نعرض تغطية غير مؤكدة.','The memorization map is waiting for approved assessment records; unverified coverage is hidden.'))}
      </div>
    )}
    {focusAvailable ? (
    <div style={{ display: 'grid', gap: 8 }}>
      <h4 style={{ margin: 0 }}>{ar('نقاط تركيزك','Your focus points')}</h4>
      <p style={muted}>{ar('أكثر مواضع التلاوة تكرارًا في تقييماتك، مع توجيه المعلم للمراجعة.','The most repeated recitation patterns in your assessments, with your teacher’s review guidance.')}</p>
      {insights.focus.length
        ? <div style={{ display: 'grid', gap: 8 }}>
            {insights.focus.map((item, index) => {
              const category = item.category.trim().toLocaleLowerCase().replace(/[_-]+/g, ' ')
              const categoryLabels: Record<string, string> = {
                tajweed: ar('تجويد','Tajweed'),
                makhraj: ar('مخرج الحرف','Articulation point'),
                articulation: ar('مخرج الحرف','Articulation point'),
                madd: ar('مد','Madd'),
                ghunnah: ar('غنة','Ghunnah'),
                waqf: ar('وقف وابتداء','Stopping and starting'),
                pronunciation: ar('نطق','Pronunciation'),
                memorization: ar('حفظ','Memorization'),
                fluency: ar('طلاقة','Fluency'),
                other: ar('أخرى','Other'),
              }
              const label = categoryLabels[category] || (document.documentElement.lang === 'en'
                ? category ? category.charAt(0).toLocaleUpperCase() + category.slice(1) : 'Other'
                : 'أخرى')
              return <article key={item.key} style={{ ...metric, gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <strong>{ar('نقطة مراجعة ','Review focus ') + (index + 1) + ': ' + label}</strong>
                  <small style={muted}>{numberLabel(item.repeats)} {ar('مرات تكرار مسجلة','recorded repeats')}</small>
                </div>
                {item.correctionPlan
                  ? <p style={{ margin: 0, lineHeight: 1.7 }}>{item.correctionPlan}</p>
                  : <p style={muted}>{ar('لم يضف المعلم توجيهًا مكتوبًا لهذه النقطة بعد.','Your teacher has not added written guidance for this focus yet.')}</p>}
                {item.passages.length > 0 && <div style={{ display: 'grid', gap: 5 }}>
                  <small style={muted}>{ar('مواضع وردت في التقييمات','Passages noted in assessments')}</small>
                  {item.passages.map((passage, passageIndex) => <small key={passageIndex} style={muted}>
                    {passage.surahId === null ? ar('السورة غير محددة','Surah not specified') : ar('سورة رقم ','Surah ') + numberLabel(passage.surahId)}
                    {passage.ayahNumber === null ? '' : ' · ' + ar('آية ','Ayah ') + numberLabel(passage.ayahNumber)}
                    {' · ' + numberLabel(passage.repeats) + ' ' + ar('تكرار','repeats')}
                  </small>)}
                </div>}
              </article>
            })}
          </div>
        : <WirdEmpty title={ar('لا توجد نقاط تركيز بعد','No focus points yet')} desc={ar('ستظهر هنا المواضع التي يتكرر رصدها في تقييمات معلمك، مع توجيه المراجعة عند توفره.','Repeated passages from your teacher’s assessments and review guidance will appear here when established.')} />}
    </div>
    ) : (
      <div style={{ display: 'grid', gap: 8 }}>
        <h4 style={{ margin: 0 }}>{ar('نقاط تركيزك','Your focus points')}</h4>
        {sourceState(ar('نقاط التركيز تنتظر تحميل التقييمات وسجل الأخطاء؛ لن نعرض قائمة فارغة مضللة.','Focus points are waiting for assessment and recitation-error records; an empty list is not shown as a confirmed result.'))}
      </div>
    )}
    {monthlyAvailable ? (
    <div style={{ display: 'grid', gap: 8 }}>
      <h4 style={{ margin: 0 }}>{ar('شهرك في وِرد','Your month with Wird')}</h4>
      {insights.month.hasActivity
        ? <StudentMonthlyRecapCard monthKey={insights.month.monthKey} completedDays={insights.month.completedDays} completedAmount={insights.month.completedAmount} unit={unit} assessments={insights.month.assessments} averageScore={insights.month.averageScore}/>
        : <WirdEmpty title={ar('ملخص الشهر لم يكتمل بعد','Your monthly recap is not ready yet')} desc={ar('سيظهر الملخص عندما تتوفر سجلات ورد أو تقييمات كافية لهذا الشهر.','Your recap will appear when enough Wird or assessment records are available for this month.')} />}
    </div>
    ) : (
      <div style={{ display: 'grid', gap: 8 }}>
        <h4 style={{ margin: 0 }}>{ar('شهرك في وِرد','Your month with Wird')}</h4>
        {sourceState(ar('ملخص الشهر غير مكتمل حتى تتوفر سجلات الورد والتقييمات معًا.','The monthly recap is incomplete until both Wird and assessment records are available.'))}
      </div>
    )}
  </section>
}

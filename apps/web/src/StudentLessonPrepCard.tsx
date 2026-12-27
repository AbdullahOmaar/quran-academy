import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { academyDateTimeLabel } from './lib/timezone'
import { formatTime } from './lib/formatters'
import type { SessionRecord } from './lib/academy-model'
import { readLanguage } from './i18n'
import { loadLearningAssessments, loadLearningAssessmentErrors, isAcademyAuthConfigured, type LearningHomework } from './lib/sync'
import { loadLearningHomework } from './lib/sync-learning'
import { deriveStudentRecurringFocus, type StudentLearningInsights } from './lib/student-learning-insights'
import { homeworkLifecycleState, latestStudentVisibleFeedback, selectStudentLessonHomework } from './lib/homework-inbox.mjs'

type Props = {
  studentId: string
  session: Pick<SessionRecord, 'title' | 'date' | 'time'>
}
type FocusItem = StudentLearningInsights['focus'][number]
const ar = (arabic: string, english: string) => readLanguage() === 'en' ? english : arabic
const card: React.CSSProperties = { border: '1px solid var(--line)', borderRadius: 16, padding: 16, background: 'var(--paper,#fffefa)', display: 'grid', gap: 12, minWidth: 0 }
const inset: React.CSSProperties = { display: 'grid', gap: 6, minWidth: 0, padding: 12, border: '1px solid var(--line)', borderRadius: 12, background: 'var(--surface-soft,#f5f7f3)' }
const muted: React.CSSProperties = { color: 'var(--muted)', fontSize: 12, margin: 0, lineHeight: 1.7 }

export default function StudentLessonPrepCard({ studentId, session }: Props) {
  const sessionDate = new Date(session.date + 'T12:00:00').toLocaleDateString(readLanguage() === 'en' ? 'en-US' : 'ar-EG', { day: 'numeric', month: 'long' })
  const [homework, setHomework] = useState<LearningHomework | null>(null)
  const [focus, setFocus] = useState<FocusItem[]>([])
  const [homeworkDataState, setHomeworkDataState] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [focusDataState, setFocusDataState] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [reloadToken, setReloadToken] = useState(0)
  useEffect(() => {
    let active = true
    if (!studentId || !isAcademyAuthConfigured()) {
      setHomework(null)
      setFocus([])
      setHomeworkDataState('unavailable')
      setFocusDataState('unavailable')
      return () => { active = false }
    }
    setHomeworkDataState('loading')
    setFocusDataState('loading')
    Promise.allSettled([
      loadLearningHomework(studentId),
      loadLearningAssessments(studentId),
      loadLearningAssessmentErrors(studentId),
    ]).then(([homeworkResult, assessmentsResult, errorsResult]) => {
      if (!active) return
      try {
        if (homeworkResult.status === 'fulfilled') {
          setHomework(selectStudentLessonHomework(homeworkResult.value, studentId))
          setHomeworkDataState('ready')
        } else {
          setHomework(null)
          setHomeworkDataState('unavailable')
        }
      } catch {
        setHomework(null)
        setHomeworkDataState('unavailable')
      }
      try {
        if (assessmentsResult.status === 'fulfilled' && errorsResult.status === 'fulfilled') {
          setFocus(deriveStudentRecurringFocus({ studentId, assessments: assessmentsResult.value, errors: errorsResult.value }))
          setFocusDataState('ready')
        } else {
          setFocus([])
          setFocusDataState('unavailable')
        }
      } catch {
        setFocus([])
        setFocusDataState('unavailable')
      }
    })
    return () => { active = false }
  }, [studentId, reloadToken])
  const homeworkState = homework ? homeworkLifecycleState(homework) : ''
  const homeworkReviewFeedback = homework ? latestStudentVisibleFeedback(homework) : ''
  const homeworkStateLabel = (state: string) => ({
    assigned: ar('مُسنَد', 'Assigned'),
    overdue: ar('متأخر', 'Overdue'),
    submitted: ar('بانتظار مراجعة المعلم', 'Waiting for teacher review'),
    needs_revision: ar('مطلوب تعديل', 'Revision requested'),
    reviewed: ar('تمت المراجعة', 'Reviewed'),
  } as Record<string, string>)[state] || ar('حالة غير متاحة', 'Status unavailable')
  const category = (value: string) => ({
    forgetting: ar('نسيان', 'Forgetting'),
    tajweed: ar('تجويد', 'Tajweed'),
    articulation: ar('مخرج', 'Articulation'),
    pause: ar('وقف وابتداء', 'Stopping'),
    other: ar('أخرى', 'Other'),
  } as Record<string, string>)[value] || ar('أخرى', 'Other')
  return <section className="student-lesson-prep-card" style={card} aria-label={ar('استعد لحصتك القادمة', 'Prepare for your lesson')}>
    <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
      <div style={{ display: 'grid', gap: 3 }}>
        <small style={muted}>{ar('قبل الحصة القادمة', 'Before your lesson')}</small>
        <h2 style={{ margin: 0, fontSize: 17 }}>{ar('استعد لحصتك', 'Get ready for your lesson')}</h2>
      </div>
      <Link to="/student/learning" className="session-control-btn">{ar('افتح مسار التعلم', 'Open learning')}</Link>
    </header>
    <div style={inset}>
      <b>{ar('موعد الحصة', 'Lesson time')}</b>
      <strong>{session.title}</strong>
      <small style={muted}>{sessionDate} · {formatTime(session.time)}</small>
    </div>
    <div style={inset}>
      <b>{ar('الواجب المطلوب', 'Assigned homework')}</b>
      {homeworkDataState === 'loading'
        ? <p style={muted} role="status">{ar('جارٍ تحميل الواجب المسجل لك…', 'Loading your assigned homework…')}</p>
        : homeworkDataState === 'unavailable'
          ? <div style={{ display: 'grid', gap: 8 }}><p style={muted} role="status">{ar('الواجبات قريبًا؛ تعذر تحميلها الآن.', 'Homework details are coming soon; they are unavailable right now.')}</p><button type="button" className="plain-link" onClick={() => setReloadToken(value => value + 1)}>{ar('إعادة المحاولة','Retry')}</button></div>
          : homework
            ? <><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}><strong>{homework.title}</strong><span className="status">{homeworkStateLabel(homeworkState)}</span></div>{homework.instructions && <p style={{ margin: 0, lineHeight: 1.8 }}>{homework.instructions}</p>}<small style={muted}>{ar('موعد التسليم: ', 'Due: ')}{academyDateTimeLabel(homework.dueAt, homework.academyTimezone, readLanguage())}</small>{homeworkReviewFeedback && <div style={{ display: 'grid', gap: 4, padding: 10, borderRadius: 10, background: 'var(--surface-soft,#f5f7f3)' }}><b>{ar('آخر ملاحظة من المعلم', 'Latest teacher feedback')}</b><p style={{ margin: 0, lineHeight: 1.8 }}>{homeworkReviewFeedback}</p></div>}<Link to={`/student/learning?assignment=${encodeURIComponent(homework.id)}`} className="session-control-btn">{ar('افتح الواجب المحدد', 'Open this assignment')}</Link></>
            : <p style={muted}>{ar('لا يوجد واجب قادم مسجل حتى الآن.', 'No upcoming homework has been assigned yet.')}</p>}
    </div>
    <div style={{ display: 'grid', gap: 8 }}>
      <b>{ar('نقطتان للمراجعة', 'Two things to review')}</b>
      {focusDataState === 'loading'
        ? <p style={muted} role="status">{ar('جارٍ تجهيز نقاط المراجعة من تقييمات معلمك…', 'Loading review priorities from your teacher assessments…')}</p>
        : focusDataState === 'unavailable'
          ? <div style={{ display: 'grid', gap: 8 }}><p style={muted} role="status">{ar('نقاط المراجعة قريبًا؛ تعذر تحميلها الآن.', 'Review priorities are coming soon; they are unavailable right now.')}</p><button type="button" className="plain-link" onClick={() => setReloadToken(value => value + 1)}>{ar('إعادة المحاولة','Retry')}</button></div>
          : focus.length
            ? focus.map((item, index) => <article key={item.key} style={{ display: 'grid', gap: 6, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <strong>{index + 1}. {category(item.category)}</strong>
                  <small style={muted}>{item.occurrences} {ar('مواضع', 'entries')} · {item.repeats} {ar('تكرارات', 'repetitions')}</small>
                </div>
                {item.passages.length > 0 && <small style={muted}>{ar('مواضع للمراجعة: ', 'Passages to review: ')}{item.passages.map(passage =>
                  (passage.surahId ? ar('سورة ', 'Surah ') + passage.surahId : ar('موضع غير محدد', 'Unspecified passage')) +
                  (passage.ayahNumber ? ' · ' + ar('آية ', 'Ayah ') + passage.ayahNumber : '')
                ).join('، ')}</small>}
                {item.correctionPlan && <p style={{ margin: 0, lineHeight: 1.8 }}>{item.correctionPlan}</p>}
              </article>)
            : <p style={muted}>{ar('لا توجد أخطاء متكررة مسجلة حتى الآن.', 'No recurring errors have been recorded yet.')}</p>}
    </div>
  </section>
}

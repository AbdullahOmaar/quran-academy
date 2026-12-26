import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, RefreshCw } from 'lucide-react'
import { useLanguage } from './i18n'
import { loadLearningAssessmentErrors, type LearningAssessmentError } from './lib/sync'
import { selectLatestAssignedHomework } from './lib/student-daily-wird.js'
import type { TeacherAssessment } from './lib/academy-model'

type Props = {
  studentId: string
  authenticated: boolean
  assessments: TeacherAssessment[]
}

const labels: Record<string, { ar: string; en: string }> = {
  forgetting: { ar: 'نسيان', en: 'Forgetting' },
  tajweed: { ar: 'تجويد', en: 'Tajweed' },
  articulation: { ar: 'مخرج', en: 'Articulation' },
  pause: { ar: 'وقف وابتداء', en: 'Stopping' },
  other: { ar: 'أخرى', en: 'Other' },
}
const digits = (value: number, english: boolean) =>
  new Intl.NumberFormat(english ? 'en-US' : 'ar-EG', { maximumFractionDigits: 0 }).format(value)
const unapprovedDemo = (assessment: TeacherAssessment) => {
  const content = [assessment.note, assessment.homework].filter(Boolean).join(' ')
  return /\bDEMO\b/i.test(content) &&
    /(فقط|غير معتمد|ليس تقييمًا فعليًا|not an actual assessment|not approved)/i.test(content)
}

function deriveStudentFocus(studentId: string, assessments: Array<Pick<TeacherAssessment, 'id' | 'studentId'>>, errors: LearningAssessmentError[]) {
  const assessmentIds = new Set(assessments.filter(item => item.studentId === studentId).map(item => item.id))
  const grouped = new Map<string, { key: string; category: string; occurrences: number; repeats: number; correctionPlan: string | null; latestCorrectionAt: number; passages: Map<string, { surahId: number | null; ayahNumber: number | null; occurrences: number; repeats: number }> }>()
  for (const error of errors.filter(item => assessmentIds.has(item.assessmentId))) {
    const key = error.category || 'other'
    const row = grouped.get(key) ?? { key, category: key, occurrences: 0, repeats: 0, correctionPlan: null, latestCorrectionAt: -Infinity, passages: new Map() }
    const repeats = Math.max(1, Number(error.repeatCount) || 1)
    row.occurrences += 1; row.repeats += repeats
    const correctionPlan = typeof error.correctionPlan === 'string' ? error.correctionPlan.trim() : ''
    const createdAt = Date.parse(error.createdAt)
    if (correctionPlan && Number.isFinite(createdAt) && createdAt >= row.latestCorrectionAt) { row.correctionPlan = correctionPlan; row.latestCorrectionAt = createdAt }
    const passageKey = [error.surahId ?? 'unknown', error.ayahNumber ?? 'unknown'].join(':')
    const passage = row.passages.get(passageKey) ?? { surahId: error.surahId, ayahNumber: error.ayahNumber, occurrences: 0, repeats: 0 }
    passage.occurrences += 1; passage.repeats += repeats; row.passages.set(passageKey, passage); grouped.set(key, row)
  }
  return [...grouped.values()].filter(item => item.occurrences > 1 || item.repeats > item.occurrences)
    .sort((a, b) => b.repeats - a.repeats || b.occurrences - a.occurrences || a.category.localeCompare(b.category)).slice(0, 2)
    .map(item => ({ key: item.key, category: item.category, occurrences: item.occurrences, repeats: item.repeats, correctionPlan: item.correctionPlan,
      passages: [...item.passages.values()].sort((a, b) => b.repeats - a.repeats || b.occurrences - a.occurrences).slice(0, 2) }))
}

export default function StudentLessonPrepCard({ studentId, authenticated, assessments }: Props) {
  const english = useLanguage() === 'en'
  const [errors, setErrors] = useState<LearningAssessmentError[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'unavailable'>(authenticated ? 'loading' : 'unavailable')
  const [retryKey, setRetryKey] = useState(0)
  const tr = (ar: string, en: string) => english ? en : ar
  const studentAssessments = useMemo(
    () => assessments.filter(item => item.studentId === studentId && !unapprovedDemo(item)),
    [assessments, studentId],
  )
  const homework = useMemo(() => selectLatestAssignedHomework(studentAssessments), [studentAssessments])
  const focus = useMemo(
    () => deriveStudentFocus(studentId, studentAssessments.map(item => ({ id: item.id, studentId: item.studentId || '' })), errors),
    [studentId, studentAssessments, errors],
  )

  useEffect(() => {
    if (!authenticated || !studentId) {
      setErrors([])
      setStatus('unavailable')
      return
    }
    let active = true
    setStatus('loading')
    loadLearningAssessmentErrors(studentId)
      .then(rows => {
        if (!active) return
        setErrors(rows)
        setStatus('ready')
      })
      .catch(() => {
        if (active) {
          setErrors([])
          setStatus('error')
        }
      })
    return () => { active = false }
  }, [studentId, authenticated, retryKey])

  return <section className="lesson-detail-card student-lesson-prep-card" aria-labelledby="student-lesson-prep-title" style={{display:'grid',gap:13,minWidth:0}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12}}>
      <div>
        <span className="eyebrow">{tr('قبل الحصة القادمة', 'Before your next lesson')}</span>
        <h2 id="student-lesson-prep-title" style={{margin:'4px 0 0',fontSize:17,lineHeight:1.4}}>{tr('استعد لحصتك', 'Get ready for your lesson')}</h2>
      </div>
      <BookOpen size={21} aria-hidden="true" style={{flex:'0 0 auto',color:'var(--accent,#0c716c)'}}/>
    </div>
    {homework ? <div style={{display:'grid',gap:7,minWidth:0,padding:12,border:'1px solid var(--line,#dfe7e1)',borderRadius:12,background:'var(--surface-soft,#f5f7f3)'}}>
      <b>{tr('واجب آخر تقييم', 'Latest teacher assignment')}</b>
      <p style={{margin:0,lineHeight:1.8,overflowWrap:'anywhere'}}>{homework.homework}</p>
      {homework.sessionTitle && <small style={{color:'var(--muted,#748078)',fontSize:11,lineHeight:1.7}}>{homework.sessionTitle}</small>}
    </div> : <p className="form-hint">{tr('لا يوجد واجب جديد مسجل في آخر تقييم.', 'No new homework is recorded in the latest assessment.')}</p>}
    <div style={{display:'grid',gap:9,minWidth:0}}>
      <b>{tr('نقطتان للمراجعة', 'Two things to review')}</b>
      {status === 'loading' && <p className="form-hint" role="status">{tr('جارٍ تجهيز نقاط المراجعة…', 'Preparing your review focus…')}</p>}
      {status === 'unavailable' && <p className="form-hint" role="status">{tr('متابعة نقاط المراجعة ستتوفر قريبًا لهذا الحساب.', 'Review focus will be available soon for this account.')}</p>}
      {status === 'error' && <div role="status" style={{display:'grid',gap:8,justifyItems:'start'}}>
        <p className="form-hint">{tr('نقاط المراجعة غير متاحة الآن. لم يتغير أي سجل.', 'Review focus is unavailable right now. No records were changed.')}</p>
        <button type="button" className="btn outline small" onClick={() => setRetryKey(value => value + 1)}><RefreshCw size={14}/>{tr('إعادة المحاولة', 'Retry')}</button>
      </div>}
      {status === 'ready' && focus.length > 0 && <div style={{display:'grid',gap:8,minWidth:0}}>
        {focus.map((item, index) => <article key={item.key} style={{display:'grid',gap:7,minWidth:0,padding:12,border:'1px solid var(--line,#dfe7e1)',borderRadius:12,background:'var(--surface-soft,#f5f7f3)'}}>
          <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}>
            <b>{digits(index + 1, english)}. {labels[item.category]?.[english ? 'en' : 'ar'] || tr('أخرى', 'Other')}</b>
            <small>{digits(item.occurrences, english)} {tr('مواضع مسجلة', 'recorded entries')} · {digits(item.repeats, english)} {tr('مرات تكرار', 'repetitions')}</small>
          </div>
          {item.correctionPlan && <p style={{margin:0,lineHeight:1.8,overflowWrap:'anywhere'}}>{item.correctionPlan}</p>}
          {item.passages.length > 0 && <small style={{color:'var(--muted,#748078)',fontSize:11,lineHeight:1.7}}>{item.passages.filter(passage => passage.surahId !== null && passage.ayahNumber !== null).map(passage =>
            tr('سورة ', 'Surah ') + digits(passage.surahId as number, english) + ' · ' +
            tr('آية ', 'Ayah ') + digits(passage.ayahNumber as number, english)
          ).join('، ')}</small>}
        </article>)}
      </div>}
      {status === 'ready' && focus.length === 0 && <p className="form-hint">{tr('لا توجد أخطاء متكررة مسجلة تحتاج تركيزًا إضافيًا حتى الآن.', 'No recurring issues have been recorded for extra focus yet.')}</p>}
    </div>
    <Link className="session-control-btn" to="/student/learning">{tr('افتح خطة التعلّم', 'Open learning plan')}</Link>
  </section>
}

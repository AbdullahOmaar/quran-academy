import { useEffect, useMemo, useState } from 'react'
import { readLanguage } from './i18n'
import { formatLocaleDigits } from './lib/formatters'
import { getDailyWirdBuckets } from './lib/daily-wird.js'
import { academyDateKey, DEFAULT_ACADEMY_TIMEZONE } from './lib/timezone'
import {
  addReviewDay, getReviewStreak, hasReviewedAssessmentToday, reviewStorageKey, selectLatestAssignedHomework,
} from './lib/student-daily-wird.js'
import { WirdMascot } from './WirdMascotSlot'
import type { WirdEntry, TeacherAssessment } from './lib/academy-model'

type Props = {
  entries: WirdEntry[]
  assessments?: TeacherAssessment[]
  studentId?: string
  academyTimezone?: string
}

function readReviewDays(studentId: string): unknown[] {
  if (!studentId || typeof window === 'undefined') return []
  try {
    const value = window.localStorage.getItem(reviewStorageKey(studentId))
    const parsed = value ? JSON.parse(value) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export default function DailyWirdCard({ entries, assessments = [], studentId = '', academyTimezone }: Props) {
  const english = readLanguage() === 'en'
  const buckets = getDailyWirdBuckets(entries)
  const task = useMemo(() => selectLatestAssignedHomework(assessments), [assessments])
  const timezone = academyTimezone || DEFAULT_ACADEMY_TIMEZONE
  const todayKey = useMemo(() => {
    try { return academyDateKey(new Date(), timezone) } catch { return '' }
  }, [timezone])
  const [reviewDays, setReviewDays] = useState<unknown[]>(() => readReviewDays(studentId))
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    setReviewDays(readReviewDays(studentId))
    setStorageError(false)
  }, [studentId])

  const reviewedToday = hasReviewedAssessmentToday(reviewDays, todayKey, task?.assessmentId)
  const streak = getReviewStreak(reviewDays, todayKey)

  function markReviewed() {
    if (!studentId || !todayKey || reviewedToday || !task) return
    const next = addReviewDay(reviewDays, todayKey, task.assessmentId)
    try {
      window.localStorage.setItem(reviewStorageKey(studentId), JSON.stringify(next))
      setReviewDays(next)
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  const items = [
    { key: 'fresh', title: english ? 'New' : 'جديد', rows: buckets.fresh },
    { key: 'near', title: english ? 'Near review' : 'قريب', rows: buckets.near },
    { key: 'far', title: english ? 'Long-term review' : 'بعيد', rows: buckets.far }
  ]
  const hasApprovedEntries = items.some(item => item.rows.length > 0)

  return <section className="compact-card daily-wird-card">
    <header className="compact-card-head">
      <div>
        <h2>{english ? 'Today’s Wird' : 'ورد النهاردة'}</h2>
        <p>{english ? 'Your latest teacher-assigned practice and approved Wird.' : 'واجب آخر تقييم من معلمك، وسجلات الورد المعتمدة.'}</p>
      </div>
    </header>

    {task ? <div className="daily-wird-task" data-assessment-id={task.assessmentId}>
      <div className="daily-wird-task-copy">
        <small>{english ? 'From your latest assessment' : 'واجب آخر تقييم'}</small>
        <p>{task.homework}</p>
        {task.sessionTitle && <small>{task.sessionTitle}</small>}
      </div>
      <div className="daily-wird-task-action">
        <button type="button" className="daily-wird-review-button" onClick={markReviewed} disabled={!studentId || !todayKey || reviewedToday}>
          {reviewedToday ? (english ? 'Reviewed today' : 'راجعت النهاردة') : (english ? 'I reviewed' : 'راجعت')}
        </button>
        <small className="daily-wird-streak" aria-live="polite">
          {english ? 'Streak' : 'سلسلة هادئة'}: {formatLocaleDigits(streak)} {english ? (streak === 1 ? 'day' : 'days') : 'يوم'}
        </small>
      </div>
      {storageError && <p className="daily-wird-storage-error" role="status">{english ? 'Could not save this review on this device. Please try again.' : 'تعذر حفظ المراجعة على هذا الجهاز. حاول مرة أخرى.'}</p>}
    </div> : <div className="daily-wird-empty" role="status">
      <WirdMascot variant="empty"/>
      <span>{english
        ? 'Your teacher has not added homework to the latest assessment yet.'
        : 'لم يضف المعلم واجبًا في آخر تقييم حتى الآن.'}</span>
    </div>}

    <div className="compact-stats daily-wird-stats">
      {items.map(item => {
        const latest = item.rows[0]
        return <article key={item.key}>
          <small>{item.title}</small>
          <b>{formatLocaleDigits(item.rows.length)}</b>
          {latest && <small>{latest.s + ' · ' + latest.v}</small>}
        </article>
      })}
    </div>
    {!hasApprovedEntries && <small className="daily-wird-approved-empty">{english ? 'Approved memorization records will appear here after teacher approval.' : 'ستظهر سجلات الحفظ المعتمدة هنا بعد اعتماد المعلم.'}</small>}
    <small className="daily-wird-local-note">{english ? 'Review streak is saved on this device only.' : 'سلسلة المراجعة محفوظة على هذا الجهاز فقط.'}</small>
  </section>
}

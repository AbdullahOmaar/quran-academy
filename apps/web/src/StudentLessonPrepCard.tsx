import { Link } from 'react-router-dom'
import { academyDateTimeLabel } from './lib/timezone'
import { readLanguage } from './i18n'
import type { LearningHomework, LearningSessionSummary } from './lib/sync'

type FocusItem = {
  key: string
  category: string
  occurrences: number
  repeats: number
  correctionPlan: string | null
  passages: Array<{ surahId: number | null; ayahNumber: number | null; occurrences: number; repeats: number }>
}
type Props = {
  nextSession: LearningSessionSummary | null
  homework: LearningHomework | null
  focus: FocusItem[]
  academyTimezone: string
}

const ar = (arabic: string, english: string) => readLanguage() === 'en' ? english : arabic
const card: React.CSSProperties = {
  border: '1px solid var(--line)', borderRadius: 16, padding: 16,
  background: 'var(--paper,#fffefa)', display: 'grid', gap: 12, minWidth: 0,
}
const inset: React.CSSProperties = {
  display: 'grid', gap: 6, minWidth: 0, padding: 12,
  border: '1px solid var(--line)', borderRadius: 12, background: 'var(--surface-soft,#f5f7f3)',
}
const muted: React.CSSProperties = { color: 'var(--muted)', fontSize: 12, margin: 0, lineHeight: 1.7 }

export default function StudentLessonPrepCard({ nextSession, homework, focus, academyTimezone }: Props) {
  const category = (value: string) => ({
    forgetting: ar('نسيان', 'Forgetting'),
    tajweed: ar('تجويد', 'Tajweed'),
    articulation: ar('مخرج', 'Articulation'),
    pause: ar('وقف وابتداء', 'Stopping'),
    other: ar('أخرى', 'Other'),
  } as Record<string, string>)[value] || ar('أخرى', 'Other')
  const dateLabel = (value: string | Date) => academyDateTimeLabel(value instanceof Date ? value.toISOString() : value, academyTimezone, readLanguage())

  return <section className="student-lesson-prep-card" style={card} aria-label={ar('استعد لحصتك القادمة', 'Prepare for your next lesson')}>
    <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
      <div style={{ display: 'grid', gap: 3 }}>
        <small style={muted}>{ar('قبل الحصة القادمة', 'Before your next lesson')}</small>
        <h3 style={{ margin: 0, fontSize: 17 }}>{ar('استعد لحصتك', 'Get ready for your lesson')}</h3>
      </div>
      <Link to="/student?tab=calendar" className="session-control-btn">{ar('افتح التقويم', 'Open calendar')}</Link>
    </header>

    <div style={inset}>
      <b>{ar('الحصة القادمة', 'Next class')}</b>
      {nextSession
        ? <><strong>{nextSession.title}</strong><small style={muted}>{dateLabel(nextSession.startsAt)}</small></>
        : <p style={muted}>{ar('لا توجد حصة قادمة مسجلة حاليًا.', 'No upcoming class is currently scheduled.')}</p>}
    </div>

    <div style={inset}>
      <b>{ar('الواجب المطلوب', 'Assigned homework')}</b>
      {homework
        ? <><strong>{homework.title}</strong>{homework.instructions && <p style={{ margin: 0, lineHeight: 1.8 }}>{homework.instructions}</p>}<small style={muted}>{ar('موعد التسليم: ', 'Due: ')}{dateLabel(homework.dueAt)}</small></>
        : <p style={muted}>{ar('لا يوجد واجب قادم مسجل حتى الآن.', 'No upcoming homework has been assigned yet.')}</p>}
    </div>

    <div style={{ display: 'grid', gap: 8 }}>
      <b>{ar('نقطتان للمراجعة', 'Two things to review')}</b>
      {focus.length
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

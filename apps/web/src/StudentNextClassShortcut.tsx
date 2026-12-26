import type { SessionRecord } from './lib/academy-model'

type Props = {
  role?: 'student' | 'teacher' | 'admin'
  sessions: SessionRecord[]
  selectedDate: string
  hasSelectedSessions: boolean
  onSelect: (date: string) => void
  titleFor: (title?: string) => string
  dateFor: (date: string) => string
  timeFor: (time: string) => string
  heading: string
  action: string
}

export default function StudentNextClassShortcut({
  role, sessions, selectedDate, hasSelectedSessions, onSelect,
  titleFor, dateFor, timeFor, heading, action,
}: Props) {
  const next = sessions.find(session => session.date >= selectedDate)
  if (role !== 'student' || hasSelectedSessions || !next || next.date === selectedDate) return null
  return <section className="panel" aria-label={heading} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
    <div style={{ display: 'grid', gap: 4, minWidth: 0 }}>
      <b>{heading} · {titleFor(next.title)}</b>
      <small>{dateFor(next.date)} · {timeFor(next.time)}</small>
    </div>
    <button type="button" className="calendar-today-btn" onClick={() => onSelect(next.date)}>{action}</button>
  </section>
}

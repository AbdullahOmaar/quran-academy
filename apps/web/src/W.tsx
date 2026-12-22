import { readLanguage } from './i18n'
import { formatLocaleDigits } from './lib/formatters'
import { getDailyWirdBuckets } from './lib/daily-wird.js'
import { WirdMascot } from './WirdMascotSlot'
import type { WirdEntry } from './lib/academy-model'

export default function DailyWirdCard({ entries }: { entries: WirdEntry[] }) {
  const english = readLanguage() === 'en'
  const buckets = getDailyWirdBuckets(entries)
  const items = [
    { key: 'fresh', title: english ? 'New' : 'جديد', rows: buckets.fresh },
    { key: 'near', title: english ? 'Near review' : 'قريب', rows: buckets.near },
    { key: 'far', title: english ? 'Long-term review' : 'بعيد', rows: buckets.far }
  ]
  const hasApprovedEntries = items.some(item => item.rows.length > 0)

  return <section className="compact-card daily-wird-card">
    <header className="compact-card-head">
      <div>
        <h2>{english ? 'Today’s Wird' : 'ورد اليوم'}</h2>
        <p>{english ? 'A quick view of your approved memorization and review.' : 'نظرة سريعة على الحفظ والمراجعة المعتمدين.'}</p>
      </div>
    </header>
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
    {!hasApprovedEntries && (
      <div className="daily-wird-empty" role="status">
        <WirdMascot variant="empty"/>
        <span>{english
          ? 'Your approved Wird records will appear here after your teacher reviews them.'
          : 'هتظهر سجلات الورد هنا بعد اعتماد المعلم لها.'}</span>
      </div>
    )}
  </section>
}

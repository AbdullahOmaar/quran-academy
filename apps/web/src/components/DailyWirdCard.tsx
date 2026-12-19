import { readLanguage } from '../i18n'
import { formatLocaleDigits } from '../lib/formatters'
import { getDailyWirdBuckets } from '../lib/daily-wird.js'
import type { WirdEntry } from '../lib/academy-model'

export default function DailyWirdCard({ entries }: { entries: WirdEntry[] }) {
  const english = readLanguage() === 'en'
  const buckets = getDailyWirdBuckets(entries)
  const items = [
    { key: 'fresh', title: english ? 'New' : 'جديد', hint: english ? 'Approved memorization · last 7 days' : 'حفظ معتمد · آخر ٧ أيام', rows: buckets.fresh },
    { key: 'near', title: english ? 'Near review' : 'قريب', hint: english ? 'Approved recent revision' : 'مراجعة معتمدة حديثة', rows: buckets.near },
    { key: 'far', title: english ? 'Long-term review' : 'بعيد', hint: english ? 'Older approved revision' : 'مراجعة معتمدة أقدم', rows: buckets.far }
  ]
  return <section className="compact-card">
    <header className="compact-card-head"><div><h2>{english ? 'Today’s Wird' : 'ورد اليوم'}</h2><p>{english ? 'Approved learning records in three tracks.' : 'ملخص سجلاتك المعتمدة في ثلاثة مسارات.'}</p></div></header>
    <div className="compact-stats">
      {items.map(item => {
        const latest = item.rows[0]
        return <article key={item.key}>
          <small>{item.title}</small><b>{formatLocaleDigits(item.rows.length)}</b>
          <small>{item.hint}</small>
          <small>{latest ? latest.s + ' · ' + latest.v : (english ? 'No approved record yet' : 'لا يوجد سجل معتمد بعد')}</small>
        </article>
      })}
    </div>
  </section>
}

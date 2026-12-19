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
  return <section className="compact-card daily-wird-card" aria-labelledby="daily-wird-title">
    <header className="daily-wird-intro"><div><h2 id="daily-wird-title">{english ? 'Today’s Wird' : 'ورد اليوم'}</h2><p>{english ? 'Your approved learning records, grouped simply.' : 'ملخص سجلاتك المعتمدة في ثلاثة مسارات.'}</p></div></header>
    <div className="daily-wird-grid">
      {items.map(item => {
        const latest = item.rows[0]
        return <article className={'daily-wird-item' + (latest ? '' : ' is-empty')} key={item.key}>
          <span>{item.title}</span><strong>{formatLocaleDigits(item.rows.length)}</strong><small>{item.hint}</small>
          {latest ? <p>{latest.s} · {latest.v}</p> : <p>{english ? 'No approved record yet' : 'لا يوجد سجل معتمد بعد'}</p>}
        </article>
      })}
    </div>
  </section>
}

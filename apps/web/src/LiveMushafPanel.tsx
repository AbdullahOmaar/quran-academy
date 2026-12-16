import { useEffect, useMemo, useRef, useState } from 'react'
import { broadcastAcademyQuranPosition, subscribeAcademyQuranPosition, type AcademyQuranPosition, type AcademyQuranRealtimeStatus } from './lib/sync'

export type MushafWord = { id: string; text: string; surahId: number; ayahNumber: number; ayahLabel?: string }
type Props = {
  sessionId: string
  role: 'teacher' | 'student'
  words: MushafWord[]
  initialWordId?: string
  onSelectWord?: (word: MushafWord) => void
}
const uiText = (arabic: string, english: string) => document.documentElement.lang === 'en' ? english : arabic

/** Reader surface. The caller must supply a verified, licensed, riwayah-specific word corpus. */
export default function LiveMushafPanel({ sessionId, role, words, initialWordId, onSelectWord }: Props) {
  const [selectedId, setSelectedId] = useState(initialWordId || '')
  const [remotePosition, setRemotePosition] = useState<AcademyQuranPosition | null>(null)
  const [connection, setConnection] = useState<AcademyQuranRealtimeStatus | 'CONNECTING' | 'UNAVAILABLE'>('CONNECTING')
  const [error, setError] = useState('')
  const sequence = useRef(0)
  const latestSequence = useRef(0)
  const selectedWord = useMemo(() => words.find(word => word.id === selectedId) || null, [words, selectedId])
  const remoteWord = useMemo(() => words.find(word => word.id === remotePosition?.wordId) || null, [words, remotePosition])

  useEffect(() => {
    if (!words.length) {
      setConnection('UNAVAILABLE')
      setError('')
      return
    }
    let active = true
    let unsubscribe: (() => void) | undefined
    setConnection('CONNECTING')
    subscribeAcademyQuranPosition(sessionId, position => {
      if (!active || position.sequence <= latestSequence.current) return
      latestSequence.current = position.sequence
      setRemotePosition(position)
      if (role === 'student') setSelectedId(position.wordId)
    }, status => {
      if (!active) return
      setConnection(status)
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setError(uiText('تعذّر الاتصال بالمصحف الحي حاليًا. حاول لاحقًا.', 'Live Mushaf connection is temporarily unavailable. Please try later.'))
      } else if (status === 'SUBSCRIBED') setError('')
    }).then(stop => { if (active) unsubscribe = stop; else stop() }).catch(() => {
      if (active) {
        setConnection('UNAVAILABLE')
        setError(uiText('المصحف الحي غير متاح حاليًا. سيظهر بعد اكتمال إعداد المصدر المعتمد.', 'Live Mushaf is unavailable until the approved corpus is configured.'))
      }
    })
    return () => { active = false; unsubscribe?.() }
  }, [sessionId, role, words.length])

  async function chooseWord(word: MushafWord) {
    if (role !== 'teacher' || connection !== 'SUBSCRIBED') return
    setError('')
    const nextSequence = Math.max(sequence.current, latestSequence.current) + 1
    try {
      await broadcastAcademyQuranPosition({ sessionId, wordId: word.id, surahId: word.surahId, ayahNumber: word.ayahNumber, sequence: nextSequence, sentAt: new Date().toISOString() })
      sequence.current = nextSequence
      setSelectedId(word.id)
      onSelectWord?.(word)
    } catch {
      setError(uiText('تعذّرت مزامنة موضع القراءة. لم يتم تأكيد الإرسال؛ حاول مجددًا.', 'The reading position was not confirmed. Please try again.'))
    }
  }

  return <section className="lesson-detail-card live-mushaf-panel" aria-label={uiText('المصحف الداخلي','Internal Mushaf')}>
    <header className="live-mushaf-header">
      <div>
        <p className="live-mushaf-kicker">وِرد · {uiText('المصحف الداخلي','Internal Mushaf')}</p>
        <h2>{role === 'teacher' ? uiText('موضع القراءة الحالي','Current reading position') : uiText('قراءة المعلم الآن','Teacher’s current reading')}</h2>
      </div>
      {!words.length
        ? <span className="feature-coming-soon">{uiText('قريبًا','Coming soon')}</span>
        : <span className={connection === 'SUBSCRIBED' ? 'live-mushaf-connection is-connected' : 'live-mushaf-connection'}>{connection === 'SUBSCRIBED' ? uiText('متصل','Connected') : connection === 'CONNECTING' ? uiText('جارٍ الاتصال','Connecting') : uiText('المزامنة غير متاحة','Sync unavailable')}</span>}
    </header>
    {role === 'student' && remoteWord && <p className="live-mushaf-current">{uiText('المعلم يقرأ الآن:','Teacher is reading:')} {remoteWord.ayahLabel || uiText('السورة','Surah')+' '+remoteWord.surahId+' · '+uiText('الآية','Ayah')+' '+remoteWord.ayahNumber}</p>}
    {words.length ? <div className="live-mushaf-words" aria-label={uiText('كلمات الآيات','Ayah words')}>
      {words.map(word => <button key={word.id} type="button" disabled={role !== 'teacher' || connection !== 'SUBSCRIBED'} onClick={() => void chooseWord(word)} aria-pressed={selectedId === word.id} className={selectedId === word.id ? 'live-mushaf-word is-current' : 'live-mushaf-word'}>{word.text}</button>)}
    </div> : <div className="empty live-mushaf-empty" role="status">
      <span className="live-mushaf-bookmark" aria-hidden="true">۞</span>
      <div><b>{uiText('المصحف قيد التجهيز','Mushaf setup in progress')}</b><p>{uiText('سيُفعّل تعليم الكلمة الحالية بعد اعتماد نص حفص كامل من مصدر موثّق ومرخّص. لن نعرض نصًا قرآنيًا أو كلمات تجريبية.','Word-by-word highlighting will be enabled after a complete, verified and licensed Hafs corpus is approved. No placeholder Quran text will be shown.')}</p></div>
    </div>}
    {selectedWord && <p className="live-mushaf-location">{selectedWord.ayahLabel || uiText('السورة','Surah')+' '+selectedWord.surahId+' · '+uiText('الآية','Ayah')+' '+selectedWord.ayahNumber}</p>}
    {error && <p role="status" className="live-mushaf-error">{error}</p>}
    {role === 'teacher' && words.length > 0 && <p className="live-mushaf-help">{uiText('اختيار الكلمة يرسل موضع القراءة للطالب بعد تأكيد الخادم.','Selecting a word sends the reading position after server acknowledgement.')}</p>}
  </section>
}

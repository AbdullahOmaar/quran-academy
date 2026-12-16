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
        setError(uiText('تعذّر الاتصال بالمصحف الحي حاليًا. حاول لاحقًا.', 'Live Mushaf connection is temporarily unavailable. Please try again later.'))
      } else if (status === 'SUBSCRIBED') {
        setError('')
      }
    }).then(stop => { if (active) unsubscribe = stop; else stop() }).catch(() => {
      if (active) {
        setConnection('UNAVAILABLE')
        setError(uiText('المصحف الحي غير متاح حاليًا. سيظهر بعد اكتمال إعداد المصدر المعتمد.', 'Live Mushaf is currently unavailable. It will appear once the approved source is ready.'))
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
      setError(uiText('تعذّرت مزامنة موضع القراءة حاليًا. لم يتم تأكيد الإرسال؛ حاول مجددًا.', 'The reading position could not be synced. It was not confirmed; please try again.'))
    }
  }

  return <section dir={document.documentElement.lang === 'en' ? 'ltr' : 'rtl'} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" aria-label={uiText('المصحف الحي', 'Live Mushaf')}>
    <header className="mb-4 flex items-center justify-between gap-3">
      <div><p className="text-xs font-semibold text-emerald-700">وِرد · {uiText('المصحف الحي', 'Live Mushaf')}</p><h2 className="mt-1 text-lg font-bold text-slate-900">{role === 'teacher' ? uiText('اختر موضع القراءة', 'Choose a reading position') : uiText('موضع قراءة المعلم', 'Teacher reading position')}</h2></div>
      {!words.length
        ? <span className="feature-coming-soon">{uiText('قريبًا', 'Coming soon')}</span>
        : <span className={`rounded-full px-3 py-1 text-xs font-semibold ${connection === 'SUBSCRIBED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{connection === 'SUBSCRIBED' ? uiText('متصل', 'Connected') : connection === 'CONNECTING' ? uiText('جارٍ الاتصال', 'Connecting') : uiText('المزامنة غير متاحة حاليًا', 'Sync is currently unavailable')}</span>}
    </header>
    {role === 'student' && remoteWord && <p className="mb-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">{uiText('المعلم يقرأ الآن:', 'Teacher is reading:')} {remoteWord.ayahLabel || `${uiText('السورة', 'Surah')} ${remoteWord.surahId} · ${uiText('الآية', 'Ayah')} ${remoteWord.ayahNumber}`}</p>}
    {words.length ? <div className="flex flex-wrap gap-2" aria-label={uiText('كلمات الآيات', 'Ayah words')}>
      {words.map(word => <button key={word.id} type="button" disabled={role !== 'teacher' || connection !== 'SUBSCRIBED'} onClick={() => void chooseWord(word)} aria-pressed={selectedId === word.id} className={`rounded-xl border px-3 py-2 text-lg transition ${selectedId === word.id ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-100' : 'border-slate-200 bg-white text-slate-800'} disabled:cursor-not-allowed disabled:opacity-60`}>{word.text}</button>)}
    </div> : <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm leading-7 text-slate-600" role="status">
      <span className="feature-coming-soon">{uiText('قريبًا', 'Coming soon')}</span>
      <p>{uiText('سيُفعّل المصحف الحي بعد اعتماد مصدر كلمات موثّق ومرخّص للرواية المختارة. لن نعرض نصًا أو معرّفات تجريبية.', 'Live Mushaf will be enabled after a verified, licensed word source is approved for the selected riwayah. No unverified text or placeholder IDs are shown.')}</p>
    </div>}
    {selectedWord && <p className="mt-3 text-xs text-slate-500">{selectedWord.ayahLabel || `${uiText('السورة', 'Surah')} ${selectedWord.surahId} · ${uiText('الآية', 'Ayah')} ${selectedWord.ayahNumber}`}</p>}
    {error && <p role="status" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}
    {role === 'teacher' && <p className="mt-3 text-xs text-slate-500">{uiText('اختيار الكلمة يرسل موضع القراءة للطالب بعد تأكيد الخادم.', 'Selecting a word sends the reading position to the student only after server acknowledgement.')}</p>}
  </section>
}

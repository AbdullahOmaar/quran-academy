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
      setError('لم يتم ربط مصدر كلمات موثّق لهذه الرواية بعد؛ لن نعرض نصًا أو معرّفات تجريبية.')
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
    }, (status, message) => {
      if (!active) return
      setConnection(status)
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') setError(message || 'تعذّر الاتصال بالمصحف الحي')
    }).then(stop => { if (active) unsubscribe = stop; else stop() }).catch(cause => {
      if (active) { setConnection('UNAVAILABLE'); setError(cause instanceof Error ? cause.message : 'تعذّر تشغيل المزامنة') }
    })
    return () => { active = false; unsubscribe?.() }
  }, [sessionId, role])
  async function chooseWord(word: MushafWord) {
    if (role !== 'teacher') return
    setSelectedId(word.id)
    setError('')
    onSelectWord?.(word)
    const nextSequence = Math.max(sequence.current, latestSequence.current) + 1
    sequence.current = nextSequence
    try {
      await broadcastAcademyQuranPosition({ sessionId, wordId: word.id, surahId: word.surahId, ayahNumber: word.ayahNumber, sequence: nextSequence, sentAt: new Date().toISOString() })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذّرت مزامنة موضع القراءة')
    }
  }
  return <section dir="rtl" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" aria-label="المصحف الحي">
    <header className="mb-4 flex items-center justify-between gap-3">
      <div><p className="text-xs font-semibold text-emerald-700">وِرد · المصحف الحي</p><h2 className="mt-1 text-lg font-bold text-slate-900">{role === 'teacher' ? 'اختر موضع القراءة' : 'موضع قراءة المعلم'}</h2></div>
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${connection === 'SUBSCRIBED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{connection === 'SUBSCRIBED' ? 'متصل' : connection === 'CONNECTING' ? 'جارٍ الاتصال' : 'المزامنة غير متاحة'}</span>
    </header>
    {role === 'student' && remoteWord && <p className="mb-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">المعلم يقرأ الآن: {remoteWord.ayahLabel || `السورة ${remoteWord.surahId} · الآية ${remoteWord.ayahNumber}`}</p>}
    {words.length ? <div className="flex flex-wrap gap-2" aria-label="كلمات الآيات">
      {words.map(word => <button key={word.id} type="button" disabled={role !== 'teacher' || connection !== 'SUBSCRIBED'} onClick={() => void chooseWord(word)} aria-pressed={selectedId === word.id} className={`rounded-xl border px-3 py-2 text-lg transition ${selectedId === word.id ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-100' : 'border-slate-200 bg-white text-slate-800'} disabled:cursor-not-allowed disabled:opacity-60`}>{word.text}</button>)}
    </div> : <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm leading-7 text-slate-600" role="status">المصحف الحي جاهز لعرض الكلمات بعد ربط corpus موثّق للرواية المختارة بمعرّفات ثابتة. اختيار الكلمات والمزامنة متوقفان مؤقتًا بدل عرض نص غير معتمد.</div>}
    {selectedWord && <p className="mt-3 text-xs text-slate-500">{selectedWord.ayahLabel || `السورة ${selectedWord.surahId} · الآية ${selectedWord.ayahNumber}`}</p>}
    {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {role === 'teacher' && <p className="mt-3 text-xs text-slate-500">اختيار الكلمة يرسل موضع القراءة للطالب بعد تأكيد الخادم.</p>}
  </section>
}

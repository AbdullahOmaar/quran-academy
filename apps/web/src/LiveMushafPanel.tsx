import { useEffect, useMemo, useRef, useState } from 'react'
import { useLanguage } from './i18n'
import { broadcastAcademyQuranPosition, subscribeAcademyQuranPosition, type AcademyQuranPosition, type AcademyQuranRealtimeStatus } from './lib/sync'

export type QuranRiwayahCode = 'hafs' | 'warsh' | 'qaloon' | 'al-duri' | 'shuba'
export const DEFAULT_QURAN_RIWAYAH: QuranRiwayahCode = 'hafs'
export type MushafTajweedRange = [start: number, end: number, rule: string]
export type MushafWord = { id: string; text: string; surahId: number; ayahNumber: number; wordIndex: number; pageNumber?: number; ayahLabel?: string; tajweed?: MushafTajweedRange[] }
export type MushafCorpusApproval = {
  riwayahCode: QuranRiwayahCode
  sourceName: string
  sourceVersion: string
  sourceChecksum: string
  dataChecksum: string
  license: string
  attribution: string
  sourceUrl: string
  approved: boolean
}
type Props = {
  sessionId: string
  role: 'teacher' | 'student'
  words: MushafWord[]
  corpus?: MushafCorpusApproval
  initialWordId?: string
  onSelectWord?: (word: MushafWord) => void
  selectedRiwayah?: QuranRiwayahCode
}
const EMPTY_WORDS: MushafWord[] = []
const uiText = (arabic: string, english: string) => document.documentElement.lang === 'en' ? english : arabic
const TAJWEED_RULE_TOKENS: Record<string, string> = {
  madd_2: 'madd', madd_246: 'madd', madd_6: 'madd', madd_muttasil: 'madd', madd_munfasil: 'madd',
  ghunnah: 'ghunnah', qalqalah: 'qalqalah', idghaam_ghunnah: 'idgham', idghaam_no_ghunnah: 'idgham',
  ikhfa: 'ikhfa', ikhfa_shafawi: 'ikhfa', iqlab: 'iqlab',
}
function renderTajweedWord(word: MushafWord) {
  const chars = Array.from(word.text)
  const ranges = word.tajweed || []
  if (!ranges.length) return word.text
  const owners: (string | null)[] = Array(chars.length).fill(null)
  for (const range of ranges) {
    if (!Array.isArray(range) || range.length !== 3) continue
    const [start, end, rule] = range
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || typeof rule !== 'string' || start < 0 || end <= start || end > chars.length) continue
    for (let i = start; i < end; i++) owners[i] = rule
  }
  const segments: { text: string; rule: string | null }[] = []
  for (let i = 0; i < chars.length;) {
    const rule = owners[i]
    let end = i + 1
    while (end < chars.length && owners[end] === rule) end++
    segments.push({ text: chars.slice(i, end).join(''), rule })
    i = end
  }
  return segments.map((segment, index) => segment.rule
    ? <span key={index} className={`live-mushaf-tajweed is-${TAJWEED_RULE_TOKENS[segment.rule] || 'annotated'}`} data-tajweed-rule={segment.rule}>{segment.text}</span>
    : <span key={index}>{segment.text}</span>)
}
const stableWordId = (word: MushafWord, riwayahCode: string) =>
  riwayahCode + ':' + String(word.surahId).padStart(3, '0') + ':' +
  String(word.ayahNumber).padStart(3, '0') + ':' + String(word.wordIndex).padStart(3, '0')

/** Reader surface: caller must supply a verified, licensed, riwayah-specific word corpus. Text is rendered only with an explicitly approved, checksummed Hafs corpus. */
export default function LiveMushafPanel({ sessionId, role, words, corpus, initialWordId, onSelectWord, selectedRiwayah = DEFAULT_QURAN_RIWAYAH }: Props) {
  useLanguage()
  const [integrityVerified, setIntegrityVerified] = useState(false)
  useEffect(() => {
    let active = true
    setIntegrityVerified(false)
    if (!corpus?.dataChecksum || !/^[a-f0-9]{64}$/.test(corpus.dataChecksum) || !words.length) return
    void (async () => {
      try {
        const bytes = new TextEncoder().encode(JSON.stringify(words))
        const digest = await crypto.subtle.digest('SHA-256', bytes)
        const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
        if (active) setIntegrityVerified(actual === corpus.dataChecksum)
      } catch {
        if (active) setIntegrityVerified(false)
      }
    })()
    return () => { active = false }
  }, [corpus?.dataChecksum, words])
  const ids = words.map(word => word.id)
  const corpusReady = Boolean(
    corpus?.approved &&
    corpus.riwayahCode === selectedRiwayah &&
    corpus.sourceName.trim() &&
    corpus.sourceVersion.trim() &&
    /^[a-f0-9]{64}$/.test(corpus.sourceChecksum) &&\n    /^[a-f0-9]{64}$/.test(corpus.dataChecksum) &&\n    integrityVerified &&
    corpus.license.trim() &&
    corpus.attribution.trim() &&
    corpus.sourceUrl.startsWith('https://') &&
    words.length > 0 &&
    new Set(ids).size === ids.length &&
    words.every(word =>
      word.text.trim() &&
      word.surahId >= 1 && word.surahId <= 114 &&
      word.ayahNumber > 0 && word.wordIndex > 0 &&
      Number.isSafeInteger(word.pageNumber) && Number(word.pageNumber) >= 1 && Number(word.pageNumber) <= 604 &&
      word.id === stableWordId(word, selectedRiwayah)
    )
  )
  const availableWords = corpusReady ? words : EMPTY_WORDS
  const positionStorageKey = `ward-mushaf-position-v1:${sessionId}:${selectedRiwayah}`
  const [selectedId, setSelectedId] = useState(() => {
    if (initialWordId) return initialWordId
    try { return localStorage.getItem(positionStorageKey) || '' } catch { return '' }
  })
  const [remotePosition, setRemotePosition] = useState<AcademyQuranPosition | null>(null)
  const [connection, setConnection] = useState<AcademyQuranRealtimeStatus | 'CONNECTING' | 'UNAVAILABLE'>('CONNECTING')
  const [error, setError] = useState('')
  const sequence = useRef(0)
  const latestSequence = useRef(0)
  const selectedWord = useMemo(() => availableWords.find(word => word.id === selectedId) || null, [availableWords, selectedId])
  const remoteWord = useMemo(() => availableWords.find(word => word.id === remotePosition?.wordId) || null, [availableWords, remotePosition])
  const pageNumbers = useMemo(() => [...new Set(availableWords.map(word => word.pageNumber as number))].sort((a, b) => a - b), [availableWords])
  const activePage = selectedWord?.pageNumber || remoteWord?.pageNumber || pageNumbers[0]
  const visibleWords = activePage ? availableWords.filter(word => word.pageNumber === activePage) : availableWords

  useEffect(() => {
    if (!corpusReady) return
    if (selectedId && !availableWords.some(word => word.id === selectedId)) setSelectedId('')
  }, [corpusReady, availableWords, selectedId])

  useEffect(() => {
    if (!selectedId) return
    try { localStorage.setItem(positionStorageKey, selectedId) } catch { /* Position remains usable when storage is unavailable. */ }
  }, [positionStorageKey, selectedId])

  useEffect(() => {
    if (role !== 'student' || !selectedId) return
    const current = Array.from(document.querySelectorAll<HTMLButtonElement>('.live-mushaf-word')).find(node => node.dataset.wordId === selectedId)
    current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [role, selectedId, activePage])

  useEffect(() => {
    if (!corpusReady) {
      setConnection('UNAVAILABLE')
      setError('')
      setRemotePosition(null)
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
  }, [sessionId, role, corpusReady, availableWords])

  async function chooseWord(word: MushafWord) {
    if (role !== 'teacher' || !corpusReady || connection !== 'SUBSCRIBED') return
    setError('')
    const nextSequence = Math.max(sequence.current, latestSequence.current) + 1
    try {
      await broadcastAcademyQuranPosition({ sessionId, wordId: word.id, surahId: word.surahId, ayahNumber: word.ayahNumber, pageNumber: word.pageNumber, sequence: nextSequence, sentAt: new Date().toISOString() })
      sequence.current = nextSequence
      setSelectedId(word.id)
      onSelectWord?.(word)
    } catch {
      setError(uiText('تعذّرت مزامنة موضع القراءة. لم يتم تأكيد الإرسال؛ حاول مجددًا.', 'The reading position was not confirmed. Please try again.'))
    }
  }

  const changePage = (direction: -1 | 1) => {
    if (role !== 'teacher' || !activePage) return
    const nextPage = pageNumbers[pageNumbers.indexOf(activePage) + direction]
    const firstWord = availableWords.find(word => word.pageNumber === nextPage)
    if (firstWord) void chooseWord(firstWord)
  }

  return <section className="lesson-detail-card live-mushaf-panel" aria-label={uiText('المصحف الداخلي','Internal Mushaf')} data-corpus-ready={corpusReady ? 'true' : 'false'} data-riwayah={selectedRiwayah}>
    <header className="live-mushaf-header">
      <div>
        <p className="live-mushaf-kicker">وِرد · {uiText('المصحف الداخلي','Internal Mushaf')}</p>
        <h2>{role === 'teacher' ? uiText('موضع القراءة الحالي','Current reading position') : uiText('قراءة المعلم الآن','Teacher’s current reading')}</h2>
      </div>
      {!corpusReady
        ? <span className="feature-coming-soon">{uiText('قريبًا','Coming soon')}</span>
        : <span className={connection === 'SUBSCRIBED' ? 'live-mushaf-connection is-connected' : 'live-mushaf-connection'}>{connection === 'SUBSCRIBED' ? uiText('متصل','Connected') : connection === 'CONNECTING' ? uiText('جارٍ الاتصال','Connecting') : uiText('المزامنة غير متاحة','Sync unavailable')}</span>}
    </header>
    {corpusReady && pageNumbers.length > 1 && <nav className="live-mushaf-page-controls" aria-label={uiText('التنقل بين صفحات المصحف','Mushaf page navigation')}>
      <button type="button" disabled={role !== 'teacher' || !pageNumbers.includes((activePage || 1) - 1)} onClick={() => changePage(-1)}>{uiText('الصفحة السابقة','Previous page')}</button>
      <span aria-live="polite">{uiText('صفحة','Page')} {activePage} / 604</span>
      <button type="button" disabled={role !== 'teacher' || !pageNumbers.includes((activePage || 1) + 1)} onClick={() => changePage(1)}>{uiText('الصفحة التالية','Next page')}</button>
    </nav>}
    {role === 'student' && remoteWord && <p className="live-mushaf-current" aria-live="polite">{uiText('المعلم يقرأ الآن:','Teacher is reading:')} {remoteWord.ayahLabel || uiText('السورة','Surah')+' '+remoteWord.surahId+' · '+uiText('الآية','Ayah')+' '+remoteWord.ayahNumber}</p>}
    {corpusReady ? <div className="live-mushaf-words" aria-label={uiText('كلمات الآيات','Ayah words')}>
      {visibleWords.map(word => <button key={word.id} type="button" disabled={role !== 'teacher' || connection !== 'SUBSCRIBED'} onClick={() => void chooseWord(word)} aria-pressed={selectedId === word.id} aria-current={selectedId === word.id ? 'true' : undefined} data-word-id={word.id} data-surah-id={word.surahId} data-ayah-number={word.ayahNumber} data-word-index={word.wordIndex} aria-label={word.ayahLabel || uiText('السورة','Surah')+' '+word.surahId+' · '+uiText('الآية','Ayah')+' '+word.ayahNumber+' · '+word.text} className={selectedId === word.id ? 'live-mushaf-word is-current' : 'live-mushaf-word'}>{renderTajweedWord(word)}</button>)}
    </div> : <div className="empty live-mushaf-empty" role="status">
      <span className="live-mushaf-bookmark" aria-hidden="true">۞</span>
      <div><b>{uiText('المصحف قيد التجهيز','Mushaf setup in progress')}</b><p>{uiText('سيُفعّل تعليم الكلمة الحالية بعد اعتماد مصدر حفص موثّق ومرخّص، ومراجعة بصمته ومعرّفات كلماته. لن نعرض نصًا قرآنيًا أو كلمات تجريبية.','Word highlighting will be enabled after a verified and licensed Hafs source, checksum and stable word IDs are approved. No placeholder Quran text will be shown.')}</p></div>
    </div>}
    {selectedWord && <p className="live-mushaf-location" aria-live="polite">{selectedWord.ayahLabel || uiText('السورة','Surah')+' '+selectedWord.surahId+' · '+uiText('الآية','Ayah')+' '+selectedWord.ayahNumber}</p>}
    {corpusReady && corpus && <p className="live-mushaf-attribution">{corpus.attribution} · <a href={corpus.sourceUrl} target="_blank" rel="noopener noreferrer">{uiText('بيانات المصحف ومصدرها','Mushaf data source')}</a> · {corpus.license}</p>}
    {error && <p role="status" className="live-mushaf-error">{error}</p>}
    {role === 'teacher' && corpusReady && <p className="live-mushaf-help">{uiText('اختيار الكلمة يرسل موضع القراءة للطالب بعد تأكيد الخادم.','Selecting a word sends the reading position after server acknowledgement.')}</p>}
  </section>
}

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { CanvasRenderer, DEFAULTS, LAYER, QvpEngine, T, rgba, wasmUrl } from '@quran.ws/engine'
import { useLanguage } from './i18n'
import type { SessionRecord } from './lib/academy-model'
import { getMushafKeyboardTarget } from './lib/mushaf-keyboard-navigation.mjs'
import { readLocalMushafPosition, restoreMushafPosition, writeLocalMushafPosition } from './lib/mushaf-position-persistence.mjs'
import {
  broadcastAcademyQuranPosition,
  loadMushafPositionCheckpoint,
  saveMushafPositionCheckpoint,
  subscribeAcademyQuranPosition,
  type AcademyQuranPosition,
  type AcademyQuranRealtimeStatus,
} from './lib/sync'

export type QuranRiwayahCode = 'hafs'
export const DEFAULT_QURAN_RIWAYAH: QuranRiwayahCode = 'hafs'
type Props = {
  sessionId: string
  teacherId?: string
  role: 'teacher' | 'student' | 'admin'
  sessionStatus: string
  studentId: string
  session: Pick<SessionRecord, 'title' | 'date' | 'time'>
}
type ReaderWordMeta = { rasm_uthmani?: string; qpc?: string; w?: number }
const uiText = (arabic: string, english: string) => document.documentElement.lang === 'en' ? english : arabic
const pageFile = (page: number) => String(page).padStart(3, '0')
const wordKeyFromId = (wordId: string) => wordId.startsWith('hafs:') ? wordId.slice(5) : ''
const validWordId = (wordId: string) => /^hafs:(?:[1-9]|[1-9]\d|10\d|11[0-4]):[1-9]\d{0,2}:[1-9]\d{0,2}$/.test(wordId)

/** Quran.ws QVP reader. The build downloads and verifies the immutable Hafs data archive; the browser reads only same-origin assets. */
const StudentLessonPrepCard = lazy(() => import('./StudentLessonPrepCard'))

export default function LiveMushafPanel({ sessionId, teacherId, role, sessionStatus, studentId, session }: Props) {
  useLanguage()
  const [open, setOpen] = useState(false)
  const [engine, setEngine] = useState<any>(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [pageLoaded, setPageLoaded] = useState(false)
  const [selectedWordId, setSelectedWordId] = useState('')
  const [currentWordText, setCurrentWordText] = useState('')
  const [connection, setConnection] = useState<AcademyQuranRealtimeStatus | 'CONNECTING' | 'UNAVAILABLE' | 'POLLING'>('CONNECTING')
  const [error, setError] = useState('')
  const [loadingPage, setLoadingPage] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pageRef = useRef<any>(null)
  const rendererRef = useRef<any>(null)
  const wordMapRef = useRef<Record<string, ReaderWordMeta>>({})
  const pageNumberRef = useRef(1)
  const selectedWordIndexRef = useRef(-1)
  const highlightRef = useRef<number | null>(null)
  const sequenceRef = useRef(0)
  const latestSequenceRef = useRef(0)
  const activePageLoadRef = useRef(0)

  const drawPage = useCallback(() => {
    const canvas = canvasRef.current
    const stage = stageRef.current
    const page = pageRef.current
    if (!canvas || !stage || !page) return
    const rect = stage.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.max(1, Math.round(rect.width * dpr))
    canvas.height = Math.max(1, Math.round(rect.height * dpr))
    canvas.style.width = `${rect.width}px`
    canvas.style.height = `${rect.height}px`
    canvas.style.touchAction = 'pan-y'
    const layout = page.layout({ viewportW: rect.width, viewportH: rect.height, padTop: 12, padBottom: 12, padLeft: 8, padRight: 8, lineSpacing: 1, fillHeight: false, surahFrames: true, maxAspectSlack: DEFAULTS.ASPECT_SLACK, reflow: null })
    const view = { scale: layout.fitScale, offsetX: layout.fitX, offsetY: layout.fitY }
    canvas.dataset.wordHitpoints = JSON.stringify(Array.from({ length: Math.min(page.nWords, 8) }, (_, index) => {
      const bounds = page.wordBoundsView(index)
      return { id: `hafs:${page.wordKey(index)}`, x: (bounds.x0 + bounds.x1) / 2, y: (bounds.y0 + bounds.y1) / 2 }
    }))
    rendererRef.current ||= new CanvasRenderer(canvas)
    rendererRef.current.baseKey = ''
    rendererRef.current.draw(page, view, dpr)
  }, [])

  const loadPage = useCallback(async (nextPage: number, wordId?: string) => {
    if (!engine || !Number.isSafeInteger(nextPage) || nextPage < 1 || nextPage > 604) return false
    const loadId = ++activePageLoadRef.current
    setLoadingPage(true)
    setError('')
    try {
      const file = pageFile(nextPage)
      const [pageResponse, wordsResponse] = await Promise.all([
        fetch(`/quran/hafs/${file}.qvp`, { cache: 'force-cache' }),
        fetch(`/quran/hafs/${file}.words.json`, { cache: 'force-cache' }),
      ])
      if (!pageResponse.ok || !wordsResponse.ok) throw new Error('Page asset unavailable')
      const [pageBytes, words] = await Promise.all([
        pageResponse.arrayBuffer(), wordsResponse.json() as Promise<Record<string, ReaderWordMeta>>,
      ])
      if (loadId !== activePageLoadRef.current) return false
      const page = engine.loadPage(new Uint8Array(pageBytes))
      const keys = Array.from({ length: page.nWords }, (_, index: number) => page.wordKey(index) as string)
      if (keys.length !== Object.keys(words).length || keys.some(key => !words[key]?.rasm_uthmani)) {
        page.free()
        throw new Error('Page word map does not match its verified sidecar')
      }
      page.buildPaths()
      const previous = pageRef.current
      pageRef.current = page
      wordMapRef.current = words
      pageNumberRef.current = nextPage
      selectedWordIndexRef.current = -1
      highlightRef.current = null
      setPageNumber(nextPage)
      setPageLoaded(true)
      setLoadingPage(false)
      if (previous) previous.free()
      requestAnimationFrame(() => {
        drawPage()
        if (wordId) setSelectedWordId(wordId)
      })
      return true
    } catch {
      if (loadId === activePageLoadRef.current) {
        setLoadingPage(false)
        setPageLoaded(false)
        setError(uiText('تعذّر تحميل صفحة المصحف. حاول مرة أخرى.','The Mushaf page could not be loaded. Please try again.'))
      }
      return false
    }
  }, [engine, drawPage])

  const highlightWord = useCallback((wordId: string) => {
    const page = pageRef.current
    if (!page || !validWordId(wordId)) return false
    const key = wordKeyFromId(wordId)
    let index = -1
    for (let i = 0; i < page.nWords; i++) {
      if (page.wordKey(i) === key) { index = i; break }
    }
    if (index < 0) return false
    if (highlightRef.current !== null) page.removeHighlight(highlightRef.current)
    highlightRef.current = page.highlight(T.word(index), {
      mode: 'both', ink: '#0c716c', band: rgba('#0c716c', 0.2), radius: 1.5, ms: 0, layer: LAYER.SELECTION,
    })
    selectedWordIndexRef.current = index
    setSelectedWordId(wordId)
    setCurrentWordText(wordMapRef.current[key]?.rasm_uthmani || '')
    drawPage()
    return true
  }, [drawPage])

  const chooseWord = useCallback(async (index: number) => {
    const page = pageRef.current
    if (role !== 'teacher' || !['planned', 'active'].includes(sessionStatus) || !['SUBSCRIBED', 'POLLING'].includes(connection) || !page || !teacherId) return
    const word = page.words[index]
    const key = page.wordKey(index) as string
    const wordId = `hafs:${key}`
    if (!word || !validWordId(wordId)) return
    const sequence = Math.max(sequenceRef.current, latestSequenceRef.current) + 1
    const position: AcademyQuranPosition = {
      sessionId,
      wordId,
      surahId: Number(word.surah),
      ayahNumber: Number(word.ayah),
      pageNumber: pageNumberRef.current,
      sequence,
      sentAt: new Date().toISOString(),
      isVisible,
    }
    setError('')
    try {
      await saveMushafPositionCheckpoint({
        sessionId, teacherId, surahId: position.surahId, ayahNumber: position.ayahNumber,
        pageNumber: position.pageNumber!, wordId, riwayahCode: 'hafs', sequence, isVisible,
      })
      sequenceRef.current = sequence
      latestSequenceRef.current = sequence
      writeLocalMushafPosition(localStorage, sessionId, { pageNumber: position.pageNumber!, wordId })
      highlightWord(wordId)
      if (connection === 'SUBSCRIBED') {
        try {
          await broadcastAcademyQuranPosition(position)
        } catch {
          setConnection('POLLING')
          setError(uiText('تم حفظ الموضع، لكن الاتصال الفوري غير متاح؛ سيتابعه الطالب بالمزامنة الاحتياطية.','Position saved; realtime is unavailable, so the student will receive it through backup sync.'))
        }
      }
    } catch {
      setError(uiText('لم يتم تأكيد حفظ موضع القراءة. حاول مجددًا.','The reading position was not confirmed as saved. Please retry.'))
    }
  }, [role, sessionStatus, connection, teacherId, sessionId, isVisible, highlightWord])

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const bytes = new Uint8Array(await (await fetch(wasmUrl)).arrayBuffer())
        const loaded = await QvpEngine.init(bytes)
        if (active) setEngine(loaded)
        else loaded.free?.()
      } catch {
        if (active) setError(uiText('محرك المصحف غير متاح حاليًا.','The Mushaf engine is currently unavailable.'))
      }
    })()
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!engine) return
    let active = true
    void (async () => {
      let initialPage = 1
      const local = readLocalMushafPosition(localStorage, sessionId)
      if (local) {
        initialPage = local.pageNumber
        if (local.wordId) setSelectedWordId(local.wordId)
      }
      const restored = await restoreMushafPosition(sessionId, localStorage, loadMushafPositionCheckpoint)
      if (!active) return
      if (restored) {
        initialPage = restored.pageNumber
        if (restored.source === 'remote') {
          latestSequenceRef.current = Math.max(latestSequenceRef.current, restored.sequence)
          sequenceRef.current = Math.max(sequenceRef.current, restored.sequence)
          setIsVisible(restored.isVisible)
          setSelectedWordId(restored.isVisible ? restored.wordId || '' : '')
          setCurrentWordText('')
        } else if (restored.wordId) {
          setSelectedWordId(restored.wordId)
        }
      }
      if (active) await loadPage(initialPage)
    })()
    return () => { active = false }
  }, [engine, sessionId, loadPage])

  useEffect(() => {
    if (!engine) return
    let active = true
    let unsubscribe: (() => void) | undefined
    if (role === 'admin') {
      // Admin has read-only checkpoint access, not access to the private teacher/student Realtime channel.
      setConnection('POLLING')
      return () => { active = false }
    }
    setConnection('CONNECTING')
    subscribeAcademyQuranPosition(sessionId, position => {
      if (!active || position.sequence <= latestSequenceRef.current || !validWordId(position.wordId) || (role === 'student' && position.isVisible === false)) return
      latestSequenceRef.current = position.sequence
      setSelectedWordId(position.wordId)
      if (role === 'student') {
        void (async () => {
          if (position.pageNumber && position.pageNumber !== pageNumberRef.current) await loadPage(position.pageNumber)
          if (active) highlightWord(position.wordId)
        })()
      }
    }, status => {
      if (!active) return
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        setConnection('POLLING')
        setError(uiText('الاتصال الفوري غير متاح؛ سيُتابَع موضع القراءة المحفوظ تلقائيًا.','Realtime is unavailable; saved reading positions will be checked automatically.'))
      } else {
        setConnection(status)
        if (status === 'SUBSCRIBED') setError('')
      }
    }).then(stop => { if (active) unsubscribe = stop; else stop() }).catch(() => {
      if (active) { setConnection('POLLING'); setError(uiText('تعذّر فتح الاتصال الفوري؛ ستتم متابعة موضع القراءة المحفوظ.','Realtime could not start; saved reading positions will be checked.')) }
    })
    return () => { active = false; unsubscribe?.() }
  }, [engine, sessionId, role, loadPage, highlightWord])

  // The persisted checkpoint is polled while a read-only student or admin reader is open.
  // Admin uses polling only because it is not a member of the private teacher/student Realtime channel.
  useEffect(() => {
    if ((role !== 'student' && role !== 'admin') || !open) return
    let active = true
    let running = false
    const refreshCheckpoint = async () => {
      if (running) return
      running = true
      try {
        const checkpoint = await loadMushafPositionCheckpoint(sessionId)
        if (!active || !checkpoint || checkpoint.sequence <= latestSequenceRef.current) return
        latestSequenceRef.current = checkpoint.sequence
        sequenceRef.current = Math.max(sequenceRef.current, checkpoint.sequence)
        setIsVisible(checkpoint.isVisible)
        if (!checkpoint.isVisible) {
          setSelectedWordId('')
          setCurrentWordText('')
          return
        }
        if (checkpoint.pageNumber && checkpoint.pageNumber !== pageNumberRef.current) await loadPage(checkpoint.pageNumber)
        if (active && checkpoint.wordId) {
          setSelectedWordId(checkpoint.wordId)
          highlightWord(checkpoint.wordId)
        }
      } catch {
        if (active && connection !== 'SUBSCRIBED') setConnection('UNAVAILABLE')
      } finally { running = false }
    }
    void refreshCheckpoint()
    const timer = window.setInterval(() => void refreshCheckpoint(), 2000)
    return () => { active = false; window.clearInterval(timer) }
  }, [role, open, sessionId, loadPage, highlightWord, connection])

  useEffect(() => {
    if (!pageLoaded || !selectedWordId) return
    if (role === 'student' && !isVisible) return
    highlightWord(selectedWordId)
  }, [pageLoaded, selectedWordId, role, isVisible, highlightWord])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const observer = new ResizeObserver(() => drawPage())
    observer.observe(stage)
    return () => observer.disconnect()
  }, [drawPage, pageLoaded])

  useEffect(() => () => {
    activePageLoadRef.current++
    pageRef.current?.free?.()
    engine?.free?.()
  }, [engine])

  async function turnPage(direction: -1 | 1) {
    const nextPage = pageNumberRef.current + direction
    if (nextPage < 1 || nextPage > 604) return
    if (role === 'admin') {
      await loadPage(nextPage)
      return
    }
    if (role !== 'teacher' || !['planned', 'active'].includes(sessionStatus) || !['SUBSCRIBED', 'POLLING'].includes(connection)) return
    if (await loadPage(nextPage) && pageRef.current?.nWords > 0) await chooseWord(0)
  }

  function onCanvasKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const page = pageRef.current
    if (!page || !pageLoaded) return
    if (event.key === 'Enter' || event.key === ' ') {
      if (role === 'teacher' && selectedWordIndexRef.current >= 0) {
        event.preventDefault()
        void chooseWord(selectedWordIndexRef.current)
      }
      return
    }
    const nextIndex = getMushafKeyboardTarget(
      selectedWordIndexRef.current,
      page.nWords,
      event.key,
      document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',
    )
    if (nextIndex === null) return
    event.preventDefault()
    const key = page.wordKey(nextIndex) as string
    const wordId = `hafs:${key}`
    if (validWordId(wordId)) highlightWord(wordId)
  }

  function onCanvasPointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (role !== 'teacher' || !['planned', 'active'].includes(sessionStatus) || !['SUBSCRIBED', 'POLLING'].includes(connection)) return
    const page = pageRef.current
    const canvas = canvasRef.current
    if (!page || !canvas) return
    const rect = canvas.getBoundingClientRect()
    const hit = page.hitTestView(event.clientX - rect.left, event.clientY - rect.top, { maxDistance: 7 })
    if (hit && hit.word >= 0) void chooseWord(hit.word)
  }

  const connected = connection === 'SUBSCRIBED' || connection === 'POLLING'
  const canTeach = role === 'teacher' && ['planned', 'active'].includes(sessionStatus) && connected
  const canNavigatePages = role === 'admin' || canTeach
  const statusLabel = connection === 'SUBSCRIBED' ? uiText('متصل','Connected') : connection === 'POLLING' ? uiText('مزامنة احتياطية','Backup sync') : connection === 'CONNECTING' ? uiText('جارٍ الاتصال','Connecting') : uiText('المزامنة غير متاحة','Sync unavailable')

  return <>
    {role === 'student' && sessionStatus === 'planned' && <Suspense fallback={null}>
      <StudentLessonPrepCard studentId={studentId} session={session} />
    </Suspense>}
    <details className="lesson-bottom-sheet live-mushaf-sheet" open={open} data-riwayah="hafs">
    <summary onClick={event => { event.preventDefault(); setOpen(value => !value) }}>
      <span className="live-mushaf-sheet-icon" aria-hidden="true">۞</span>
      {uiText('افتح المصحف الداخلي','Open internal Mushaf')}
      <span>{uiText('حفص','Hafs')} · {pageNumber}/604</span>
    </summary>
    <div className="lesson-sheet-body live-mushaf-sheet-body">
      <header className="live-mushaf-header">
        <div>
          <p className="live-mushaf-kicker">وِرد · {uiText('مصحف المدينة النبوية','Madinah Mushaf')} · {uiText('رواية حفص','Hafs narration')}</p>
          <h2>{role === 'teacher' ? uiText('اختر موضع القراءة','Select the reading position') : role === 'admin' ? uiText('معاينة المصحف — قراءة فقط','Mushaf preview — read only') : connected ? uiText('قراءة المعلم الآن','Teacher’s live reading') : connection === 'CONNECTING' ? uiText('جارٍ الاتصال بالمعلم','Connecting to teacher') : uiText('تصفح المصحف','Browse the Mushaf')}</h2>
        </div>
        <span className={connected ? 'live-mushaf-connection is-connected' : 'live-mushaf-connection'}>{statusLabel}</span>
      </header>
      <nav className="live-mushaf-page-controls" aria-label={uiText('التنقل بين صفحات المصحف','Mushaf page navigation')}>
        <button type="button" disabled={!canNavigatePages || pageNumber <= 1 || loadingPage} onClick={() => void turnPage(-1)}>{uiText('السابقة','Previous')}</button>
        <span aria-live="polite">{uiText('صفحة','Page')} {pageNumber} / 604</span>
        <button type="button" disabled={!canNavigatePages || pageNumber >= 604 || loadingPage} onClick={() => void turnPage(1)}>{uiText('التالية','Next')}</button>
      </nav>
      {role !== 'teacher' && <p className="live-mushaf-current" aria-live="polite">{role === 'admin' ? uiText('معاينة إدارية للموضع المحفوظ.','Admin preview of the saved reading position.') : connected ? uiText('أنت تتابع موضع معلمك مباشرة.','You are following your teacher’s position live.') : connection === 'CONNECTING' ? uiText('جارٍ الاتصال بموضع قراءة المعلم…','Connecting to the teacher’s reading position…') : uiText('موضع قراءة المعلم غير متاح حاليًا؛ ستظهر المتابعة المباشرة عند عودة الاتصال.','The teacher’s reading position is unavailable right now; live following will resume when the connection returns.')}{currentWordText ? ` ${currentWordText}` : ''}</p>}
      <div className="live-mushaf-canvas-stage" ref={stageRef} data-page={pageNumber} role="group" tabIndex={0} aria-label={uiText(`صفحة المصحف ${pageNumber} برواية حفص`, `Hafs Mushaf page ${pageNumber}`)} aria-describedby="live-mushaf-keyboard-help" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home End Enter Space" onKeyDown={onCanvasKeyDown}>
        <canvas ref={canvasRef} role="img" data-page-number={pageNumber} data-selected-word-id={selectedWordId} aria-label={uiText(`صفحة المصحف ${pageNumber} برواية حفص`,`Hafs Mushaf page ${pageNumber}`)} onPointerDown={onCanvasPointerDown} />
        {(!pageLoaded || loadingPage) && <div className="live-mushaf-loading" role="status">{uiText('جارٍ تحميل الصفحة…','Loading page…')}</div>}
      </div>
      {selectedWordId && currentWordText && <p className="live-mushaf-location" aria-live="polite">{currentWordText} · {selectedWordId.replace('hafs:', '')}</p>}
      <p id="live-mushaf-keyboard-help" className="live-mushaf-help">{role === 'teacher' ? uiText('استخدم الأسهم للتنقل بين الكلمات، ثم Enter أو المسافة لإرسال موضع القراءة للطالب.','Use the arrow keys to move between words, then press Enter or Space to share the reading position with the student.') : role === 'admin' ? uiText('معاينة إدارية للقراءة فقط؛ لا يمكن تغيير موضع قراءة الطالب.','Admin preview is read-only; student reading position cannot be changed.') : uiText('استخدم الأسهم للتنقل بين الكلمات وقراءة الموضع المحدد. عرض الطالب للقراءة فقط.','Use the arrow keys to explore words and hear the selected location. Student view is read-only.')}</p>
      {error && <p role="status" className="form-hint">{error}</p>}
      <p className="live-mushaf-attribution">{uiText('بيانات حفص من Quran.ws · صفحات مجمع الملك فهد لطباعة المصحف الشريف.','Hafs data from Quran.ws · page artwork by King Fahd Glorious Qur’an Printing Complex.')} · <a href="https://quran.ws/blocks/quran-engine" target="_blank" rel="noopener noreferrer">Quran.ws</a></p>
    </div>
  </details>
  </>
}

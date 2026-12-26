import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const reader = readFileSync(new URL('../src/LiveMushafPanel.tsx', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const sheetStyles = readFileSync(new URL('../src/styles/04-social-learning-and-bottom-sheets.css', import.meta.url), 'utf8')
const sheetLayoutStyles = readFileSync(new URL('../src/bottom-sheet-standard.css', import.meta.url), 'utf8')
const sheetStandard = readFileSync(new URL('../src/bottom-sheet-standard.css', import.meta.url), 'utf8')

test('teacher chooses a real page word, persists it, then broadcasts the same stable Quran.ws word key', () => {
  assert.ok(reader.includes("role: 'teacher' | 'student' | 'admin'"))
  assert.match(reader, /const wordId = `hafs:\$\{key\}`/)
  assert.match(reader, /await saveMushafPositionCheckpoint/)
  assert.match(reader, /await broadcastAcademyQuranPosition\(position\)/)
  assert.match(reader, /role !== 'teacher'/)
  assert.match(reader, /role === 'admin'/)
  assert.ok(reader.includes("setConnection('POLLING')"))
  assert.ok(reader.includes('Admin preview of the saved reading position.'))
  assert.match(reader, /!\['planned', 'active'\]\.includes\(sessionStatus\)/)
  assert.match(reader, /const canTeach = role === 'teacher' && \[\s*'planned', 'active'\s*\]\.includes\(sessionStatus\)/)
  assert.ok(reader.includes("const canNavigatePages = role === 'admin' || canTeach"))
  assert.match(reader, /if \(role === 'admin'\) \{\s*await loadPage\(nextPage\)\s*return\s*\}/)
  assert.match(reader, /page\.hitTestView\(event\.clientX - rect\.left, event\.clientY - rect\.top/)
  assert.match(reader, /page\.wordBoundsView\(index\)/)
  assert.doesNotMatch(reader, /viewToLayout\(/)
  assert.ok(reader.indexOf('await saveMushafPositionCheckpoint') < reader.indexOf('await broadcastAcademyQuranPosition(position)'))
  assert.match(reader, /role="group" tabIndex=\{0\}[^>]*onKeyDown=\{onCanvasKeyDown\}/)
  assert.match(reader, /aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home End Enter Space"/)
  assert.match(reader, /getMushafKeyboardTarget\(/)
  assert.match(reader, /role === 'teacher' && selectedWordIndexRef\.current >= 0/)
  assert.match(reader, /aria-describedby="live-mushaf-keyboard-help"/)
  assert.match(reader, /id="live-mushaf-keyboard-help"[^>]*aria|id="live-mushaf-keyboard-help"/)
})

test('student follows newer teacher positions; admin reads persisted checkpoints without Realtime writes', () => {
  assert.match(reader, /position\.sequence <= latestSequenceRef\.current/)
  assert.match(reader, /position\.pageNumber !== pageNumberRef\.current/)
  assert.match(reader, /if \(role === 'student'\)/)
  assert.match(reader, /highlightWord\(position\.wordId\)/)
  assert.match(reader, /position\.isVisible === false/)
  assert.match(reader, /if \(role === 'admin'\)[\s\S]*?setConnection\('POLLING'\)/)
  assert.ok(reader.includes("(role !== 'student' && role !== 'admin') || !open"))
})

test('reader uses the pinned QVP engine and same-origin verified page vectors and word sidecars', () => {
  assert.match(reader, /QvpEngine\.init\(bytes\)/)
  assert.match(reader, /fetch\(`\/quran\/hafs\/\$\{file\}\.qvp`/)
  assert.match(reader, /fetch\(`\/quran\/hafs\/\$\{file\}\.words\.json`/)
  assert.match(reader, /page\.buildPaths\(\)/)
  assert.match(reader, /page\.wordKey\(index\)/)
  assert.match(reader, /page\.highlight\(T\.word\(index\)/)
  assert.match(reader, /page\.nWords/)
  assert.doesNotMatch(reader, /quran\.ws\/api|cdn\.quran\.ws/)
})

test('the reader is a Nusuk-style bottom sheet that remains behind the mobile bottom bar', () => {
  assert.match(reader, /lesson-bottom-sheet live-mushaf-sheet/)
  assert.match(reader, /افتح المصحف الداخلي/)
  assert.match(sheetStyles, /\.live-mushaf-sheet\[open\]\{z-index:1100!important/)
  assert.match(sheetStandard, /\.dashboard-content:has\(details\.form-disclosure\[open\],\.lesson-bottom-sheet\[open\],\.chat-workspace\)[\s\S]*?transform:none!important/)
  assert.match(sheetStandard, /body:has\(details\.form-disclosure\[open\],\.lesson-bottom-sheet\[open\],\.chat-workspace\) \.route-transition[\s\S]*?transform:none!important/)
  assert.match(sheetStyles, /\.mobile-bottom-nav\{position:fixed;z-index:1200/)
  assert.match(sheetStyles, /padding-bottom:calc\(82px \+ env\(safe-area-inset-bottom\)\)/)
})

test('lesson pages lazy-load the reader with exact session, teacher and status context', () => {
  assert.match(app, /const LiveMushafPanel = lazy\(\(\) => import\('\.\/LiveMushafPanel'\)\)/)
  assert.match(app, /<Suspense fallback=\{<WirdMushafLoader/)
  assert.ok(app.includes('<LiveMushafPanel user={user} session={session}/>'))
  assert.match(reader, /type Props = \{ user: User; session: SessionRecord \}/)
  assert.match(reader, /const \{ id: sessionId, teacherId, status: sessionStatus \} = session/)
  assert.match(reader, /const \{ id: studentId, role \} = user/)
  assert.match(reader, /role === 'student' && sessionStatus === 'planned'/)
  assert.doesNotMatch(app, /!isAdmin&&<Suspense/)
})

test('student copy never promises live teacher following while Mushaf sync is unavailable', () => {
  assert.ok(reader.includes("connected ? uiText('قراءة المعلم الآن','Teacher’s live reading')"))
  assert.ok(reader.includes("connection === 'CONNECTING' ? uiText('جارٍ الاتصال بالمعلم','Connecting to teacher')"))
  assert.ok(reader.includes("connected ? uiText('أنت تتابع موضع معلمك مباشرة.','You are following your teacher’s position live.')"))
  assert.ok(reader.includes('موضع قراءة المعلم غير متاح حاليًا؛ ستظهر المتابعة المباشرة عند عودة الاتصال.'))
  assert.ok(reader.includes('The teacher’s reading position is unavailable right now; live following will resume when the connection returns.'))
})

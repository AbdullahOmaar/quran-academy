import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const app = read('../src/App.tsx')
const mascot = read('../src/WirdMascot.tsx')
const empty = read('../src/WirdEmpty.tsx')
const roleHero = read('../src/WirdRoleHero.tsx')
const dailyWird = read('../src/W.tsx')
const css = read('../src/WirdMascot.css')
const layered = read('../src/WirdMascotLayered.tsx')
const layeredCss = read('../src/WirdMascotLayered.css')
const liveMatrix = read('./wird-28-live-mascot-state-matrix.mjs')
const workflow = read('../../../.github/workflows/live-production-role-mushaf.yml')
const nusukTheme = read('../public/internal-nusuk-theme.css')

function section(source, start, end) {
  const from = source.indexOf(start)
  const to = source.indexOf(end, from + start.length)
  assert.notEqual(from, -1, 'Missing section start: ' + start)
  assert.notEqual(to, -1, 'Missing section end: ' + end)
  return source.slice(from, to)
}

test('approved mascot appears only in the three authenticated internal role heroes', () => {
  const student = section(app, 'function StudentPage(', 'function ClassRow(')
  const teacher = section(app, 'function TeacherPage(', 'function StudentRow(')
  const admin = section(app, 'function AdminPage(', 'function useAcademyInvoices(')
  const publicHome = section(app, 'function HomePage()', 'function PublicServices(')
  assert.ok(student.includes('<WirdRoleHero role="student"/>'))
  assert.ok(teacher.includes('<WirdRoleHero role="teacher"/>'))
  assert.ok(admin.includes('<WirdRoleHero role="admin"/>'))
  assert.doesNotMatch(publicHome, /WirdMascotLayered|WirdMascot variant=/, 'public landing hero remains unchanged')
  assert.doesNotMatch(layered, /'home'|home\?/, 'the layered mascot has no public-home mode')
  assert.doesNotMatch(layeredCss, /landing-art|landing-hero/, 'mascot CSS has no public landing selectors')
  assert.doesNotMatch(app.slice(0, app.indexOf('type ProfileSocialPost')), /WirdMascotLayered/, 'the public shell does not import the internal mascot')
  assert.ok(roleHero.includes("admin?'achievement':role"))
  assert.ok(roleHero.includes("english?'Every Wird begins with one step'"))
  assert.ok(roleHero.includes("english?'Your guidance makes a difference'") && roleHero.includes("english?'A clear view of every learning journey'"))
})

test('loading, empty and error feedback use distinct approved poses', () => {
  assert.ok(app.includes("workspaceState==='loading'") && app.includes('<WirdMascot variant="loading"/>'))
  assert.ok(app.includes("workspaceState==='error'") && app.includes('<WirdMascot variant="error"/>'))
  assert.ok(empty.includes('<WirdMascot variant="empty"/>'))
  for (const variant of ['student','teacher','loading','empty','error','achievement']) {
    assert.ok(mascot.includes(`'${variant}'`), `Missing ${variant} mascot variant`)
  }
})

test('pose sheets are local static assets and motion is reduced-motion safe', () => {
  assert.ok(layered.includes('wird-mascot-approved.webp'))
  assert.ok(css.includes('wird-mascot-poses-2.webp'))
  assert.ok(mascot.includes('<WirdMascotLayered variant={variant}/>'))
  assert.ok(css.includes('background-size:300% 200%'))
  assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'))
  assert.ok(css.includes('animation:none!important;transition:none!important;transform:none!important'))
  assert.ok(!mascot.includes('<video') && !mascot.includes('http://') && !mascot.includes('https://'))
})

test('mascot wrappers preserve the approved portrait proportions in compact and role-hero sizes', () => {
  // The layered source uses a 992×1240 tight viewBox; the static error fallback remains a portrait sprite.
  for (const rule of [
    '.wird-mascot--teacher{width:88px;height:110px;',
    '.wird-mascot--loading{width:64px;height:80px;',
    '.wird-mascot--empty{width:64px;height:80px;',
    '.wird-mascot--error{width:60px;height:112px;',
    '.wird-mascot--achievement{width:88px;height:110px;',
    '.wird-role-hero .wird-mascot--teacher,.wird-role-hero .wird-mascot--achievement{width:104px;height:130px}',
    '.wird-role-hero .wird-mascot--teacher,.wird-role-hero .wird-mascot--achievement{width:84px;height:105px}'
  ]) assert.ok(css.includes(rule), 'Missing portrait-safe sprite sizing: ' + rule)
  assert.ok(css.includes('background-size:300% 200%'))
})

test('approved empty mascot remains visible and keeps original colors on light and dark surfaces', () => {
  assert.ok(empty.includes('<WirdMascot variant="empty"/>'))
  assert.ok(css.includes('.empty .wird-mascot--empty{isolation:isolate;mix-blend-mode:normal;visibility:visible;opacity:1}'))
  assert.ok(css.includes('.empty .wird-mascot--empty .wird-mascot-layered,.empty .wird-mascot--empty .wird-mascot-layered svg{display:block;visibility:visible;opacity:1}'))
  assert.ok(css.includes('.empty .wird-mascot--empty .wird-mascot-layered .wird-mascot-layer{mix-blend-mode:normal}'))
  assert.ok(layeredCss.includes('@media(prefers-reduced-motion:reduce)'))
})

test('role heroes preserve character colors in both light and dark themes', () => {
  assert.ok(css.includes('min-height:190px'))
  assert.ok(css.includes('.wird-role-hero .wird-mascot--student{width:152px;height:190px}'))
  assert.ok(css.includes('.wird-role-hero .wird-mascot--teacher,.wird-role-hero .wird-mascot--achievement{width:104px;height:130px}'))
  assert.ok(css.includes('mix-blend-mode:normal'))
  assert.ok(!css.includes('mix-blend-mode:multiply'))
  assert.ok(css.includes('min-height:158px'))
  assert.ok(css.includes('width:124px;height:155px'))
  assert.ok(nusukTheme.includes('#root .app-shell .daily-wird-empty .wird-mascot{flex:0 0 48px!important;width:48px!important;height:90px!important;margin:0!important}'))
})

test('the zero-count Today’s Wird card shows the approved empty mascot pose', () => {
  assert.ok(dailyWird.includes('!hasApprovedEntries'))
  assert.ok(dailyWird.includes('<WirdMascot variant="empty"/>'))
  assert.ok(dailyWird.includes('className="daily-wird-empty" role="status"'))
})

test('daily Wird empty-state theme selectors use real CSS line breaks', () => {
  assert.ok(!nusukTheme.includes('\\n#root .app-shell .daily-wird-empty'), 'literal backslash-n must not join CSS selectors')
  for (const rule of [
    '\n#root .app-shell .daily-wird-empty{display:flex!important;align-items:center!important;gap:12px!important}',
    '\n#root .app-shell .daily-wird-empty .wird-mascot{flex:0 0 48px!important;width:48px!important;height:90px!important;margin:0!important}',
    '\n#root .app-shell .daily-wird-empty>span{min-width:0;flex:1 1 auto}'
  ]) assert.ok(nusukTheme.includes(rule), 'Missing selector on its own CSS line: ' + rule)
})

test('the mascot branch is registered for pull-request and merged live production QA', () => {
  const branch = 'fix/wird-mascot-pose-aspect-2026-12-22'
  const qaJobStart = workflow.indexOf('live-production-qa:');
  const qaJobEnd = workflow.indexOf('\n    runs-on:', qaJobStart);
  const qaJobHeader = workflow.slice(qaJobStart, qaJobEnd);
  assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'") && !qaJobHeader.includes('head.ref =='))
  assert.ok(workflow.includes('needs: preview-eligibility') && workflow.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'), 'all eligible same-repository preview branches are read-only by the shared preflight')
  assert.ok(workflow.includes(`.head.ref == "${branch}"`))
})

test('the existing Nusk-derived bottom bar and Bottom Sheet source contracts remain unchanged', () => {
  const shell = read('../src/styles/02-role-overviews-and-shell.css')
  const sheets = read('../src/bottom-sheet-standard.css')
  const plans = read('../src/PlansAdmin.tsx')
  assert.ok(shell.includes('.mobile-bottom-nav') || app.includes('mobile-bottom-nav'))
  assert.ok(sheets.includes('overflow-y:auto') && sheets.includes('overscroll-behavior:contain'))
  assert.ok(sheets.includes('calc(var(--wird-bottom-nav-height) + 2px)'))
  assert.ok(plans.includes('loadAcademyPlans'))
  assert.ok(app.includes('دخول سريع كـ الطالب'))
  assert.ok(app.includes('دخول سريع كـ المعلم'))
  assert.ok(app.includes('دخول سريع كـ الأدمن'))
})


test('internal role heroes, loading and empty states use independently animated source layers',()=>{
  assert.ok(mascot.includes("import { readLanguage } from './i18n'"),'internal mascot accessible labels must follow the selected locale')
  assert.ok(mascot.includes("variant==='error'?null:<WirdMascotLayered variant={variant}/>"))
  assert.ok(layered.includes('viewBox="154 430 992 1240"'))
  for(const variant of ['student','teacher','loading','empty','achievement']) assert.ok(layered.includes("'"+variant+"'"), 'Missing internal layered variant '+variant)
  assert.ok(layeredCss.includes('.wird-mascot-layered{position:relative;display:block;left:auto;bottom:auto;width:100%;height:100%;aspect-ratio:auto'),'the mascot must use its existing internal wrapper, not absolute public-hero positioning')
  assert.ok(liveMatrix.includes('captureRoleHero(page,role,theme,viewport)'))
  assert.ok(liveMatrix.includes('asset.layerCount!==8||asset.animatedLayers!==7'))
  assert.ok(liveMatrix.includes('details.layerCount!==8||details.animatedLayers!==7'),'role-hero gate must use the same eight-layer count as loading/empty')
  assert.ok(liveMatrix.includes('results.length!==48'))
  assert.ok(liveMatrix.includes("movedParts.includes('cover')") && liveMatrix.includes("animationName==='wird-mascot-blink'") && liveMatrix.includes('blinkScale>.5'),'internal role hero gate must prove cover motion and a visible blink')
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const app = read('../src/App.tsx')
const mascot = read('../src/WirdMascot.tsx')
const empty = read('../src/WirdEmpty.tsx')
const roleHero = read('../src/WirdRoleHero.tsx')
const css = read('../src/WirdMascot.css')
const workflow = read('../../../.github/workflows/live-production-role-mushaf.yml')

function section(source, start, end) {
  const from = source.indexOf(start)
  const to = source.indexOf(end, from + start.length)
  assert.notEqual(from, -1, 'Missing section start: ' + start)
  assert.notEqual(to, -1, 'Missing section end: ' + end)
  return source.slice(from, to)
}

test('approved mascot appears in student and teacher internal home heroes only', () => {
  const student = section(app, 'function StudentPage(', 'function ClassRow(')
  const teacher = section(app, 'function TeacherPage(', 'function StudentRow(')
  const admin = section(app, 'function AdminPage(', 'function useAcademyInvoices(')
  const publicHome = section(app, 'function HomePage()', 'function PublicServices(')
  assert.match(student, /wird-role-hero--student[\s\S]*<WirdMascot variant="student"\/>/)
  assert.match(teacher, /wird-role-hero--teacher[\s\S]*<WirdMascot variant="teacher"\/>/)
  assert.doesNotMatch(admin, /WirdMascot|wird-role-hero/)
  assert.doesNotMatch(publicHome, /WirdMascot|wird-role-hero/) 
  assert.ok(roleHero.includes("english?'Every Wird begins with one step'"))
  assert.ok(roleHero.includes("english?'Your guidance makes a difference'"))
  assert.match(app, /function HomePage\(\)[\s\S]*?<section className="landing-hero">/)
})

test('loading, empty and error feedback use distinct approved poses', () => {
  assert.match(app, /workspaceState==='loading'[\s\S]*?<WirdMascot variant="loading"\/>/)
  assert.match(app, /workspaceState==='error'[\s\S]*?<WirdMascot variant="error"\/>/)
  assert.match(app, /function Empty\([\s\S]*?<WirdMascot variant="empty"\/>/)
  for (const variant of ['student','teacher','loading','empty','error','achievement']) {
    assert.ok(mascot.includes(`'${variant}'`), `Missing ${variant} mascot variant`)
  }
})

test('pose sheets are local static assets and motion is reduced-motion safe', () => {
  assert.ok(css.includes("wird-mascot-approved.webp"))
  assert.ok(css.includes("wird-mascot-poses-1.webp"))
  assert.ok(css.includes("wird-mascot-poses-2.webp"))
  assert.ok(css.includes('background-size:300% 200%'))
  assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'))
  assert.ok(css.includes('animation:none!important;transition:none!important;transform:none!important'))
  assert.ok(!mascot.includes('<video') && !mascot.includes('http://') && !mascot.includes('https://'))
})

test('the mascot branch is registered for pull-request and merged live production QA', () => {
  const branch = 'feature/wird-mascot-internal-2026-12-22'
  assert.ok(workflow.includes(`head.ref == '${branch}'`))
  assert.ok(workflow.includes(`[ "$PR_HEAD_REF" = "${branch}" ]`))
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
  assert.ok(app.includes('دخول سريع كـ الطالب') || app.includes('Quick sign in as Student'))
  assert.ok(app.includes('دخول سريع كـ المعلم') || app.includes('Quick sign in as Teacher'))
  assert.ok(app.includes('دخول سريع كـ الأدمن') || app.includes('Quick sign in as Admin'))
})

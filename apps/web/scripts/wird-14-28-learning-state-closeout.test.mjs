import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page=readFileSync(new URL('../src/LearningModulesPage.tsx',import.meta.url),'utf8')
const mascotCss=readFileSync(new URL('../src/WirdMascot.css',import.meta.url),'utf8')
const empty=readFileSync(new URL('../src/WirdEmpty.tsx',import.meta.url),'utf8')
const loop=readFileSync(new URL('../src/LearningLoopPanel.tsx',import.meta.url),'utf8')

test('learning loading and error states use approved mascot variants and accessible semantics',()=>{
 assert.ok(page.includes('<WirdMascot variant="loading" className="learning-state-loading-mascot"/>'))
 assert.ok(page.includes('<WirdMascot variant="error" className="learning-state-error-mascot"/>'))
 assert.ok(page.includes('role="status"'))
 assert.ok(page.includes('role="alert"'))
 assert.ok(page.includes("onClick={()=>void refresh()}"))
 assert.ok(page.includes("تعذّر تحميل بعض بيانات مسارات التعلّم"))
})

test('every learning-path empty branch reuses shared WirdEmpty',()=>{
 assert.equal((page.match(/<WirdEmpty\s/g)||[]).length,5)
 assert.ok(empty.includes('<WirdMascot variant="empty"/>'))
 assert.ok(empty.includes('role="status"'))
})

test('learning state presentation stays compact and responsive in both themes',()=>{
 for(const marker of ['.learning-state-loading','.learning-state-error','var(--line)','var(--paper,#fffefa)','@media(max-width:720px)'])assert.ok(mascotCss.includes(marker))
})

test('existing learning forms remain Bottom Sheets and save paths stay unchanged',()=>{
 for(const marker of ['data-os223-presentation="sheet"','createPortal(','assessment-sheet-form','setAssignmentSheetOpen','setSubmissionSheetId','setReviewSheetId'])assert.ok(page.includes(marker))
 for(const marker of ['saveLearningHomework','submitLearningHomework','reviewLearningHomework'])assert.ok(page.includes(marker))
})

test('learning loop empty states reuse the approved mascot and error recovery is accessible',()=>{
 assert.equal(loop.split('<WirdEmpty ').length-1,7)
 assert.ok(loop.includes('<WirdMascot variant="error"/>'))
 assert.ok(loop.includes('role="alert"'))
 assert.ok(loop.includes('learning-state-error'))
 assert.ok(loop.includes("setReloadKey(value=>value+1)"))
 assert.ok(loop.includes('},[selectedPlan,demo,reloadKey,user.id])'))
 assert.ok(loop.includes('loadedPlanDaysFor=useRef(\'\')'))
 assert.ok(loop.includes('if(active){setPlanDaysLoadState(\'unavailable\')'))
 assert.ok(loop.includes('},[selectedSession,demo,reloadKey])'))
 assert.ok(loop.includes('},[selectedAssignment,demo,reloadKey])'))
})

test('lazy mascot fallback reserves responsive variant geometry without impersonating a rendered mascot',()=>{
 const slot=readFileSync(new URL('../src/WirdMascotSlot.tsx',import.meta.url),'utf8')
 const hero=readFileSync(new URL('../src/WirdRoleHero.tsx',import.meta.url),'utf8')
 const page=readFileSync(new URL('../src/LearningModulesPage.tsx',import.meta.url),'utf8')
 assert.ok(slot.includes('aria-hidden="true"'))
 assert.ok(slot.includes('aria-hidden="true"'))
 assert.doesNotMatch(slot,/data-wird-mascot=\{variant\}/)
 assert.ok(slot.includes('student:104,teacher:88,loading:64,empty:64,error:60,achievement:88'))
 assert.ok(slot.includes('aspectRatio:variant===\'error\'?60/112:4/5'))
 assert.ok(slot.includes('clamp(124px,10.55vw,152px)'))
 assert.ok(slot.includes('clamp(84px,7.22vw,104px)'))
 assert.ok(slot.includes('clamp(38px,3vw,44px)'))
 assert.ok(slot.includes('clamp(36px,2.78vw,40px)'))
 assert.ok(hero.includes('className="wird-role-hero-mascot"'))
 assert.ok(page.includes('className="learning-state-loading-mascot"'))
 assert.ok(page.includes('className="learning-state-error-mascot"'))
})


test('student insights hide source-dependent metrics instead of presenting unavailable data as zero',()=>{
 const panel=readFileSync(new URL('../src/StudentLearningInsightsPanel.tsx',import.meta.url),'utf8')
 for(const marker of ['const dailyAvailable = sourceAvailability.plans && daysLoadState === \'ready\'','const juzAvailable = sourceAvailability.plans && assessmentsAvailable','const focusAvailable = assessmentsAvailable && sourceAvailability.errors','const monthlyAvailable = dailyAvailable && assessmentsAvailable','not shown as zero','unverified coverage is hidden'])assert.ok(panel.includes(marker), 'missing source truth guard: '+marker)
 assert.ok(panel.includes('data-os223-presentation="sheet"'))
 assert.ok(panel.includes('onClick={onRetry}'))
})

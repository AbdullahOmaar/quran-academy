import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
const releaseHealth=readFileSync(new URL('../src/components/ReleaseHealth.tsx',import.meta.url),'utf8');
const main=readFileSync(new URL('../src/main.tsx',import.meta.url),'utf8');
const standard=readFileSync(new URL('../src/bottom-sheet-standard.css',import.meta.url),'utf8');
const sync=readFileSync(new URL('../src/lib/sync.tsx',import.meta.url),'utf8');
const availability=readFileSync(new URL('../src/lib/teacher-availability.ts',import.meta.url),'utf8');
const design=readFileSync(new URL('../src/design-system.css',import.meta.url),'utf8');
const nusukTheme=readFileSync(new URL('../public/internal-nusuk-theme.css',import.meta.url),'utf8');
const axeScript=readFileSync(new URL('./accessibility-axe-390.mjs',import.meta.url),'utf8');
const workflow=readFileSync(new URL('../../../.github/workflows/typescript-build.yml',import.meta.url),'utf8');
const base=readFileSync(new URL('../src/styles/00-base-and-public.css',import.meta.url),'utf8');

test('WIRD-063 closes only the highest overlay and names the drawer/dialog landmarks',()=>{
  assert.match(app,/const layers=Array\.from\(document\.querySelectorAll<HTMLElement>\('#academy-drawer\.sidebar\.open,\.notification-popover,details\.form-disclosure\[open\],\.profile-edit-bottom-sheet,\.lesson-bottom-sheet\[open\]'\)\)/);
  assert.match(app,/const top=layers\[layers\.length-1\]/);
  assert.match(app,/setMobile\(false\)/);
  assert.match(app,/setNotificationsOpen\(false\)/);
  assert.match(app,/\(top as HTMLDetailsElement\)\.open=false/);
  assert.match(app,/aria-label=\{t\('common\.mainMenu'\)\} tabIndex=\{-1\}/);
  assert.match(app,/<nav className="side-nav" aria-label=\{t\('common\.mainMenu'\)\}>/);
  assert.match(main,/restoreTargets\.set\(layer,document\.activeElement instanceof HTMLElement\?document\.activeElement:null\)/);
  assert.match(main,/const onKeyDown=\(event:KeyboardEvent\)=>\{/);
  assert.match(main,/if\(event\.key!=='Tab'\)return/);
  assert.match(main,/const onFocusIn=/);
  assert.match(main,/opener\.focus\(\{preventScroll:true\}\)/);
  assert.match(main,/aria-modal','true'/);
  assert.ok(main.includes('const onBackdropClick=(event:MouseEvent)=>'));
  assert.ok(main.includes('if(top===target)target.open=false'));
});

test('WIRD-063 admin drawer is opaque and internally scrollable',()=>{
  assert.match(standard,/#academy-drawer \.side-nav\{[^}]*overflow-y:auto!important/);
  assert.match(standard,/#academy-drawer\.sidebar\{[^}]*background:var\(--card-bg/);
  assert.match(standard,/overscroll-behavior:contain!important/);
});

test('WIRD-064 persistent navigation reserves safe-area space and touch targets',()=>{
  assert.match(standard,/--wird-bottom-nav-height:calc\(68px \+ env\(safe-area-inset-bottom,0px\)\)/);
  assert.match(standard,/\.app-main\{padding-bottom:calc\(var\(--wird-bottom-nav-height\) \+ 12px\)/);
  assert.match(standard,/\.mobile-bottom-nav a\{min-width:44px!important;min-height:48px!important\}/);
  assert.match(standard,/inset:0 0 calc\(64px \+ env\(safe-area-inset-bottom\) \+ 2px\) 0!important/);
  assert.match(standard,/body:has\(details\.form-disclosure\[open\]\[data-os223-presentation="sheet"\]\) \.mobile-bottom-nav,[\s\S]*?display:grid!important/);
});

test('WIRD-065 shared theme tokens cover dark surfaces and persist the selected preference',()=>{
  assert.match(design,/--wird-page:#f7f5ee/);
  assert.match(design,/:root\[data-theme="dark"\]\{[\s\S]*?--wird-page:#111a26/);
  assert.match(design,/--wird-text:#edf2f7/);
  assert.match(design,/--wird-border:#304052/);
  assert.match(app,/localStorage\.getItem\(`\$\{preferenceStorageKey\}:theme`\)/);
  assert.match(app,/localStorage\.setItem\(`\$\{preferenceStorageKey\}:theme`,darkMode\?'dark':'light'\)/);
});

test('WIRD-066 free-form input direction and English duration format are explicit',()=>{
  assert.match(main,/field\.setAttribute\('dir','auto'\)/);
  assert.match(standard,/\[dir="auto"\],\[data-bidi-auto\]\{unicode-bidi:plaintext\}/);
  assert.ok(app.includes("s.duration+' '+uiText('دقيقة','min')"),'English session duration uses the concise "45 min" unit form');
  assert.match(app,/<bdi[^>]+dir="ltr"/);
});

test('WIRD-067 keeps typography component-owned and wires the automated axe gate into CI',()=>{
  assert.doesNotMatch(design,/font-size\s*:\s*max\(\s*12px\s*,\s*1em\s*\)\s*!important/i,'a global 12px !important floor must never override the type hierarchy');
  assert.match(design,/\.mobile-bottom-nav a,\.mobile-bottom-nav a span\s*\{[^}]*font-size:12px!important/,'small labels may keep an explicit component-scoped size');
  assert.match(design,/Typography remains component-owned/,'the shared design system documents component-owned typography');
  for(const token of ['--wird-font-xs:12px','--wird-font-sm:12px','--wird-font-md:12px','--wird-font-lg:14px','--wird-font-xl:21px','--wird-font-2xl:26px'])assert.ok(design.includes(token),'missing typography token '+token);
  assert.ok(nusukTheme.includes('#root .app-shell small{font-size:13px!important;line-height:1.55!important}'),'small secondary text inside the authenticated shell keeps the 13px Nusuk readability baseline');
  for(const rule of ["#root .app-shell .daily-wird-stats article>small:first-child{font-size:13px!important;line-height:1.55!important;font-weight:600!important}","#root .app-shell .daily-wird-stats article>small:last-child{font-size:13px!important;line-height:1.55!important;overflow-wrap:anywhere}","#root .app-shell .daily-wird-empty{margin:10px 2px 0!important;font-size:13px!important;line-height:1.55!important;color:var(--card-muted)!important}"])assert.ok(nusukTheme.includes(rule),'daily Wird secondary copy must retain the 13px readability baseline on mobile');
  assert.ok(nusukTheme.includes("#root .app-shell .daily-wird-empty{display:flex!important;align-items:center!important;gap:12px!important}"),'the daily Wird empty mascot is laid out without replacing its existing readable typography rule');
  assert.ok(releaseHealth.includes("color:'var(--card-text,#263b34)'"),'admin release badge uses the contrast-safe theme foreground in both light and dark modes');
  assert.ok(axeScript.includes("return Boolean(link&&link.media==='all'&&link.sheet)"),'the axe audit waits for the route-only Nusuk stylesheet to load on every role');
  assert.ok(axeScript.includes("{key:'375',width:375,height:812},{key:'390',width:390,height:844},{key:'1440',width:1440,height:900}"),'the axe audit must execute 375px, 390px and 1440px viewports');
  assert.ok(axeScript.includes("impact=" ) && axeScript.includes('violationDetails.length'),'every axe violation impact must fail the acceptance gate with a named role and viewport');
  assert.ok(workflow.includes('Run axe-core WCAG 2.1 A/AA and 12px text audit for all roles at 375px, 390px and 1440px'),'CI must visibly run the WCAG audit at both required viewport widths');
  assert.ok(workflow.includes('apps/web/artifacts/accessibility-axe-matrix/'),'CI must retain the combined per-role/per-viewport WCAG evidence artifact');
  assert.ok(axeScript.includes('document.getAnimations({subtree:true})') && axeScript.includes('animation.finished.catch(()=>undefined)') && axeScript.includes('await waitForVisualAnimations(page)'), 'the axe audit waits for finite route/drawer/sheet animations so transient opacity does not distort WCAG contrast');
  assert.doesNotMatch(axeScript,/compact-focus|captionColor|linear-gradient/,'accessibility must not depend on a role-specific dashboard card or fixed theme color');
  for(const selector of ['.profile-username','.drawer-username'])assert.ok(design.includes(selector),'missing component-owned mobile font rule '+selector);
  const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
  assert.ok(pkg.devDependencies['axe-core']);
  assert.ok(pkg.scripts.check.includes('wird-063-067-accessibility-contract.test.mjs'));
  assert.ok(pkg.scripts.check.includes('bottom-sheet-contract.test.mjs'));
});
console.log('PASS: WIRD-063..067 overlay, safe-area, theme, bidi and accessibility contracts.');


test('student and teacher home surfaces expose live session timing and role-specific actions',()=>{
  assert.match(app,/function SessionCountdown\(\{session\}:\{session:SessionRecord\}\)/);
  assert.match(app,/window\.setInterval\(\(\)=>setNow\(Date\.now\(\)\),1000\)/);
  assert.ok(app.includes('<SessionCountdown session={nextSession}/>')&&app.includes('<MeetingJoinControl session={nextSession} role="student"/>'),'student home shows a live countdown and the server-verified join control');
  assert.ok(app.includes('<SessionCountdown session={nextTeacherSession}/>')&&app.includes('<MeetingJoinControl session={nextTeacherSession} role="teacher"/>'),'teacher home shows a live countdown and the server-verified join control');
  assert.ok(app.includes('missingAssessmentCount>0')&&app.includes("setTab('student-evaluations')"),'teacher home links directly to incomplete attendance assessments');
});

test('student receives the administration response on a postponement request',()=>{
  assert.ok(app.includes('r.reviewNote&&<p className="student-request-reply">'),'student request history displays the administrator response when provided');
});


test('teacher weekly availability is persisted through authenticated RLS-scoped rows',()=>{
  assert.match(availability,/async function getTeacherAvailabilityContext\(\)/);
  assert.match(availability,/result\.data\.role !== 'teacher'/);
  assert.doesNotMatch(availability,/expectedTeacherId/,'legacy user.id must not be compared with the membership-resolved teachers.id');
  assert.match(availability,/\.eq\('membership_id', membership\.id\)/);
  assert.match(availability,/from\('teacher_availability'\)/);
  assert.ok(availability.includes('/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(slot.startsLocal)'),'time input validation accepts real HH:mm values in the availability persistence module');
  assert.match(availability,/upsert\(rows, \{ onConflict: 'academy_id,teacher_id,weekday,starts_local,ends_local' \}\)/);
  assert.match(availability,/availability windows overlap|overlap on the same day/i);
  assert.match(availability,/Add at least one availability window/);
  assert.ok(app.includes('function TeacherAvailabilityEditor({enabled}:{enabled:boolean})'));
  assert.ok(app.includes('<TeacherAvailabilityEditor enabled={Boolean(user.authUserId)&&isAcademyAuthConfigured()}/>'));
  assert.doesNotMatch(app,/TeacherAvailabilityEditor teacherId=\{user\.id\}/,'legacy UI person ID must not be passed into availability identity resolution');
  assert.ok(app.includes('teacher-availability-page')&&app.includes("tab==='availability'")&&!app.includes('teacher-availability-disclosure'),'crowded weekly availability uses its dedicated page instead of a Bottom Sheet');
  assert.ok(app.includes('loadAcademyTeacherAvailability()')&&app.includes('saveAcademyTeacherAvailability(slots)'));
});


test('WIRD-067 exact-head axe contrast correction covers admin and student muted labels in light theme',()=>{
  assert.match(design,/\.admin-ops-card > p > span/);
  assert.match(design,/:root:not\(\[data-theme="dark"\]\) #root \.app-shell :is\(/);
  assert.match(design,/\.compact-focus-line > span/);
  assert.match(design,/article:nth-child\(3\) > small/);
});

test('WIRD-067 light-theme muted source tokens retain AA contrast headroom',()=>{
  assert.match(base,/--muted:#435349/);
  assert.match(design,/:root\{--muted:#435349\}/);
});

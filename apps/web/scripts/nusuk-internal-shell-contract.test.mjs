import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('../src/App.tsx');
const languagePicker = read('../src/components/LanguagePicker.tsx');
const shellCss = read('../src/styles/02-role-overviews-and-shell.css');
const sheetCss = read('../src/bottom-sheet-standard.css');
const chatCss = read('../src/styles/01-calendar-and-operations.css');
const socialCss = read('../src/styles/04-social-learning-and-bottom-sheets.css');
const themeCss = read('../public/internal-nusuk-theme.css');
const qaWorkflow = read('../../../.github/workflows/live-production-role-mushaf.yml');
const liveDemoScript = read('./live-filled-demo-390.mjs');
const nusukThemeMatrix = read('./live-nusuk-theme-matrix.mjs');
const officialNusukComparison = read('./compare-nusuk-official-live-390.mjs');
const persistentShell = read('./persistent-shell-navigation.mjs');

test('every authenticated role shares the single three-control, date-free app bar', () => {
  const start = app.indexOf('<header className="app-topbar">');
  const end = app.indexOf('</header>', start);
  assert.ok(start >= 0 && end > start, 'shared app bar exists');
  const header = app.slice(start, end);
  const controls = [...header.matchAll(/className="(top-avatar top-avatar-button|top-icon)"/g)].map(match => match[1]);
  assert.deepEqual(controls, ['top-avatar top-avatar-button', 'top-icon']);
  assert.ok(header.includes('<LanguagePicker') && languagePicker.includes('className="top-translate-toggle"'), 'language remains the third and final app-bar control');
  assert.ok(!/<time\b|DateValue|sessionDateLabel|formatTime\(/.test(header), 'app-bar chrome contains no date/time display');
  assert.ok(header.includes('notification-dot'), 'unread notification state is represented by the compact dot');
  assert.ok(app.includes('return <div className="app-shell"'), 'authenticated role routes use the shared shell');
});

test('the profile avatar is the sole drawer entry and the drawer identity is the profile entry', () => {
  assert.ok(app.includes('className="top-avatar top-avatar-button"') && app.includes('aria-controls="academy-drawer"'));
  assert.ok(app.includes("onClick={()=>{setMobile(value=>!value);setNotificationsOpen(false);window.dispatchEvent(new Event('ward-close-language-picker'))}}"));
  assert.ok(app.includes('className="side-user-details drawer-profile-link" to={`${roleHomes[user.role]}?tab=profile`}'));
  assert.ok(!app.includes('className="mobile-toggle"') && !app.includes('className="top-avatar top-avatar-button" to='));
  assert.ok(shellCss.includes('#academy-drawer.sidebar'), 'drawer uses the shared responsive shell styling');
});

test('mobile Bottom Sheets stop above and preserve the persistent bottom navigation', () => {
  assert.ok(sheetCss.includes('inset:0 0 calc(64px + env(safe-area-inset-bottom) + 2px) 0!important'));
  assert.ok(sheetCss.includes('overflow-y:auto') && sheetCss.includes('overscroll-behavior:contain'));
  assert.ok(sheetCss.includes('body:has(details.form-disclosure[open][data-os223-presentation="sheet"]) .mobile-bottom-nav'));
  assert.ok(sheetCss.includes('display:grid!important;transform:none!important;opacity:1!important;pointer-events:auto!important'));
  assert.ok(sheetCss.includes('body:has(details.form-disclosure[open][data-os223-presentation="page"]) .mobile-bottom-nav'));
  assert.ok(!/body:has\(details\.form-disclosure\[open\]\[data-os223-presentation="sheet"\]\) \.mobile-bottom-nav\s*\{[^}]*display:none/.test(sheetCss));
  assert.ok(socialCss.includes('translate3d(0,100%,0)'), 'sheet entrance originates below the viewport');
});

test('student and teacher chat keep one fixed composer above nav while message history scrolls', () => {
  assert.ok(app.includes('className="chat-workspace"') && app.includes('className="chat-compose"'));
  assert.ok(chatCss.includes('.chat-workspace .chat-messages{overflow-y:auto}'));
  assert.ok(chatCss.includes('.chat-workspace .chat-compose{position:fixed'));
  assert.ok(chatCss.includes('bottom:var(--wird-bottom-nav-height,68px)'));
  assert.ok(chatCss.includes('@media(min-width:761px){.chat-workspace .chat-compose{bottom:0}}'));
  assert.ok(sheetCss.includes('body:has(details.form-disclosure[open],.lesson-bottom-sheet[open],.chat-workspace) .route-transition'));
});


test('text-bearing internal heroes do not place the full-bleed academy watermark over live copy', () => {
  assert.ok(themeCss.includes('.app-shell .compact-focus::before,.app-shell .lesson-detail-hero::before{content:none!important}'));
  assert.ok(!themeCss.includes("background:url('/og-image-v2.jpg') center 24%/cover no-repeat;opacity:.18"));
  assert.ok(themeCss.includes('.app-shell .compact-focus :is(h2,b,strong,.plain-link){color:var(--card-text)!important}'));
});

test('bottom navigation gives the active destination restrained motion and respects reduced motion', () => {
  assert.ok(themeCss.includes('transition:color .18s ease,opacity .18s ease'));
  assert.ok(themeCss.includes('transition:color .18s ease,transform .18s cubic-bezier(.2,.8,.2,1)'));
  assert.ok(themeCss.includes('.mobile-bottom-nav a.selected svg{\n transform:translateY(-2px);'));
  assert.ok(themeCss.includes('@media(prefers-reduced-motion:reduce)'));
  assert.ok(themeCss.includes('transition:none!important;\n  transform:none!important;'));
});


test('this UI/UX review branch is registered for PR and post-merge live production QA', () => {
  const branch = 'review/nusuk-official-assets-internal-uiux-2026-12-22';
  const qaJobStart = qaWorkflow.indexOf('live-production-qa:');
  const qaJobEnd = qaWorkflow.indexOf('\n    runs-on:', qaJobStart);
  const qaJobHeader = qaWorkflow.slice(qaJobStart, qaJobEnd);
  assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'") && !qaJobHeader.includes('head.ref =='), 'all main-targeting PRs receive live-production-qa through the generic trigger');
  assert.ok(qaWorkflow.includes('needs: preview-eligibility') && qaWorkflow.includes('if [ "$EVENT_NAME" = "pull_request" ] && [ "$LOCAL_PREVIEW_ALLOWED" = "true" ]; then'), 'all eligible same-repository preview branches are classified read-only by the shared preflight');
  assert.ok(qaWorkflow.includes(`.head.ref == "${branch}"`), 'merged PR is recognized by post-deploy QA');
});


test('authenticated lesson verification opens the read-only Mushaf with a real pointer click', () => {
  assert.ok(liveDemoScript.includes("page.locator('details.live-mushaf-sheet')"));
  assert.ok(liveDemoScript.includes('await mushafSummary.click()'), 'the reader is opened by a real pointer click');
  assert.ok(liveDemoScript.includes('canvas.dataset.wordHitpoints'), 'the rendered Hafs page exposes word geometry');
  assert.ok(liveDemoScript.includes("result.mushafOpen={status:'passed',interaction:'real_pointer_click'"));
  assert.ok(liveDemoScript.includes("writes:'none',wordBroadcasts:'none'"), 'the proof does not mutate or broadcast reading position');
});

 
test('live Mushaf proof runs on lesson details and closes its sheet before later lesson controls', () => {
  const detailNavigation = liveDemoScript.indexOf("const lessonDetailRoute='/'+role.key+'/session/'+encodeURIComponent(lesson.id)");
  const mushafProof = liveDemoScript.indexOf('// Read-only Mushaf open proof:');
  const closeReader = liveDemoScript.indexOf('// Close the reader before subsequent lesson controls; the sheet intentionally intercepts background clicks.');
  const recitationAction = liveDemoScript.indexOf('await errorTrigger.click();');
  assert.ok(detailNavigation >= 0 && detailNavigation < mushafProof, 'all three roles navigate into the selected lesson before looking for the Mushaf');
  assert.ok(closeReader > mushafProof && closeReader < recitationAction, 'the Mushaf Bottom Sheet is closed before testing lesson controls');
  assert.ok(liveDemoScript.includes("await page.waitForFunction(()=>!document.querySelector('details.live-mushaf-sheet')?.open"), 'the test waits until the sheet no longer intercepts pointer events');
});


test('desktop role shell spans the viewport because the profile drawer is an overlay, not a reserved rail', () => {
  const responsiveShellCss = read('../src/styles/01-calendar-and-operations.css');
  const designSystemCss = read('../src/design-system.css');
  const directionCss = read('../src/styles/03-forms-and-language.css');
  assert.ok(responsiveShellCss.includes('.app-main{width:100%;min-width:0;max-width:none;margin-inline:0}'));
  assert.doesNotMatch(responsiveShellCss, /margin-inline-start:(255|225)px/);
  assert.match(designSystemCss, /\.app-shell>\.app-main\s*\{(?=[^}]*width:100%!important)(?=[^}]*margin:0!important)[^}]*\}/s);
  assert.doesNotMatch(designSystemCss, /margin:0 255px 0 0!important|margin-right:225px!important|margin-left:255px/);
  assert.doesNotMatch(directionCss, /:root\[dir="ltr"\]\s*\.app-main\s*\{[^}]*margin-left:255px!important/s);
});


test('light internal surfaces use the neutral Nusuk palette while dark mode remains charcoal', () => {
  assert.ok(themeCss.includes('--wird-page:#fdfdfd'));
  assert.ok(themeCss.includes('--card-bg-raised:#f7f5f0'));
  assert.ok(themeCss.includes('--card-soft:#f7f5f0'));
  assert.ok(themeCss.includes('background:#fdfdfd!important'));
  assert.ok(themeCss.includes('background:#fdfdfd!important;border-top:1px solid #e8e2d8!important'));
  assert.ok(themeCss.includes('--wird-page:#1a1d22'));
  assert.ok(themeCss.includes('--card-bg:#23262b'));
  assert.doesNotMatch(themeCss, /#feedcd|#ffefd1|#eadfcd/);
});


test('Nusuk comparison baseline accepts official store assets only and counts written outputs', () => {
  const capture = read('./capture-nusuk-reference-assets.mjs');
  const comparison = read('./compare-nusuk-official-live-390.mjs');
  assert.match(capture, /Apple App Store/);
  assert.match(capture, /Google Play/);
  assert.doesNotMatch(capture, /Michele Sabty|Jorge Rabasco|michele-|jorge-/i);
  assert.match(comparison, /official_app_store_and_google_play_assets_only/);
  assert.match(comparison, /comparisonCount:verified\.length/);
  assert.match(comparison, /verified\.length!==4/);
  assert.doesNotMatch(comparison, /michele-|jorge-|case-study/i);
  assert.match(comparison, /parityStatus:'not_signed_off'/);
});


test('UI/UX screenshot capture delegates the only four comparisons to official store assets without parity signoff', () => {
  assert.ok(nusukThemeMatrix.includes("process.env.UI_UX_ONLY!=='true'"), 'UI/UX-only capture skips the retired synthetic-reference comparison');
  assert.ok(nusukThemeMatrix.includes("officialComparisonDelegated:process.env.UI_UX_ONLY==='true'"));
  assert.ok(nusukThemeMatrix.includes("parityStatus:process.env.UI_UX_ONLY==='true'?'not_signed_off'"));
  assert.ok(officialNusukComparison.includes("sourcePolicy:'official_app_store_and_google_play_assets_only'"));
  assert.ok(officialNusukComparison.includes('comparisonCount:verified.length'));
  assert.ok(qaWorkflow.includes('UI_UX_ONLY: ${{ steps.batch_mode.outputs.ui_ux_only }}'));
  assert.ok(qaWorkflow.includes("steps.nusuk_theme_matrix.outcome == 'success'"));
});


test('persistent role shell verifies drawer close by button, real scrim pointer, and Escape with exact diagnostics', () => {
  assert.ok(persistentShell.includes("stage = 'close drawer with close button'"));
  assert.ok(persistentShell.includes("stage = 'close drawer with real scrim pointer'"));
  assert.ok(persistentShell.includes("stage = 'close drawer with Escape'"));
  assert.ok(persistentShell.includes('document.elementFromPoint(x, y)'), 'scrim target must be found by browser hit-testing');
  assert.ok(persistentShell.includes('await page.mouse.click(scrimPoint.x, scrimPoint.y)'), 'scrim coverage must use a real pointer click on an exposed scrim pixel');
  assert.ok(persistentShell.includes("drawer?.getAttribute('aria-hidden') === String(!open)"));
  assert.ok(persistentShell.includes("trigger?.getAttribute('aria-expanded') === String(open)"));
  assert.ok(persistentShell.includes("throw new Error(transition + ' did not settle: ' + JSON.stringify(actual)"));
});

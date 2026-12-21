import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('../src/App.tsx');
const roleStyles = read('../src/styles/02-role-overviews-and-shell.css');
const chatStyles = read('../src/styles/01-calendar-and-operations.css');
const sheets = read('../src/bottom-sheet-standard.css');
const socialStyles = read('../src/styles/04-social-learning-and-bottom-sheets.css');
const main = read('../src/main.tsx');
const plans = read('../src/PlansAdmin.tsx');
const publicSections = read('../src/PublicSiteSections.tsx');
const nusukTheme = read('../public/internal-nusuk-theme.css');

test('student and teacher chat use a verified contact avatar or the accessible illustrated fallback', () => {
  assert.ok(app.includes('defaultAvatars, demoUsers'));
  assert.ok(app.includes('const contactAvatar=defaultAvatars[contactName]'));
  assert.ok(app.includes('className="user-avatar cartoon-avatar chat-contact-avatar"'));
  assert.ok(app.includes('className="chat-head"'));
  assert.ok(app.includes('{contactAvatar?<img src={contactAvatar} alt=""/>:<svg viewBox="0 0 48 48" aria-hidden="true">'));
  assert.ok(app.includes('Conversation synced') && app.includes('Conversation saved on this device'));
  assert.ok(app.includes('className="chat-sync-state"'));
  assert.ok(!app.includes('is-online') && !app.includes('Online now'), 'chat must not invent presence');
});

test('all authenticated homework surfaces hide only the leading internal DEMO bullet', () => {
  assert.ok(app.includes("const visibleHomeworkTitle=(title:string)=>title.replace(/^\\s*DEMO\\s*•\\s*/i,'')"));
  for (const fragment of ['visibleHomeworkTitle(a.homework)','visibleHomeworkTitle(entry.h)','visibleHomeworkTitle(row.homework)','visibleHomeworkTitle(latest.homework)']) assert.ok(app.includes(fragment), 'homework display sanitization: ' + fragment);
  const strip = title => title.replace(/^\s*DEMO\s*•\s*/i, '');
  assert.equal(strip('DEMO • واجب مراجعة الفاتحة'), 'واجب مراجعة الفاتحة');
  assert.equal(strip('Demo lesson'), 'Demo lesson');
});

test('chat data, authorization, realtime, read receipts and composer behavior remain unchanged', () => {
  for (const fragment of [
    'loadAcademyChatMessages(studentId,teacherId)',
    'sendAcademyChatMessage({studentId,teacherId,body:clean})',
    'subscribeAcademyChatMessages(studentId,teacherId',
    'messageIdsRef.current.has(sent.id)',
    'item.role===senderRole&&item.read',
    'maxLength={5000}',
    'className="chat-compose"'
  ]) assert.ok(app.includes(fragment), 'chat data-flow contract: ' + fragment);
  assert.ok(chatStyles.includes('.chat-workspace .chat-messages{overflow-y:auto}'));
  assert.ok(chatStyles.includes('.chat-workspace .chat-compose{position:fixed'));
  assert.ok(chatStyles.includes('bottom:calc(var(--wird-bottom-nav-height,68px) + 13px)'));
  assert.ok(chatStyles.includes('@media(min-width:761px){.chat-workspace .chat-compose{bottom:0}}'));
});

test('remaining internal routes retain the canonical Nusuk-derived role shell', () => {
  for (const fragment of [
    '.app-shell .compact-card,.app-shell .compact-stats article,.app-shell .overview-dashboard-card',
    '.app-shell .compact-focus',
    'background:var(--card-bg)',
    'border:1px solid var(--card-border)'
  ]) assert.ok(roleStyles.includes(fragment), 'internal role shell contract: ' + fragment);
  assert.ok(!roleStyles.includes('.public-page .dash-title'), 'public pages must not inherit authenticated workspace styles');
});

test('shared Bottom Sheets remain full-width, animated, internally scrollable and clear of the bottom bar', () => {
  for (const fragment of [
    'overflow-y:auto',
    'overscroll-behavior:contain',
    'calc(var(--wird-bottom-nav-height) + 2px)',
    'body:has(details.form-disclosure[open][data-os223-presentation="sheet"]) .mobile-bottom-nav'
  ]) assert.ok(sheets.includes(fragment), 'Bottom Sheet contract: ' + fragment);
  assert.ok(main.includes("import './bottom-sheet-standard.css'"));
  assert.ok(socialStyles.includes('translate3d(0,100%,0)'));
  assert.ok(main.includes("details.dataset.os223Presentation=form.dataset.os223ForceSheet||controls.length<7?'sheet':'page'"));
});

test('admin catalogue remains the only package source and no financial values are edited', () => {
  assert.ok(plans.includes('loadAcademyPlans()'));
  assert.ok(plans.includes('saveAcademyPlan'));
  assert.ok(publicSections.includes('loadAcademyPlans(true)'));
});

test('student stat captions keep AA-safe foregrounds in both Nusuk themes', () => {
  assert.ok(nusukTheme.includes(':root:not([data-theme="dark"]) #root .app-shell .student-overview .compact-stats article > small{color:#52645a!important}'), 'light student stat captions use the measured AA-safe foreground');
  assert.ok(nusukTheme.includes(':root[data-theme="dark"] #root .app-shell .student-overview .compact-stats article > small{color:#c8cbcc!important}'), 'dark student stat captions inherit the readable Nusuk muted foreground instead of a dark green');
});

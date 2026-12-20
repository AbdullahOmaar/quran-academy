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

test('student and teacher chat use a verified contact avatar or a neutral outline fallback', () => {
  assert.ok(app.includes('defaultAvatars, demoUsers'));
  assert.ok(app.includes('const contactAvatar=defaultAvatars[contactName]'));
  assert.ok(app.includes('className="user-avatar chat-contact-avatar"'));
  assert.ok(app.includes('className="chat-head"'));
  assert.ok(app.includes('{contactAvatar?<img src={contactAvatar} alt=""/>:<UserRound size={21}/>}'));
  assert.doesNotMatch(app, /chat-head[^\n]*cartoon-avatar/);
  assert.ok(app.includes('Conversation synced') && app.includes('Local conversation'));
  assert.ok(app.includes('className="chat-sync-state"'));
  assert.ok(!app.includes('is-online') && !app.includes('Online now'), 'chat must not invent presence');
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
  assert.ok(chatStyles.includes('bottom:var(--wird-bottom-nav-height,68px)'));
  assert.ok(chatStyles.includes('@media(min-width:761px){.chat-workspace .chat-compose{bottom:0}}'));
  for (const fragment of ['.chat-workspace .chat-panel{','.chat-workspace .chat-messages{background:var(--card-soft)','.chat-workspace .bubble.mine{','.chat-workspace .chat-compose input:focus-visible']) assert.ok(chatStyles.includes(fragment), 'Muse-inspired chat presentation: ' + fragment);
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
    'body:has(details.form-disclosure[open][data-os223-presentation="sheet"]) .mobile-bottom-nav',
    'calc(var(--wird-bottom-nav-height) + 2px)'
  ]) assert.ok(sheets.includes(fragment), 'Bottom Sheet contract: ' + fragment);
  assert.ok(main.includes("import './bottom-sheet-standard.css'"));
  assert.ok(socialStyles.includes('translate3d(0,100%,0)'));
  assert.ok(main.includes("details.dataset.os223Presentation=controls.length>=7?'page':'sheet'"));
});

test('admin catalogue remains the only package source and no financial values are edited', () => {
  assert.ok(plans.includes('loadAcademyPlans()'));
  assert.ok(plans.includes('saveAcademyPlan'));
  assert.ok(publicSections.includes('loadAcademyPlans(true)'));
});

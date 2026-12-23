import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const sessionUtils = readFileSync(new URL('../src/lib/session-utils.ts', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles/04-social-learning-and-bottom-sheets.css', import.meta.url), 'utf8');
const script = readFileSync(new URL('./wird-17-teacher-waiting-dark.mjs', import.meta.url), 'utf8');
const workflow = readFileSync(new URL('../../../.github/workflows/typescript-build.yml', import.meta.url), 'utf8');

test('WIRD-17 reuses the real teacher meeting state and never fabricates a join URL', () => {
  assert.match(app, /function MeetingJoinControl\(\{session,role,presentation='inline'\}/);
  assert.match(app, /meetingStateLabel\(session,verification,false\)/);
  assert.match(sessionUtils, /Waiting for the teacher link/);
  assert.match(app, /meeting-state-card/);
  assert.match(script, /meetingUrl:\s*''/);
  assert.match(script, /fixtureId\s*=\s*'wird17-waiting-dark-fixture'/);
  assert.match(script, /localStorage\.setItem\('ward-sessions-v1'/);
  assert.match(script, /data-server-verified/);
  assert.match(script, /joinAnchors\.length/);
  assert.doesNotMatch(script, /verifyAcademySessionMeetingJoin\s*\(/);
});

test('WIRD-17 evidence covers Arabic and English dark state at 390 and 1440 with contrast and shell assertions', () => {
  assert.match(script, /\{ width: 390, height: 844 \}/);
  assert.match(script, /\{ width: 1440, height: 900 \}/);
  assert.match(script, /inspect\(page, viewport\.width, viewport\.height, 'ar'\)/);
  assert.match(script, /inspect\(page, viewport\.width, viewport\.height, 'en'\)/);
  assert.match(script, /ratio < 4\.5/);
  assert.match(script, /bgLum > 0\.15/);
  assert.match(script, /mobile-bottom-nav/);
  assert.match(script, /productionWrites:\s*0/);
  assert.match(script, /productionDeletes:\s*0/);
  assert.match(css, /\.meeting-hidden-state/);
  assert.match(css, /body\[data-theme="dark"\] \.meeting-state-card \.meeting-hidden-state/);
  assert.match(css, /background:var\(--card-bg-raised/);
});

test('WIRD-17 archive runs only on its PR branch and does not loop on evidence commits', () => {
  assert.match(workflow, /permissions:\s+contents:\s+write/);
  assert.match(workflow, /Archive WIRD-17 teacher waiting dark evidence on the same branch/);
  assert.match(workflow, /github\.head_ref == 'evidence\/wird-17-teacher-waiting-dark-2026-12-23'/);
  assert.match(workflow, /if:\s*success\(\)/);
  assert.match(workflow, /git push origin/);
  assert.match(workflow, /docs\/evidence/);
});

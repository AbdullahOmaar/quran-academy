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

test('WIRD-17 is already committed and typescript-build has no repository write or branch-gated archive', () => {
  const buildJob = workflow.split('\n  archive-wird14-evidence:')[0];
  const archiveJob = workflow.split('\n  archive-wird14-evidence:')[1] || '';
  assert.match(buildJob, /build:\n\s+runs-on: ubuntu-24.04/);
  assert.match(buildJob, /build:[\s\S]*?permissions:\n\s+contents:\s+read/);
  assert.doesNotMatch(buildJob, /contents:\s+write/);
  assert.doesNotMatch(buildJob, /github\.head_ref/);
  assert.doesNotMatch(buildJob, /git push origin/);
  assert.match(archiveJob, /github\.head_ref == 'evidence\/wird-14-matrix-and-ci-archive-hardening-2026-12-23'/);
  assert.match(archiveJob, /contents:\s+write/);
  assert.match(archiveJob, /git push origin/);
  assert.doesNotMatch(archiveJob, /wird-17-teacher-waiting-dark/);
  assert.doesNotMatch(workflow, /Archive WIRD-17 teacher waiting dark evidence on the same branch/);
  assert.match(workflow, /Capture WIRD-14 learning loading\/empty\/error matrix at 390px/);
});

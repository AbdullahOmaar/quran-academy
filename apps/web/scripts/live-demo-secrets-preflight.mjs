import fs from 'node:fs';
import path from 'node:path';

const required = [
  'LIVE_DEMO_STUDENT_EMAIL',
  'LIVE_DEMO_STUDENT_PASSWORD',
  'LIVE_DEMO_TEACHER_EMAIL',
  'LIVE_DEMO_TEACHER_PASSWORD',
  'LIVE_DEMO_ADMIN_EMAIL',
  'LIVE_DEMO_ADMIN_PASSWORD'
];
const missing = required.filter(name => !process.env[name]?.trim());
const out = path.resolve('artifacts/live-filled-demo-390');
fs.mkdirSync(out, { recursive: true });

const available = missing.length === 0;
const evidence = {
  status: available ? 'ready' : 'blocked_owner_secrets',
  authenticatedVerification: available ? 'will_run' : 'not_run',
  missingOwnerManagedSecrets: missing
};
fs.writeFileSync(path.join(out, 'preflight.json'), JSON.stringify(evidence, null, 2) + '\n');
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, 'available=' + String(available) + '\n');
}
if (available) {
  console.log('LIVE DEMO PREFLIGHT PASS — all required owner-managed secret names are present.');
} else {
  console.log('LIVE DEMO AUTHENTICATED CHECK BLOCKED — missing owner-managed secret names: ' + missing.join(', '));
}

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, '../../..');
const read = path => readFileSync(join(root, path), 'utf8');
const schema = read('supabase/schema.sql');
const sync = read('apps/web/src/lib/sync.tsx');
const app = read('apps/web/src/App.tsx');
const meetingSql = read('supabase/migrations/20261216001638_session_meeting_join_eligibility.sql');
const meetingTest = read('supabase/tests/os209_meeting_join_eligibility.sql');
const worker = read('supabase/functions/process-offline-operations/index.ts');
const provision = read('supabase/functions/admin-create-member/index.ts');

function filesUnder(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

const browserFiles = [
  ...filesUnder(join(root, 'apps/web/src')),
  ...filesUnder(join(root, 'apps/web/public')),
].filter(path => /\.(?:[cm]?[jt]sx?|css|html|json)$/i.test(path));
const forbiddenBrowserMaterial = [
  /SUPABASE_SERVICE_ROLE_KEY/,
  /SUPABASE_SECRET_KEY/,
  /\bsb_secret_[A-Za-z0-9_-]{12,}/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\bghp_[A-Za-z0-9]{20,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
  /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/,
  /\bsk_live_[A-Za-z0-9]{16,}\b/,
];
for (const path of browserFiles) {
  const source = readFileSync(path, 'utf8');
  for (const pattern of forbiddenBrowserMaterial) {
    assert.doesNotMatch(source, pattern, `Privileged credential material found in browser-delivered file: ${relative(root, path)}`);
  }
}

assert.match(schema, /values \('profile-media', 'profile-media', false, 3145728/);
for (const operation of ['read','insert','update','delete']) {
  const policy = new RegExp(`create policy "profile media ${operation} own folder"[\\s\\S]*?on storage\\.objects[\\s\\S]*?bucket_id='profile-media'[\\s\\S]*?\\(select auth\\.uid\\(\\)\\)::text`, 'i');
  assert.match(schema, policy, `Private Storage ${operation} policy must bind the first object path segment to auth.uid()`);
}
assert.match(sync, /auth\.getUser\(\)/);
assert.match(sync, /\.from\('profile-media'\)/);
assert.match(sync, /\.update\(\{ \[column\]: path, updated_at:/, 'Only the private object path, never a signed URL, is persisted');
assert.equal((sync.match(/createSignedUrl\(path, 60 \* 60\)/g) || []).length, 2, 'upload and every profile load must mint a fresh one-hour signed URL');
assert.match(sync, /const path = `\$\{user\.id\}\/\$\{kind\}\.\$\{extension\}`/);
assert.doesNotMatch(sync, /\.getPublicUrl\(/, 'Private profile media must not use public URLs');

assert.match(meetingSql, /statement_timestamp\(\)/i);
assert.match(meetingSql, /auth\.uid\(\)/);
assert.match(meetingSql, /revoke all on function quran_academy\.academy_session_meeting_join_eligibility\(uuid, uuid\) from public/i);
assert.match(meetingSql, /grant execute on function quran_academy\.academy_session_meeting_join_eligibility\(uuid, uuid\) to authenticated/i);
assert.match(meetingTest, /unassigned teacher must not learn meeting details/);
assert.match(meetingTest, /unrelated student must not learn meeting details/);
assert.match(meetingTest, /admin must not receive student\/teacher meeting details/);
assert.match(sync, /rpc\('academy_session_meeting_join_eligibility'/);
assert.match(app, /href=\{verification\.joinUrl/);
assert.doesNotMatch(app, /href=\{[^}]*session\.meetingUrl/, 'The UI must never expose the raw session URL without server verification');

const workerSecretCheck = worker.indexOf("Deno.env.get('OS207_WORKER_SECRET')");
const workerPrivilegedAccess = worker.indexOf("context.supabaseAdmin.schema('quran_academy')");
assert.ok(worker.indexOf("if (request.method !== 'POST')") < workerSecretCheck, 'Worker rejects non-POST before credentials');
assert.ok(workerSecretCheck >= 0 && worker.indexOf('byteLength < 32', workerSecretCheck) > workerSecretCheck, 'Worker requires a 32-byte minimum secret');
assert.ok(worker.indexOf('matchesWorkerSecret(workerSecret, suppliedSecret)') < workerPrivilegedAccess, 'Worker authenticates its dedicated secret before accessing privileged Supabase context');
assert.ok(worker.includes('withSupabase({ auth: "secret" }'), 'Worker validates the Supabase secret API key through the supported server wrapper');
assert.match(worker, /request\.headers\.get\('x-os207-worker-secret'\)/);
assert.match(worker, /crypto\.subtle\.digest\('SHA-256'/);

assert.match(provision, /Only an active academy owner or admin can invite members/);
assert.ok(provision.includes('Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")'));
assert.ok(provision.indexOf('Only an active academy owner or admin can invite members') < provision.indexOf('createClient(supabaseUrl, secretKey'), 'Provisioning service-role client must be created only after owner/admin authorization');
assert.doesNotMatch(provision, /Access-Control-Allow-Origin['"]\s*:\s*['"]\*['"]/, 'Provisioning CORS must not be wildcarded');
assert.ok(provision.includes('const allowedOrigin = Deno.env.get("APP_ORIGIN") || "https://wirdacademy.pages.dev"'), 'Provisioning defaults to the canonical production origin when APP_ORIGIN is not configured');

console.log(`PASS: WIRD-033..037 security contracts; scanned ${browserFiles.length} browser-delivered source files.`);


const restoreSessionSource = sync.slice(sync.indexOf('export async function restoreAcademySession'));
assert.ok(restoreSessionSource.indexOf('supabase.auth.getSession()') < restoreSessionSource.indexOf('supabase.auth.getUser()'), 'Restore checks persisted session before calling getUser');
assert.ok(restoreSessionSource.includes('if (sessionError || !session?.user) return null'), 'A missing session is a normal logged-out state, not an unhandled auth exception');

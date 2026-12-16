import fs from 'node:fs';
import path from 'node:path';
const pkg=JSON.parse(fs.readFileSync(path.resolve('package.json'),'utf8'));
const sha=process.env.CF_PAGES_COMMIT_SHA||process.env.GITHUB_SHA||process.env.VITE_APP_RELEASE_SHA||'unknown';
const release={version:pkg.version,sha:/^[0-9a-f]{7,40}$/i.test(sha)?sha:'unknown'};
fs.writeFileSync(path.resolve('public/version.json'),JSON.stringify(release,null,2)+'\n');
fs.writeFileSync(path.resolve('public/health.json'),JSON.stringify({app:'ok',supabase:'BLOCKED-OWNER',functions:'BLOCKED-OWNER',sha:release.sha},null,2)+'\n');
console.log('Release metadata:',JSON.stringify(release));

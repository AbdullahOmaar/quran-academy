import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const origin = (process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev').replace(/\/$/, '');
const buildSha = process.env.GITHUB_SHA || 'unknown';
const artifactDir = path.resolve('artifacts/live-bundle-parity');
fs.mkdirSync(artifactDir, { recursive: true });

function bundlesFrom(html) {
  return [...html.matchAll(/<script\b[^>]*\bsrc=(["'])(.*?)\1/gi)]
    .map(match => match[2])
    .filter(src => /\.m?js(?:[?#]|$)/i.test(src))
    .map(src => new URL(src, origin).pathname);
}
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

const distDir = path.resolve('dist');
const localIndexPath = path.join(distDir, 'index.html');
if (!fs.existsSync(localIndexPath)) {
  throw new Error('The exact-commit build is missing dist/index.html.');
}
const expectedBundles = bundlesFrom(fs.readFileSync(localIndexPath, 'utf8'));
if (!expectedBundles.length) throw new Error('The local dist/index.html has no JavaScript entry bundle.');

const liveIndexUrl = new URL('/', origin);
liveIndexUrl.searchParams.set('__wird_bundle_parity', buildSha);
const liveResponse = await fetch(liveIndexUrl, {
  cache: 'no-store',
  headers: { 'cache-control': 'no-cache, no-store, max-age=0', pragma: 'no-cache' }
});
if (!liveResponse.ok) {
  throw new Error('Live production index returned HTTP ' + liveResponse.status);
}
const liveHtml = await liveResponse.text();
const liveBundles = bundlesFrom(liveHtml);
if (!liveBundles.length) throw new Error('The live production index has no JavaScript entry bundle.');

const expected = [...new Set(expectedBundles)].sort();
const observed = [...new Set(liveBundles)].sort();
const pathParity = JSON.stringify(expected) === JSON.stringify(observed);
const assetChecks = [];
for (const assetPath of observed) {
  const localAssetPath = path.resolve(distDir, assetPath.replace(/^\/+/, ''));
  const safeLocalPath = localAssetPath.startsWith(distDir + path.sep);
  const localExists = safeLocalPath && fs.existsSync(localAssetPath);
  const localHash = localExists ? sha256(fs.readFileSync(localAssetPath)) : null;
  const response = await fetch(new URL(assetPath, origin), {
    cache: 'no-store',
    headers: { 'cache-control': 'no-cache, no-store, max-age=0' }
  });
  const liveBytes = response.ok ? Buffer.from(await response.arrayBuffer()) : null;
  const liveHash = liveBytes ? sha256(liveBytes) : null;
  assetChecks.push({
    asset: assetPath,
    status: response.status,
    localExists,
    localSha256: localHash,
    liveSha256: liveHash,
    contentParity: Boolean(localHash && liveHash && localHash === liveHash)
  });
}
const assetsParity = assetChecks.length > 0 && assetChecks.every(asset => asset.contentParity);
const result = {
  status: pathParity && assetsParity ? 'passed' : 'failed',
  origin,
  buildSha,
  checkedAt: new Date().toISOString(),
  liveIndexHttpStatus: liveResponse.status,
  liveIndexHeaders: {
    etag: liveResponse.headers.get('etag'),
    age: liveResponse.headers.get('age'),
    cfCacheStatus: liveResponse.headers.get('cf-cache-status'),
    cfRay: liveResponse.headers.get('cf-ray')
  },
  expectedBundles: expected,
  liveBundles: observed,
  pathParity,
  assetsParity,
  assetChecks
};
fs.writeFileSync(path.join(artifactDir, 'summary.json'), JSON.stringify(result, null, 2) + '\n');
console.log('LIVE BUNDLE PARITY', JSON.stringify(result));
if (!pathParity) {
  throw new Error('The live production bundle path does not match the exact-commit build.');
}
if (!assetsParity) {
  throw new Error('At least one live production JavaScript asset differs from the exact-commit build.');
}

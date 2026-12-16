import fs from 'node:fs';
import path from 'node:path';

const origin = (process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev').replace(/\\/$/, '');
const buildSha = process.env.GITHUB_SHA || 'unknown';
const artifactDir = path.resolve('artifacts/live-bundle-parity');
fs.mkdirSync(artifactDir, { recursive: true });

function bundlesFrom(html) {
  return [...html.matchAll(/<script\\b[^>]*\\bsrc=(["'])(.*?)\\1/gi)]
    .map(match => match[2])
    .filter(src => /\\.m?js(?:[?#]|$)/i.test(src))
    .map(src => new URL(src, origin).pathname);
}

const localIndexPath = path.resolve('dist/index.html');
if (!fs.existsSync(localIndexPath)) {
  throw new Error('The exact-commit build is missing dist/index.html.');
}
const localHtml = fs.readFileSync(localIndexPath, 'utf8');
const expectedBundles = bundlesFrom(localHtml);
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
const parity = JSON.stringify(expected) === JSON.stringify(observed);
const assetChecks = [];
for (const assetPath of observed) {
  const response = await fetch(new URL(assetPath, origin), {
    cache: 'no-store',
    headers: { 'cache-control': 'no-cache, no-store, max-age=0' }
  });
  assetChecks.push({ asset: assetPath, status: response.status, ok: response.ok });
}
const result = {
  status: parity && assetChecks.every(asset => asset.ok) ? 'passed' : 'failed',
  origin,
  buildSha,
  checkedAt: new Date().toISOString(),
  liveIndexHttpStatus: liveResponse.status,
  expectedBundles: expected,
  liveBundles: observed,
  bundleParity: parity,
  assetChecks
};
fs.writeFileSync(path.join(artifactDir, 'summary.json'), JSON.stringify(result, null, 2) + '\\n');
console.log('LIVE BUNDLE PARITY', JSON.stringify(result));
if (!parity) {
  throw new Error('The live production bundle does not match the exact-commit build.');
}
if (assetChecks.some(asset => !asset.ok)) {
  throw new Error('At least one live production JavaScript bundle did not return HTTP 200.');
}

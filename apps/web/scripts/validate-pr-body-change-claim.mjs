import { readFileSync } from 'node:fs';
import { classifyPrBodyChangeClaim } from './pr-body-change-claim.mjs';

function fail(reason) {
  process.stderr.write('PR body change-claim guard: FAIL (' + reason + ')\n');
  process.exitCode = 1;
}

try {
  const body = process.env.PR_BODY;
  const filesPath = process.env.PR_FILES_JSON_PATH;
  if (typeof body !== 'string' || !filesPath) {
    fail('trusted PR body or changed-file response is unavailable');
  } else {
    const pages = JSON.parse(readFileSync(filesPath, 'utf8'));
    if (!Array.isArray(pages)) {
      fail('changed-file response is not a paginated array');
    } else {
      const files = pages.flat(Infinity);
      const result = classifyPrBodyChangeClaim({ body, files });
      process.stdout.write(
        'PR body change-claim guard: ' + (result.ok ? 'PASS' : 'FAIL') +
        ' claim=' + result.claim + ' actual=' + result.actual +
        ' reason=' + result.reason + '\n'
      );
      if (!result.ok) process.exitCode = 1;
    }
  }
} catch {
  fail('could not parse the trusted changed-file response');
}

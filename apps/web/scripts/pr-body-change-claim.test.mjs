import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  classifyPrBodyChangeClaim,
  PR_CHANGE_CLAIM_MARKERS
} from './pr-body-change-claim.mjs';

const workflow = readFileSync(
  new URL('../../../.github/workflows/pr-body-change-claim.yml', import.meta.url),
  'utf8'
);
const commentClaim = PR_CHANGE_CLAIM_MARKERS.commentsDocsOnly;
const executableClaim = PR_CHANGE_CLAIM_MARKERS.executable;
const commentWorkflow = {
  filename: '.github/workflows/ci.yml',
  patch: '@@ -1 +1 @@\n-# old explanation\n+# clarified explanation\n'
};
const executableWorkflow = {
  filename: '.github/workflows/ci.yml',
  patch: '@@ -1 +1 @@\n-      - run: old-command\n+      - run: new-command\n'
};
const executableScript = {
  filename: 'apps/web/scripts/guard.mjs',
  patch: '@@ -1 +1 @@\n-export const enabled = false\n+export const enabled = true\n'
};
const docsFile = {
  filename: 'docs/evidence/guard.md',
  patch: '@@ -1 +1 @@\n-old note\n+new note\n'
};

test('accurate comments/docs-only claims pass for docs and comment-only workflow edits', () => {
  const result = classifyPrBodyChangeClaim({
    body: 'Scope\n' + commentClaim,
    files: [docsFile, commentWorkflow]
  });
  assert.deepEqual(result, {
    ok: true,
    claim: 'comments-docs-only',
    actual: 'comments-docs-only',
    reason: 'claim_matches_diff'
  });
});

test('accurate executable claims pass for workflow and script implementation changes', () => {
  const result = classifyPrBodyChangeClaim({
    body: 'Scope\n' + executableClaim,
    files: [executableWorkflow, executableScript]
  });
  assert.equal(result.ok, true);
  assert.equal(result.claim, 'executable');
  assert.equal(result.actual, 'executable');
});

test('comments/docs-only claim fails when a workflow contains executable changes', () => {
  const result = classifyPrBodyChangeClaim({
    body: 'Explanatory comments only\n' + commentClaim,
    files: [executableWorkflow]
  });
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'claim_diff_mismatch');
});

test('comments/docs-only claim fails when a script contains executable changes', () => {
  const result = classifyPrBodyChangeClaim({
    body: commentClaim,
    files: [executableScript]
  });
  assert.equal(result.ok, false);
  assert.equal(result.actual, 'executable');
});

test('executable claim fails when the diff contains only comments and documentation', () => {
  const result = classifyPrBodyChangeClaim({
    body: executableClaim,
    files: [docsFile, commentWorkflow]
  });
  assert.equal(result.ok, false);
  assert.equal(result.actual, 'comments-docs-only');
  assert.equal(result.reason, 'claim_diff_mismatch');
});

test('missing, duplicate, malformed, and unsafe change evidence fails closed', () => {
  assert.equal(classifyPrBodyChangeClaim({ body: 'no declaration', files: [docsFile] }).ok, false);
  assert.equal(classifyPrBodyChangeClaim({
    body: commentClaim + '\n' + executableClaim,
    files: [docsFile]
  }).reason, 'change_claim_marker_ambiguous');
  assert.equal(classifyPrBodyChangeClaim({ body: commentClaim, files: [] }).reason, 'changed_files_missing');
  assert.equal(classifyPrBodyChangeClaim({
    body: commentClaim,
    files: [{ filename: '../.github/workflows/ci.yml', patch: commentWorkflow.patch }]
  }).reason, 'changed_path_invalid');
  assert.equal(classifyPrBodyChangeClaim({
    body: commentClaim,
    files: [{ filename: '.github/workflows/ci.yml' }]
  }).actual, 'executable');
});

test('the live CI guard reads only the base commit and has read-only GitHub permissions', () => {
  assert.match(workflow, /pull_request_target:/);
  assert.match(workflow, /branches:\s*\[main\]/);
  assert.match(workflow, /contents:\s*read/);
  assert.match(workflow, /pull-requests:\s*read/);
  assert.doesNotMatch(workflow, /contents:\s*write|pull-requests:\s*write|secrets:\s*write/);
  assert.match(workflow, /github\.event\.pull_request\.number != 200/);
  assert.match(workflow, /ref: \$\{\{ github\.event\.pull_request\.base\.sha \}\}/);
  assert.match(workflow, /persist-credentials: false/);
  assert.match(workflow, /gh api --paginate --slurp/);
  assert.match(workflow, /node apps\/web\/scripts\/validate-pr-body-change-claim\.mjs/);
  assert.doesNotMatch(workflow, /LIVE_DEMO_|SUPABASE_|wrangler deploy|CLOUDFLARE_API_TOKEN/);
});

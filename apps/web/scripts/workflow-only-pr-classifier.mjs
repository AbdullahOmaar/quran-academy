import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const WORKFLOW_ONLY_MARKER = '<!-- WIRD-WORKFLOW-ONLY: v1 -->';

const ALLOWED_PREFIXES = [
  '.github/workflows/',
  'apps/web/scripts/',
  'docs/'
];

// One exact support-module exception: this pure classifier is consumed by the
// read-only natural-state audit. Never widen this to the apps/web/src/lib/ tree.
const ALLOWED_EXACT_FILES = new Set([
  'apps/web/src/lib/natural-live-error-evidence.mjs'
]);

export function classifyWorkflowOnlyPr(context) {
  if (!context || typeof context !== 'object' || Array.isArray(context)) {
    return { eligible: false, reason: 'invalid_context' };
  }
  if (context.eventName !== 'pull_request') {
    return { eligible: false, reason: 'not_pull_request' };
  }
  if (typeof context.authorLogin !== 'string' || !context.authorLogin ||
      typeof context.repositoryOwner !== 'string' || !context.repositoryOwner) {
    return { eligible: false, reason: 'missing_owner_identity' };
  }
  if (context.authorLogin !== context.repositoryOwner) {
    return { eligible: false, reason: 'author_not_repository_owner' };
  }
  if (context.authorAssociation !== 'OWNER') {
    return { eligible: false, reason: 'author_association_not_owner' };
  }
  if (typeof context.body !== 'string' ||
      !context.body.split(/\r?\n/).some(line => line === WORKFLOW_ONLY_MARKER)) {
    return { eligible: false, reason: 'missing_exact_marker' };
  }
  if (!Array.isArray(context.changedFiles) || context.changedFiles.length === 0 ||
      !context.changedFiles.every(file => typeof file === 'string' && file.length > 0)) {
    return { eligible: false, reason: 'changed_files_missing' };
  }

  const safePaths = context.changedFiles.every(file => {
    if (file.startsWith('/') || file.includes('\\') || file.split('/').includes('..')) return false;
    return ALLOWED_PREFIXES.some(prefix => file.startsWith(prefix)) || ALLOWED_EXACT_FILES.has(file);
  });
  if (!safePaths) return { eligible: false, reason: 'non_workflow_or_evidence_path' };
  if (!context.changedFiles.some(file => file.startsWith('.github/workflows/'))) {
    return { eligible: false, reason: 'workflow_file_required' };
  }

  return { eligible: true, reason: 'owner_marked_workflow_only' };
}

export function isWorkflowOnlyPr(context) {
  return classifyWorkflowOnlyPr(context).eligible;
}

const isDirectExecution = process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  let result = { eligible: false, reason: 'missing_or_invalid_encoded_context' };
  try {
    const encoded = process.env.WIRD_WORKFLOW_ONLY_CONTEXT_B64 || '';
    const context = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
    result = classifyWorkflowOnlyPr(context);
  } catch {
    // Malformed context is a deny, never a workflow-only classification.
  }
  process.stdout.write(JSON.stringify(result));
}

export const PR_CHANGE_CLAIM_MARKERS = Object.freeze({
  commentsDocsOnly: '<!-- WIRD-PR-CHANGE-CLAIM: comments-docs-only -->',
  executable: '<!-- WIRD-PR-CHANGE-CLAIM: executable -->'
});

const commentExtensions = new Map([
  ['.yml', 'hash'], ['.yaml', 'hash'], ['.sh', 'hash'], ['.bash', 'hash'], ['.py', 'hash'],
  ['.mjs', 'js'], ['.js', 'js'], ['.cjs', 'js'], ['.ts', 'js'], ['.tsx', 'js'], ['.jsx', 'js']
]);

function validRepositoryPath(value) {
  return typeof value === 'string' && value.length > 0 &&
    !value.startsWith('/') && !value.includes('\\') &&
    !value.split('/').includes('..');
}

function isDocumentationPath(value) {
  return value.startsWith('docs/');
}

function isCommentLine(path, value) {
  const extension = path.slice(path.lastIndexOf('.'));
  const syntax = commentExtensions.get(extension);
  const line = value.trim();
  if (!line) return true;
  if (syntax === 'hash') return line.startsWith('#');
  if (syntax === 'js') {
    return line.startsWith('//') || line.startsWith('/*') ||
      line === '*/' || line.startsWith('* ');
  }
  return false;
}

function isCommentOnlyPatch(file) {
  if (typeof file.patch !== 'string' || !file.patch.includes('@@')) return false;
  const changedLines = file.patch.split(/\r?\n/).filter(line => {
    if (line.startsWith('+++') || line.startsWith('---')) return false;
    return line.startsWith('+') || line.startsWith('-');
  });
  if (changedLines.length === 0) return false;
  return changedLines.every(line => isCommentLine(file.filename, line.slice(1)));
}

function actualChangeClass(files) {
  if (!Array.isArray(files) || files.length === 0) {
    return { actual: 'unknown', reason: 'changed_files_missing' };
  }

  for (const file of files) {
    if (!file || typeof file !== 'object' || !validRepositoryPath(file.filename)) {
      return { actual: 'unknown', reason: 'changed_path_invalid' };
    }
    if (file.previous_filename !== undefined &&
        !validRepositoryPath(file.previous_filename)) {
      return { actual: 'unknown', reason: 'previous_changed_path_invalid' };
    }

    const oldPath = file.previous_filename;
    if (isDocumentationPath(file.filename) &&
        (oldPath === undefined || isDocumentationPath(oldPath))) {
      continue;
    }

    const inspectablePath = file.filename.startsWith('.github/workflows/') ||
      file.filename.startsWith('apps/web/scripts/');
    if (!inspectablePath || (oldPath !== undefined && !isDocumentationPath(oldPath) &&
        !(oldPath.startsWith('.github/workflows/') || oldPath.startsWith('apps/web/scripts/')))) {
      return { actual: 'executable', reason: 'non_documentation_path_changed' };
    }

    if (!isCommentOnlyPatch(file)) {
      return { actual: 'executable', reason: 'workflow_or_script_has_executable_diff' };
    }
  }

  return { actual: 'comments-docs-only', reason: 'only_documentation_or_comment_lines_changed' };
}

export function classifyPrBodyChangeClaim({ body, files } = {}) {
  if (typeof body !== 'string') {
    return { ok: false, claim: 'unknown', actual: 'unknown', reason: 'pr_body_missing' };
  }

  const markerLines = body.split(/\r?\n/).filter(line =>
    line === PR_CHANGE_CLAIM_MARKERS.commentsDocsOnly ||
    line === PR_CHANGE_CLAIM_MARKERS.executable
  );
  if (markerLines.length !== 1) {
    return {
      ok: false,
      claim: 'unknown',
      actual: 'unknown',
      reason: markerLines.length === 0 ? 'change_claim_marker_missing' : 'change_claim_marker_ambiguous'
    };
  }

  const claim = markerLines[0] === PR_CHANGE_CLAIM_MARKERS.commentsDocsOnly
    ? 'comments-docs-only'
    : 'executable';
  const actualResult = actualChangeClass(files);
  if (actualResult.actual === 'unknown') {
    return { ok: false, claim, actual: 'unknown', reason: actualResult.reason };
  }

  const ok = claim === actualResult.actual;
  return {
    ok,
    claim,
    actual: actualResult.actual,
    reason: ok ? 'claim_matches_diff' : 'claim_diff_mismatch'
  };
}

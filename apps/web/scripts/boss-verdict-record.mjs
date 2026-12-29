const MARKER_PREFIX = "<!-- WIRD-BOSS-VERDICT:";
const MARKER_RE = /^<!-- WIRD-BOSS-VERDICT: v1 pr=(\d+) sha=([0-9a-f]{40}) decision=(PASS|CHANGES_REQUESTED) -->$/;

function timestamp(comment) {
  const value = comment?.updated_at || comment?.created_at || "";
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function evaluateBossVerdict({ comments, owner, prNumber, headSha }) {
  if (!Array.isArray(comments)) throw new TypeError("comments must be an array");
  if (!owner || typeof owner !== "string") throw new TypeError("owner is required");
  if (!Number.isInteger(Number(prNumber)) || Number(prNumber) <= 0) throw new TypeError("prNumber must be positive");
  if (typeof headSha !== "string" || !/^[0-9a-f]{40}$/.test(headSha)) {
    throw new TypeError("headSha must be the full lowercase 40-character commit SHA");
  }

  // The latest owner-authored top-level comment is authoritative, even if it
  // no longer contains a marker. Editing/removing a verdict cannot revive an
  // older PASS silently; the owner must post a fresh explicit record.
  const ownerComments = comments
    .filter((comment) =>
      comment?.user?.login === owner &&
      comment?.author_association === "OWNER" &&
      typeof comment?.body === "string"
    )
    .sort((a, b) => timestamp(a) - timestamp(b) || Number(a.id || 0) - Number(b.id || 0));

  if (ownerComments.length === 0) {
    return { passed: false, reason: "missing_owner_verdict", summary: "No owner-authored PR comment was found." };
  }

  const latest = ownerComments[ownerComments.length - 1];
  const markerLines = latest.body.split(/\r?\n/).filter((line) => line.includes(MARKER_PREFIX));
  if (markerLines.length !== 1) {
    return { passed: false, reason: "missing_or_malformed_marker", summary: "The latest owner-authored PR comment must contain exactly one standalone v1 verdict marker." };
  }

  const match = markerLines[0].match(MARKER_RE);
  if (!match) {
    return { passed: false, reason: "malformed_verdict", summary: "The latest owner verdict marker is malformed." };
  }

  const [, markerPr, markerSha, decision] = match;
  if (Number(markerPr) !== Number(prNumber)) {
    return { passed: false, reason: "wrong_pr", summary: "The latest owner verdict names a different PR." };
  }
  if (decision !== "PASS") {
    return { passed: false, reason: "not_pass", summary: "The latest owner verdict is not PASS." };
  }
  if (markerSha !== headSha) {
    return { passed: false, reason: "stale_head", summary: "The latest owner PASS names a different PR head SHA." };
  }

  return {
    passed: true,
    reason: "exact_head_pass",
    summary: "The latest owner-authored PASS record matches this PR and its full current head SHA.",
    verdict: { prNumber: Number(markerPr), headSha: markerSha, decision },
    commentUrl: latest.html_url || null,
  };
}

import test from "node:test";
import assert from "node:assert/strict";
import { evaluateBossVerdict } from "./boss-verdict-record.mjs";

const OWNER = "AbdullahOmaar";
const HEAD = "a".repeat(40);
const OLD_HEAD = "b".repeat(40);
const marker = (sha = HEAD, decision = "PASS", pr = 481) =>
  `<!-- WIRD-BOSS-VERDICT: v1 pr=${pr} sha=${sha} decision=${decision} -->`;
const ownerComment = (body, created_at = "2026-12-29T10:00:00Z", updated_at = created_at, id = 1) => ({
  id,
  user: { login: OWNER },
  author_association: "OWNER",
  body,
  created_at,
  updated_at,
  html_url: "https://github.com/AbdullahOmaar/quran-academy/pull/481#issuecomment-1",
});
const evaluate = (comments) => evaluateBossVerdict({ comments, owner: OWNER, prNumber: 481, headSha: HEAD });

test("negative: no verdict record fails closed", () => {
  const result = evaluate([]);
  assert.equal(result.passed, false);
  assert.equal(result.reason, "missing_owner_verdict");
});

test("negative: PASS for an old/different head fails", () => {
  const result = evaluate([ownerComment(marker(OLD_HEAD))]);
  assert.equal(result.passed, false);
  assert.equal(result.reason, "stale_head");
});

test("positive: owner PASS for exact PR and full current SHA passes", () => {
  const result = evaluate([ownerComment("Boss review complete.\n" + marker())]);
  assert.equal(result.passed, true);
  assert.equal(result.reason, "exact_head_pass");
  assert.equal(result.verdict.headSha, HEAD);
});

test("negative: a later stale verdict supersedes an older exact-head PASS", () => {
  const result = evaluate([
    ownerComment(marker(HEAD), "2026-12-29T10:00:00Z", undefined, 1),
    ownerComment(marker(OLD_HEAD), "2026-12-29T10:01:00Z", undefined, 2),
  ]);
  assert.equal(result.passed, false);
  assert.equal(result.reason, "stale_head");
});

test("negative: non-owner cannot author a qualifying verdict", () => {
  const result = evaluateBossVerdict({
    comments: [{
      user: { login: "someone-else" },
      author_association: "CONTRIBUTOR",
      body: marker(),
      created_at: "2026-12-29T10:00:00Z",
    }],
    owner: OWNER,
    prNumber: 481,
    headSha: HEAD,
  });
  assert.equal(result.passed, false);
  assert.equal(result.reason, "missing_owner_verdict");
});

test("negative: wrong PR and non-PASS decision are rejected", () => {
  assert.equal(evaluate([ownerComment(marker(HEAD, "PASS", 482))]).reason, "wrong_pr");
  assert.equal(evaluate([ownerComment(marker(HEAD, "CHANGES_REQUESTED"))]).reason, "not_pass");
});

test("negative: a later ordinary owner comment invalidates an earlier PASS", () => {
  const result = evaluate([
    ownerComment(marker(HEAD), "2026-12-29T10:00:00Z", undefined, 1),
    ownerComment("Follow-up without a verdict marker.", "2026-12-29T10:01:00Z", undefined, 2),
  ]);
  assert.equal(result.passed, false);
  assert.equal(result.reason, "missing_or_malformed_marker");
});

test("negative: edited latest owner record is ordered by updated_at", () => {
  const older = ownerComment(marker(HEAD), "2026-12-29T10:00:00Z", undefined, 1);
  const edited = ownerComment(marker(OLD_HEAD), "2026-12-29T09:00:00Z", "2026-12-29T10:02:00Z", 2);
  assert.equal(evaluate([edited, older]).reason, "stale_head");
});

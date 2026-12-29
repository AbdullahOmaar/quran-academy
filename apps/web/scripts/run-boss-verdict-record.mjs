import { evaluateBossVerdict } from "./boss-verdict-record.mjs";

const token = process.env.GITHUB_TOKEN;
const repository = process.env.GITHUB_REPOSITORY;
const prNumber = Number(process.env.PR_NUMBER);
const apiBase = "https://api.github.com";
const checkName = "Boss verdict record";
const mode = process.env.MODE || "evaluate";
if (!["evaluate", "gate"].includes(mode)) throw new Error(`Unsupported MODE: ${mode}`);

if (!token || !repository || !Number.isInteger(prNumber) || prNumber <= 0) {
  throw new Error("GITHUB_TOKEN, GITHUB_REPOSITORY and a valid PR_NUMBER are required.");
}

const headers = {
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "Content-Type": "application/json",
};

async function api(path, options = {}) {
  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers: { ...headers, ...(options.headers || {}) },
  });
  const body = await response.text();
  let parsed;
  try { parsed = body ? JSON.parse(body) : {}; } catch { parsed = { raw: body }; }
  if (!response.ok) {
    throw new Error(`GitHub API ${response.status} for ${path}: ${JSON.stringify(parsed).slice(0, 1200)}`);
  }
  return parsed;
}

const pr = await api(`/repos/${repository}/pulls/${prNumber}`);
if (pr.number === 200 || pr.state !== "open" || pr.base?.ref !== "main") {
  console.log(`Skipping out-of-scope PR #${prNumber} (state=${pr.state}, base=${pr.base?.ref}).`);
  process.exit(0);
}
const headSha = pr.head?.sha;
if (!/^[0-9a-f]{40}$/.test(headSha || "")) throw new Error("GitHub did not return a full current PR head SHA.");

const comments = [];
for (let page = 1; page <= 100; page += 1) {
  const pageComments = await api(`/repos/${repository}/issues/${prNumber}/comments?per_page=100&page=${page}`);
  if (!Array.isArray(pageComments)) throw new Error("GitHub comments response was not an array.");
  comments.push(...pageComments);
  if (pageComments.length < 100) break;
  if (page === 100) throw new Error("PR has more than 10,000 comments; refusing incomplete verdict evaluation.");
}

const owner = repository.split("/")[0];
const verdict = evaluateBossVerdict({ comments, owner, prNumber, headSha });
if (mode === "gate") {
  const externalId = `wird-boss-verdict:pr:${prNumber}:sha:${headSha}`;
  const conclusion = verdict.passed ? "success" : "failure";
  const summary = [
    verdict.summary,
    "",
    `PR: #${prNumber}`,
    `Current head: ${headSha}`,
    `Eligible author: ${owner} with author_association=OWNER`,
    verdict.commentUrl ? `Verdict comment: ${verdict.commentUrl}` : "Verdict comment: none",
    "",
    "This check binds a written owner verdict to the current head. It does not establish reviewer independence.",
  ].join("\\n");
  const output = {
    title: verdict.passed ? "Exact-head Boss PASS recorded" : `Boss PASS required (${verdict.reason})`,
    summary,
  };
  const checkList = await api(`/repos/${repository}/commits/${headSha}/check-runs?check_name=${encodeURIComponent(checkName)}&per_page=100`);
  const existing = (checkList.check_runs || []).find((run) => run.external_id === externalId);
  if (existing) {
    await api(`/repos/${repository}/check-runs/${existing.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        name: checkName,
        status: "completed",
        conclusion,
        completed_at: new Date().toISOString(),
        details_url: pr.html_url,
        output,
      }),
    });
    console.log(`Updated check run ${existing.id} for ${headSha}: ${conclusion}`);
  } else {
    const created = await api(`/repos/${repository}/check-runs`, {
      method: "POST",
      body: JSON.stringify({
        name: checkName,
        head_sha: headSha,
        external_id: externalId,
        status: "completed",
        conclusion,
        completed_at: new Date().toISOString(),
        details_url: pr.html_url,
        output,
      }),
    });
    console.log(`Created check run ${created.id} for ${headSha}: ${conclusion}`);
  }

  if (!verdict.passed && pr.draft === false) {
    const mutation = `mutation($pullRequestId: ID!) {
      convertPullRequestToDraft(input: {pullRequestId: $pullRequestId}) {
        pullRequest { isDraft }
      }
    }`;
    await api("/graphql", {
      method: "POST",
      body: JSON.stringify({ query: mutation, variables: { pullRequestId: pr.node_id } }),
    });
    console.log(`PR #${prNumber} returned to Draft because no exact-head PASS exists.`);
  }
} else {
  console.log("Read-only bootstrap mode: no check-run or PR-state mutation attempted.");
}
console.log(JSON.stringify({ prNumber, headSha, passed: verdict.passed, reason: verdict.reason, checkName }));
if (!verdict.passed) process.exitCode = 1;

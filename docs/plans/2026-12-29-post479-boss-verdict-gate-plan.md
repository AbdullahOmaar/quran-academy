# Plan — post-#479 production verification and exact-head Boss verdict gate

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `16056a63b7a6c368b5403cc9807e56cb8136d1e7`
Branch: `feat/boss-verdict-record-gate-2026-12-29`
Scope: one PR containing read-only post-#479 release evidence and a CI verdict-record gate. No application/UI/pricing/landing changes.

## Preflight and production baseline (before implementation)

- PR #479 was reported PASS by Boss on exact head `9f53fdbc`, squash-merged at 09:17:32 EET as `16056a63b7a6c368b5403cc9807e56cb8136d1e7`; its branch was deleted.
- Direct GitHub read confirms `main` points to `16056a63b7a6c368b5403cc9807e56cb8136d1e7`.
- Only open PR observed is deferred #200. It is excluded and must remain untouched.
- Deploy run [52471491487](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52471491487) completed SUCCESS on the exact main SHA.
- Post-deploy public read-only run [52471522546](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52471522546) completed SUCCESS on the exact main SHA; job `live-filled-demo` completed all steps.
- Its exact-release log reports `version.json` version `2.0.0`, expected/deployed SHA both `16056a63b7a6c368b5403cc9807e56cb8136d1e7`, and deployed bundle `/assets/index-D--jf9YD.js` HTTP 200 with byte-for-byte local/live bundle parity.
- Home and `/login` were captured at 390px and 1440px. Root language/direction were Arabic/RTL; viewport/document/body widths matched; no raw backend error was observed. The approved hero remained `رحلتك مع القرآن تبدأ بوِرد`.
- Active admin-managed plans were read as 8 sessions / 40 USD, 12 / 55 USD, 16 / 70 USD at both widths. No plan/price was changed.
- Three quick-access role buttons were visible at both widths but were not activated. Authentication was none; production writes/deletes/mutations were zero. The only POST requests were read-only `public_academy_plans` RPC reads.
- The readiness log reported empty console/runtime error arrays but `strictConsoleErrors=false`; do not describe this as a strict-console pass. A separate price-freshness fixture intentionally blocks simulated RPC calls and records browser `net::ERR_FAILED`; it is not a production mutation.
- Artifact: [live-public-readiness-390-1440](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52471522546/artifacts/18124595626).

## Goal

1. Record the post-#479 release proof, its exact SHA and explicit limitations.
2. Add a fail-closed verdict-record check: a PR is eligible only when the latest owner-authored top-level comment is an explicit PASS naming that PR number and the complete current 40-character head SHA.
3. Ensure a later push makes the old record fail automatically because evaluation always reads the PR's current head.
4. Re-evaluate automatically when the PR opens/reopens/synchronizes and when a PR comment is created/edited; provide manual workflow-dispatch retry for transient failures.
5. Keep the PR Draft when no matching PASS exists. A valid PASS never auto-marks the PR Ready.

## Verdict record contract

A Boss decision is a top-level PR conversation comment containing this exact standalone marker line:

```text
<!-- WIRD-BOSS-VERDICT: v1 pr=PR_NUMBER sha=FULL_40_CHAR_HEAD_SHA decision=PASS -->
```

- Only a comment whose GitHub login is `AbdullahOmaar` and `author_association=OWNER` is eligible.
- The latest owner-authored top-level PR comment (ordered by `updated_at`, then `created_at` and comment ID) is authoritative and must contain exactly one standalone marker. A later ordinary owner comment, malformed marker, wrong-PR record, non-PASS, or stale SHA fails closed; an older PASS cannot silently revive if the latest comment is edited.
- The evaluator compares the full SHA byte-for-byte with the current PR head fetched from GitHub at runtime. It never trusts a SHA supplied by the event payload or PR body.
- The marker proves that a written decision is bound to a particular PR head. Since the current reviewer identity is the same `AbdullahOmaar` repository-owner account, the gate does **not** prove independent judgment. A dedicated QA account remains an owner decision, not something this PR invents or provisions.

## Planned files

1. This plan — first commit on the branch, before implementation.
2. `docs/evidence/post-479-live-and-boss-verdict-gate-2026-12-29.md` — exact production evidence, artifact/run links, verdict semantics, limits, tests and final disposition.
3. `.github/workflows/boss-verdict-record.yml` — PR/comment/manual triggers, trusted-base checkout, least permissions, serialized per-PR evaluation and check-run publishing.
4. `apps/web/scripts/boss-verdict-record.mjs` — pure fail-closed verdict evaluator.
5. `apps/web/scripts/boss-verdict-record.test.mjs` — required negative/no-record, negative/stale-or-wrong-head and positive/exact-head tests plus edge cases.
6. `apps/web/scripts/run-boss-verdict-record.mjs` — fetch current PR/comments, create/update the stable check run, and keep unapproved ready PRs Draft.

No application, UI, pricing, landing-page, Supabase, migration, schema, RLS, deployment-secret, or production-data files are in scope.

## CI behavior and retry / no-deadlock design

- `pull_request` events run a read-only bootstrap evaluator from the PR head. Once this workflow is on the default branch, `pull_request_target` events run the trusted-base evaluator and publish the authoritative check. `issue_comment` created/edited and manual dispatch re-evaluate from trusted main.
- Every evaluator fetches current PR metadata and paginates current issue comments. The trusted workflow creates/updates the check run on the current full head SHA using a stable per-PR external ID; old check runs remain attached to old SHAs and cannot satisfy the new head. The PR-local bootstrap job has read-only permissions and does not create or mutate checks.
- The issue-comment event is the automatic wake-up after Boss posts or edits the verdict marker once the workflow is on the default branch. For this first PR, manually re-run the failed read-only bootstrap job after the verdict comment; it fetches the latest owner comments/current head and exits successfully only on an exact PASS. A synchronize event independently re-evaluates after every new push; a prior PASS SHA is stale against the new current head. Because GitHub only runs `issue_comment` workflows from the default branch, this first PR has a bootstrap limitation: after its verdict is posted, manually use **Re-run jobs** on its failed read-only bootstrap workflow. After this workflow merges, comment-triggered refresh is automatic for subsequent PRs.
- `workflow_dispatch` with a PR number is the manual recovery path if GitHub Actions has a transient failure. Re-running the failed workflow run is also safe because evaluation is idempotent and updates the same check run for that PR/SHA.
- Invalid/missing verdicts produce a failing `Boss verdict record` check. If the PR is Ready, the workflow converts it back to Draft. A valid verdict only makes the check green; it never marks the PR Ready.
- The privileged `pull_request_target` and `issue_comment` jobs check out trusted `main` only and do not execute PR-controlled scripts. The PR-local bootstrap job executes PR code only with read-only token permissions. No secrets are added to source; the ephemeral GitHub token is scoped per job.

## Validation and acceptance

- Run the pure evaluator's Node test suite and record each required case.
- Validate workflow YAML and Node syntax; inspect the diff to prove only the six planned docs/workflow/script files changed and no app/UI/pricing/landing files were touched.
- On the PR, require all applicable existing checks plus the new `Boss verdict record` check to complete SUCCESS on the same full head SHA. SKIPPED is never PASS.
- Keep the PR Draft. Publish one exact-head evidence package only after every check is terminal on that exact SHA; reread PR, comment and checks; stop for Boss judgment. No assistant PASS, Ready, self-merge or mixed-head evidence.
- Preflight metadata showed `main` marked protected but `required_status_checks.enforcement_level=off` and empty contexts/checks; the detailed branch-protection endpoint returned 403 to the connected integration. This workflow adds a failing check and fail-closed Draft conversion, but enabling it as a required branch-protection context remains an owner/GitHub-settings action and is not claimed as completed.

## Fixed boundaries

- WIRD-14 and WIRD-17 remain PARTIAL; evidence map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- Nusuk remains `not_signed_off`.
- #200, #06, #07, #11, #438 and #439 are out of scope and untouched.
- Zero production writes/deletes/mutations. No landing-page change.

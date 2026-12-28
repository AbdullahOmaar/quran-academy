# Live QA classifier audit after #455 — 2026-12-28

## Baseline and live verification

- Audited source baseline: `a5509f95f713169ca57c6e38c303e03ffc7a3c0d` (merge commit for PR #455).
- Cloudflare Pages deploy run: [52325071209](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52325071209), deployment job SUCCESS.
- Exact live public read-only run: [52325113211](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52325113211), job SUCCESS, checked out the exact full SHA above.
- Live bundle: `/assets/index-D2gXwDyC.js`, HTTP 200; built/live SHA-256 matched and asset parity passed.
- `version.json`: expected and observed SHA both equal `a5509f95f713169ca57c6e38c303e03ffc7a3c0d`.
- Home and Login were captured at 390px and 1440px. Home showed the approved Arabic hero and three published packages: 8 sessions / 40 USD, 12 / 55 USD, 16 / 70 USD.
- Public Home mascot count was zero at both widths; `rawBackendError=false` on Home and Login at both widths; runtime errors were empty.
- Authentication was `none`; production writes and deletes were both zero; Supabase mutations were empty. Public plan reads were read-only RPC calls.
- Evidence artifact: [live-public-readiness-390-1440](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52325113211/artifacts/18063055781); additional captures: [live-home-390](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52325113211/artifacts/18060779006), [live-home-desktop-english](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52325113211/artifacts/18063045813), [live-bundle-parity](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52325113211/artifacts/18061857607).

The live runner reported the heading text node as `رحلتك مع القرآنتبدأ بوِرد` because the authored line break is normalized in the extracted text. The browser capture preserves the intended visual line break: «رحلتك مع القرآن تبدأ بوِرد».

## Classification decision

| Selector / list | Classification | Decision and reason |
|---|---|---|
| `workflow_only_batch` | Operational batch classification | Already generalized by #455 into the shared positive, fail-closed `workflow-only-pr-classifier.mjs`. It requires a pull-request event, exact owner login and `OWNER` association, the exact `<!-- WIRD-WORKFLOW-ONLY: v1 -->` marker, a non-empty changed-file list limited to `.github/workflows/`, `apps/web/scripts/`, and `docs/`, and at least one workflow file. Missing marker, non-owner, non-OWNER association, app/UI source, public assets, migrations, traversal/absolute/backslash paths, docs-only, and non-PR events deny. |
| `ui_ux_only` PR branch selector | Safety mode / production-write safety boundary | Keep exact. This mode suppresses live class/session writes and owner-controlled financial edits. Its explicit PR list is also a protective override when the independent production-write opt-in is enabled. It covers legitimate application/UI changes, which the workflow-only path classifier intentionally rejects. Reusing the workflow-only marker here would either omit valid UI batches or broaden a different safety decision. |
| `ui_ux_only` post-deploy merged-PR resolver | Safety mode / production-write safety boundary | Keep exact and tied to `merge_commit_sha == DEPLOYED_HEAD_SHA`. It must resolve the exact merged PR; a branch name or commit title alone is insufficient. |
| `wird22_readonly` and `wird28_postdeploy` | Evidence-scope selectors | Keep exact. These flags enable specific WIRD-22 and WIRD-28 proof suites. Post-deploy activation is inside the exact merged-PR / deployed-merge-SHA guard. They are not generic read-only permissions; enabling them without the corresponding proof scope could turn missing evidence into an apparent pass. |
| `wird_quick_access` | Evidence-scope selector | Keep exact. It routes the demo-role, chat/drawer, and teacher-waiting captures. The teacher-waiting result distinguishes a genuinely observed assigned session from an owner-blocked missing real session. A generic marker must not silently claim that fixture/session scope exists. |
| `wird14_28_natural` | Natural live-observation proof selector | Keep exact. It requires the natural-state audit on the exact deployed bundle and does not use injected state as natural evidence. |
| `wird17_18_readonly` | Authenticated read-only schedule/postponement proof selector | Keep exact. It activates a distinct authenticated read-only proof with its own outcome and evidence contract. |
| `wird_mascot_internal` | Internal UI evidence selector | Keep exact. It enables only the internal authenticated mascot-state capture; it must not affect the public Home. |
| `ui_ux_cache_required` | Required-proof selector | Keep exact. It changes cache retry from out-of-scope/N/A to a required success. A broad marker could accidentally make a cache proof required or imply it passed. |
| `live_auth_approved` | Authentication permission gate | Do not generalize or alter. Requires the owner-managed exact approved branch, non-empty approval reference, and approval token; explicit excluded branches remain excluded. |
| `production_write_opt_in` / `isProductionWriteAllowed` | Production mutation permission gate | Do not generalize or alter. Requires pull-request event, exact branch membership in the owner-managed allowlist, non-empty approval reference, and the dedicated opt-in secret exactly equal to `true`. Prefixes and wildcards are rejected. |
| `PRODUCTION_QUICK_ACCESS_CAPTURE_REQUIRED` and proof evaluators | Required-evidence gates | Keep unchanged. They determine whether a selected proof is mandatory and validate its actual evidence; they are not branch-name cleanup candidates. |

## Safe generalization applied in this batch

No remaining selector above is safely interchangeable with the workflow-only classifier. The only safe generic lane is the workflow/evidence-only lane already introduced in #455. This batch therefore does **not** delete, broaden, merge, or infer any of the remaining exact branch selectors.

The workflow documents the distinction between:
1. the broad read-only safety mode,
2. narrow proof-scope routing, and
3. independent authentication and production-write permissions.

The first QA attempt temporarily included `apps/web/package.json` in the changed-file set to register the new test. That path is intentionally outside the classifier's allowed `.github/workflows/`, `apps/web/scripts/`, and `docs/` prefixes, so the classifier correctly failed closed and did not enter the workflow-only lane. Consequently, candidate role-only scripts ran without demo fixture controls and timed out waiting for controls that were correctly absent. No login or mutation was attempted. The package manifest was restored unchanged; the audit test is now imported by the existing workflow test suite, so every changed path stays within the established allowlist. The later exact-head live QA run succeeded and skipped candidate role-only proofs as designed.

A further bootstrap hardening now takes author, repository owner, association, and PR body directly from the trusted GitHub event payload; it fetches only changed file paths through the PR files API. API/JSON failures remain explicit denials with a diagnostic reason. No demo-access flags or `LIVE_DEMO_*` values are enabled to work around the failure. The workflow-only lane continues to require live deployment readiness, the candidate preview build, public plan reads, and the independent outcome evaluator; skipped role proof is not reported as PASS.

Regression tests lock the classifier's negative cases, exact branch comparisons, exact deployed-merge-SHA guard, independent auth/write gates, event-payload bootstrap, fail-closed changed-file lookup, and the rule that workflow-only eligibility cannot activate unrelated proof selectors.
## Explicit non-actions and remaining project state

- No `LIVE_DEMO_*` credentials or session IDs were used.
- No production authentication, session injection, writes, deletes, or Supabase mutations.
- No production-write allowlist, approval variable, approval secret, auth-read approval, or evidence-required gate changed.
- Bundle gzip budget remains 210000 bytes; no limit increase or assertion weakening.
- Roadmap remains 20 proven / 7 partial / 2 blocked.
- Nusuk remains `not_signed_off`; no parity sign-off or map promotion.
- Owner blockers #06, #07, and #11 remain open; #438/#439 are not resolved by this audit.
- PR #200 remains deferred and untouched.

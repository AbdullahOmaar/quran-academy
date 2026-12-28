# PR #446 — retrospective exact-head evidence packet

Date compiled: 2026-12-28
Repository: AbdullahOmaar/quran-academy
Source records: GitHub PR API, commit API, check-runs API, workflow-run/job logs and artifacts.

> Evidence ledger only. This file does not issue, infer, or substitute for a Boss/owner verdict. No roadmap item is promoted here.

## PR identity and lifecycle

- PR: https://github.com/AbdullahOmaar/quran-academy/pull/446
- Title: fix(ci): enforce owner-cleared single active PR gate
- Head branch: fix/wird-438-owner-draft-clearance-gate-2026-12-28
- Exact reviewed head: 0f5d403ae7cfdc534419c8a031eba14b3d6bd496
- Base SHA at review: 5f534fea6c49d01716521bce03418b2d692140a9
- Merge commit: 826895b4458b826869197eed20f93364caeaf924
- GitHub PR state: closed; merged=true; merged_at 2026-12-28T05:37:04Z.
- PR commits: 16, ending at the exact reviewed head above. The commit list and individual messages are available from the PR commits endpoint.
- PASS comment: https://github.com/AbdullahOmaar/quran-academy/pull/446#issuecomment-8140452755 (comment ID 8140452755). The comment names the exact reviewed head and reports all five required checks SUCCESS.
- The PASS record is a top-level PR conversation comment. The retrieved PR review-submission collection was empty; this packet records the comment as found and does not infer any additional review object or independent identity from it.

## Five required checks on the exact reviewed head

All five GitHub check-runs below report status=completed, conclusion=success, and head_sha=0f5d403ae7cfdc534419c8a031eba14b3d6bd496.

| Check | Run / check-run | Job / check-run ID | Result |
|---|---:|---:|---|
| validate | 52231037723 | 161518694004 | SUCCESS |
| PR build | 52231037638 | 161518694273 | SUCCESS |
| push build | 52231034724 | 161518684615 | SUCCESS |
| live-production-qa | 52231037855 | 161519825473 | SUCCESS |
| GitGuardian Security Checks | check-run | 161518818887 | SUCCESS |

Check-run records:
- https://github.com/AbdullahOmaar/quran-academy/commit/0f5d403ae7cfdc534419c8a031eba14b3d6bd496/checks
- https://github.com/AbdullahOmaar/quran-academy/actions/runs/52231037723
- https://github.com/AbdullahOmaar/quran-academy/actions/runs/52231037638
- https://github.com/AbdullahOmaar/quran-academy/actions/runs/52231034724
- https://github.com/AbdullahOmaar/quran-academy/actions/runs/52231037855

## Live evidence attached to the #446 CI run — scope and pinning

Workflow run: https://github.com/AbdullahOmaar/quran-academy/actions/runs/52231037855
Job: 161519825473 (live-production-qa), terminal SUCCESS.

The job's live readiness output explicitly reports:
- Origin: https://wirdacademy.pages.dev
- expectedSha=5f534fea6c49d01716521bce03418b2d692140a9
- deployedSha=5f534fea6c49d01716521bce03418b2d692140a9
- Bundle: /assets/index-DhfG2uoj.js, HTTP 200.
- Home / and /login screenshots at 390px and 1440px.
- For all four route/viewport captures: document width and body width matched viewport width; Arabic language and RTL direction were observed.
- Runtime errors: empty array.
- Quick-access role entries: three visible at 390px and three at 1440px; this was visibility-only, not a login or click.
- Live admin-managed public packages: 8 sessions / USD 40, 12 / USD 55, 16 / USD 70, observed at 390px and 1440px. Repeated public-plan reads completed without RPC blocks.
- The workflow's authenticated WIRD-22, WIRD-28, WIRD-17/18 and other role/session proofs were SKIPPED/owner-blocked; they are not promoted to PASS by the overall workflow success.
- Candidate-preview role checks were explicitly VISUAL_DEMO_ONLY=true; the log labels their authentication as owner-blocked preview-fixture evidence, not authenticated production journeys.

Critical pinning distinction: the workflow run began at 2026-12-28T05:22:32Z; its live-readiness steps appear in the job log beginning around 05:25Z. Both precede #446's merge at 05:37:04Z. Its exact live SHA was the pre-merge main baseline 5f534fea..., not merge SHA 826895b.... Therefore these records prove the production state observed during the #446 PR gate, but they do not prove that #446's merge commit itself was deployed or live-verified.

Artifacts uploaded by the #446 live QA run:
- live-production-role-mushaf-0f5d403ae7cfdc534419c8a031eba14b3d6bd496 — artifact ID 18023973500.
- nusuk-parity-diagnostics-fcaef6903098264596f37a98330bc9e428645845 — artifact ID 18024018579.

## What this packet does not establish

- It does not provide a verdict on #446 or on any related issue.
- It does not establish a post-merge live deployment of merge SHA 826895b...; the captured live baseline was 5f534fea....
- It does not establish authenticated production student/teacher/admin journeys, live Bottom Sheet interaction, Mushaf synchronization, natural #14/#28 backend error states, or a genuine #17/#18 postponement lifecycle. Those proof steps were skipped or owner-blocked.
- It does not change the evidence map: 20 proven / 7 partial / 2 blocked remains unchanged.
- Nusuk remains not_signed_off; #06/#07/#11 and #438/#439 remain owner blockers.

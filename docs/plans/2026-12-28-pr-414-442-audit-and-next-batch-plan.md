# Plan — complete PR #414–#442 audit and next-batch gate

Date: 2026-12-28
Repository: AbdullahOmaar/quran-academy
Base/main: 60a8b1d7a1c0a6946468cffabd6642ae50af439e
Branch: docs/pr-414-442-final-audit-2026-12-28

## Goal
Extend the existing final audit record from #414–#437 through #442, record the two owner-action issues #438/#439 separately, and append exact post-#440/#442/#441 deployment/live evidence. Preserve the canonical 29-item map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED and Nusuk parity not_signed_off.

## Files
1. docs/evidence/pr-414-437-final-audit-2026-12-28.md — retain the existing #414–#437 itemized ledger and its previously recorded follow-up.
2. docs/evidence/pr-414-442-final-audit-2026-12-28.md — canonical #414–#442 audit addendum, exact post-#441 live proof, failure classifications, and 20/7/2 evidence boundary.
3. docs/plans/2026-12-28-pr-414-442-audit-and-next-batch-plan.md — this plan and the next-map-batch decision.

## Inspection / evidence
- #440 merged head 77931df8d88eb2671e68473d23732849c705c42d -> merge/main 807178a2c606ac6a403fa40513e65d53b7a2bef5; 14 changed paths; exact PR checks all SUCCESS; deploy 52191545858 SUCCESS; live public readiness 52191566149 SUCCESS, exact SHA and bundle, home/login 390/1440.
- #442 merged head 7cc5a72c348e5881033c9b332759bcc1753563b8 -> merge/main 63608c3ecb3f235dc85999799634e1ad288ab8fc; 14 changed paths; exact PR checks all SUCCESS; deploy 52209779173 SUCCESS; live public readiness 52209805284 SUCCESS.
- #441 merged head 8ac47e766a33e3723f0e6d5e5e1b7d9c3232439d -> merge/main/live 60a8b1d7a1c0a6946468cffabd6642ae50af439e; 10 changed paths; validate, build×2, GitGuardian, live-production-qa all SUCCESS; deploy 52214686029 SUCCESS; live public readiness 52214711364 SUCCESS with version.json and bundle exact SHA, home/login 390/1440, no runtime errors, dynamic admin plans 8/40, 12/55, 16/70. Branch deletion verified 404.
- #438 remains an OPEN owner-action issue: the guard workflow/test exist, but its pull_request_target runs 52214679156 and 52212412576 ended startup_failure with no jobs; automatic non-draft-to-Draft behavior is therefore NOT PROVEN. Keep issue open; do not claim completion.
- #439 is CLOSED/reconciled; its preserved WIRD-17 branch was consumed by #440 and deleted after merge.
- #200 remains open/deferred and untouched.

## Next-map-batch decision
The existing student insight modules (today's Wird/streak, 30-juz map, recurring-error focus, monthly recap) and the teacher recitation form integrity are already implemented and contract-tested. The remaining partial items are #06/#07/#11 (owner inputs), #14/#28 (natural backend error not observed), and #17/#18 (real assigned teacher/postponement session evidence). The existing natural-state and schedule-readiness scripts require LIVE_DEMO_* role credentials; the current owner instruction explicitly prohibits LIVE_DEMO_* variables, session creation/reuse, and production writes. Do not fabricate a backend error or use a local fixture as natural production proof. Record the next eligible grouped map batch as a read-only #14/#28 natural-state plus #17/#18 schedule-readiness observation, but do not start it until an approved non-demo read-only identity/access path and any required real session are supplied. #06/#07/#11 do not block unrelated work and are not used as the reason for this gate.

## Acceptance
- Documentation only; no app/runtime/workflow changes, no Supabase writes, no production data mutation, no LIVE_DEMO_* variables.
- Preserve #200 and all map classifications.
- One branch/one draft PR only. Required validate, build×2, GitGuardian, live-production-qa must be SUCCESS on the exact final head; SKIPPED is not pass.
- After merge, verify auto-deploy, exact version.json/bundle SHA, home/login 390/1440, then delete the merged branch and verify 404.


## Duplicate audit branch resolution

PR #443 is the sole primary audit reference. Unique material from duplicate PR #444 has been transferred into `docs/evidence/pr-414-442-final-audit-2026-12-28.md` and the fail-closed auth-gate/workflow contract changes on the #443 branch. PR #444 is to be closed after transfer verification; no unique audit evidence is discarded.

## QA safety hardening

Authenticated read-only QA is disabled by default on every PR. It requires an exact branch in `WIRD_AUTH_READS_APPROVED_BRANCH`, a non-empty `WIRD_AUTH_READS_APPROVAL_REFERENCE`, and the owner-controlled `WIRD_AUTH_READS_APPROVAL_TOKEN=true` secret. Otherwise every `LIVE_DEMO_*` credential resolves to an empty string, visual proof stays on the candidate preview, and the authenticated Nusuk theme comparison is skipped as not applicable—not counted as PASS.

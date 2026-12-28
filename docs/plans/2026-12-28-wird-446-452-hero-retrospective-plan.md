# WIRD retrospective audit + public hero language investigation — plan

Date: 2026-12-28
Base/main: `9c52a1ab8ac99c381eb86b2e3246da8cfba0bf16`
Branch: `docs/wird-446-452-hero-retrospective-2026-12-28`
Mode: documentation-only; no application code, workflow, production, or UI changes.

## Objective

Close the requested post-#453 live verification and historical evidence classification in a durable, reviewable record. Determine whether public Home hero copy changes through an automatic variant/rotation or an intentional language selection. Preserve the approved Arabic copy exactly: `رحلتك مع القرآن تبدأ بوِرد`.

## Inspection completed before this plan

- GitHub main ref read as `9c52a1ab8ac99c381eb86b2e3246da8cfba0bf16`.
- Open PR query returned only deferred #200; #200 is explicitly excluded from this branch and all work.
- PR metadata, patches, issue comments, review submissions, commit/workflow runs and job logs were inspected for #425, #446–#452.
- Public Home source (`apps/web/src/App.tsx`) and locale dictionary (`apps/web/src/i18n.ts`) were read at the current main SHA.
- No hero carousel, timer, random selector, or automatic rotation was found in the inspected Home implementation.

## Scope and sequence

1. Record the post-#453 read-only production QA evidence for exact deployed SHA `9c52a1ab8ac99c381eb86b2e3246da8cfba0bf16`: Home and /login at 390/1440, live admin-managed plans, quick-access visibility only, raw-error/runtime-error and public mascot checks, and zero auth/write/delete evidence.
2. Record a per-PR historical verdict for #446 and #447–#452, each pinned to its merged PR head, merge SHA, PASS comment, and the limits stated in the evidence.
3. Classify Codex comments #8149314249 and #8149315120 without conflating a failed review invocation or exhausted quota with a concrete code finding or a PASS.
4. Reconstruct #425's code-split component and CI bundle fingerprints. Keep candidate build outputs distinct from the deployed baseline bundle; mark any missing post-merge fingerprint as unproven.
5. Explain the hero behavior from source. If the only variation is the explicit Arabic/English language toggle, document it and make no UI/code change. Only a demonstrated unintended variant would justify a narrowly scoped text-only fix; no other landing change is authorized.
6. Add a durable evidence report and this plan only. Do not alter application code, workflow logic, pricing, data, public landing design, mascot, or roadmap statuses.

## Acceptance

- Every verdict cites exact GitHub PR/comment/run/commit evidence and distinguishes source inspection, CI/build evidence, deployment evidence and live browser observation.
- Exact production SHA and bundle are stated; candidate previews are not called production.
- No authentication or quick-access click is performed in this task; quick-access buttons are visibility-only.
- No production writes/deletes, Supabase mutations, session/class creation/reuse, uploads, or `LIVE_DEMO_*` credentials.
- No new product copy, landing design change, or mascot on the public Home.
- Map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED; Nusuk remains `not_signed_off`; #200 remains untouched.
- One branch and one Draft PR only. Publish the evidence comment only after rechecking the exact PR head and all required CI gates. Stop at Boss's independent exact-head PASS; no Ready/merge by the author.

## Known follow-up debts (not implemented here)

- #452 PASS recorded two non-blocking engineering debts: unify the tested and shipped postponement dedupe implementations so tests execute the shipped implementation; replace the growing production-write branch denylist with a positive, fail-closed allowlist. Both require their own implementation plan and unchanged 210000-byte bundle cap.
- #425 historical candidate-build fingerprints differ between builds; production bundle at the #425 merge SHA is not established by the evidence retrieved here.
- #446's title says owner-cleared, but the record must distinguish the implemented owner-marker mechanism from independent proof that the marker's underlying debt was explicitly approved/cleared.
- No roadmap promotion is authorized by this audit.

## CI finding and corrective plan — exact-head #454

The first #454 live-production-qa run reached the candidate-only WIRD-14 route audit and failed there; the required check is not counted as PASS. The job record shows this exact step failed: `Audit student learning routes in candidate preview at 390px and 1440px (no live auth)`. The workflow source proves the branch was not in the `workflow_only_batch` list, so the audit ran; the unapproved branch was correctly forced into `VISUAL_DEMO_ONLY=true`, but this documentation-only branch was not added to the candidate preview's local quick-access flags. The audit's preview path then expects the local `.demo-access button` to enter the visual-only role shell. This is a preview-mode classification mismatch, not a live authentication or production issue.

### Corrective plan before workflow/test edits

1. Classify only this exact documentation-only PR branch as `workflow_only_batch=true` in the existing batch-mode list. This is the established path for workflow/evidence-only PRs: keep generic public production readiness and candidate build checks, while not running unrelated candidate role journeys.
2. Add a focused workflow contract test asserting this exact branch is classified workflow-only, remains UI/UX-only/read-only, and receives no `LIVE_DEMO_*` credentials.
3. Do not add this branch to demo-role preview flags; do not provide credentials or authentication. Do not skip the required live-production-qa check itself; its workflow-only evaluator must still require exact live readiness, successful candidate build, and public plans read-only proof.
4. Re-run all five required checks from the new exact head. Diagnose any subsequent failure from its own logs; do not weaken any assertion, required gate, bundle cap, or safety rule.

Files planned for the correction: `.github/workflows/live-production-role-mushaf.yml` and `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs`. No application or landing code is in scope.


## Corrective finding — workflow-only evaluator parity

The first corrective commit added this exact PR branch to the shell batch-mode resolver and its workflow contract test. The next live QA run proved that was incomplete: shell output correctly reported `WORKFLOW_ONLY_BATCH=true`, but the independent JavaScript evidence evaluator maintained a second explicit branch list and omitted this branch. The evaluator therefore selected the full owner-UI/UX outcome matrix and failed on role/Mushaf evidence that this documentation-only PR is not authorized to create.

Root cause: duplicated allowlist state across shell classification and JavaScript evidence evaluation.

Correction:
1. Add the exact documentation branch to the JavaScript evaluator's `workflowOnlyBatch` branch list, matching the shell list.
2. Extend the contract test to assert the branch appears in both lists, in addition to verifying no LIVE_DEMO credentials and no local demo-role flags.
3. Keep all generic live readiness, candidate build, public plans, zero-write, zero-delete, zero-runtime-error requirements mandatory. Do not skip the `live-production-qa` check or mark role-specific proof as PASS.
4. Re-run all five required checks on the new exact head. If a later failure appears, inspect its own logs and correct the source; no assertion weakening, bundle-cap change, production write, or LIVE_DEMO_* use.

This is a workflow consistency correction only; it does not change app code, the public landing page, the map, or Nusuk sign-off.

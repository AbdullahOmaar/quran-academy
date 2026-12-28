# WIRD-438 owner-controlled Draft gate — implementation plan

Date: 2026-12-28
Base: `5f534fea6c49d01716521bce03418b2d692140a9`
Implementation branch: `fix/wird-438-owner-draft-clearance-gate-2026-12-28`

## Inspection findings

- The existing `.github/workflows/single-active-pr-draft-guard.yml` only converts a PR when another non-#200 PR is already open, or when the special #437/#439 condition applies. A lone non-draft PR can therefore pass, contrary to #438's acceptance.
- The previous guard used `pull_request_target` and no checkout; runs `52212412576`, `52212938407`, `52229699882`, `52229815515`, and `52229955649` ended `startup_failure` with zero jobs. The logs provide no job-level cause, so they do not prove the workflow logic succeeded or failed. The replacement uses `workflow_run` on the trusted `TypeScript build` lifecycle, with no checkout and no execution of PR code.
- The static contract `apps/web/scripts/single-active-pr-draft-guard.test.mjs` checks fork-safety but does not assert the required default-deny clearance gate or the current single-PR case.
- The existing `wird-14-28-learning-state-closeout.test.mjs` is already in `npm run check` and covers learning loading/error/empty states, retry, Bottom Sheet preservation, and source-dependent student insight visibility. It is complete as a static contract; no duplicate test will be manufactured.
- Remaining map evidence boundaries are retained: #06/#07 need genuine internal Nusuk references and owner review; #11 needs an approved non-production writable media target; #14/#28 need a naturally occurring backend error; #17/#18 need a designated real session and postponement request; #16 needs an authorized real session identity; #25 needs an owner permission decision. No fixture, synthetic error, demo credential, production write, or unsupported promotion will be used.

## Goal

Make the #438 Draft guard default-deny for every main-targeting PR except #200 until explicit owner clearance is present; preserve least privilege and avoid checkout/untrusted code execution. Prove automatic conversion and the owner-cleared exception with a sequential real PR lifecycle.

## Files

1. `.github/workflows/single-active-pr-draft-guard.yml`
   - On the trusted `TypeScript build` workflow's `requested` and `completed` events for a main-targeting PR, exclude #200. This runs from the default-branch workflow definition and avoids the repeated zero-job `pull_request_target` startup failures.
   - Require an exact clearance marker in a PR authored by the repository owner, tied to completed audit #443, hardening #445, and live SHA `5f534fea6c49d01716521bce03418b2d692140a9`.
   - Otherwise convert any non-draft PR to Draft, even when it is the only open PR; any second open PR also forces Draft.
   - Serialize events per PR without cancellation; keep no checkout, no dependency installation, no production access, and only `pull-requests: write` permission.
2. `apps/web/scripts/single-active-pr-draft-guard.test.mjs`
   - Assert default-deny for a lone PR, #200 exclusion, owner-only clearance, exact marker, idempotence, single-active-PR rule, and no checkout or untrusted script execution.
3. `docs/evidence/wird-438-draft-guard-acceptance-2026-12-28.md`
   - Record exact automatic event/run evidence after the guard is on main.

## Execution sequence

1. This implementation PR contains the workflow, static contracts, and plan. It is opened against current main; because `pull_request_target` loads the workflow from the base branch, this first PR cannot prove its own changed guard. Its required CI still gates merge.
2. After merge, verify automatic deployment and live 390/1440. Then open exactly one legitimate follow-up acceptance PR without the clearance marker. The now-deployed main workflow must convert it to Draft on its `opened` event even though #200 is the only other open PR and is excluded.
3. Add the exact owner clearance marker to that owner-authored acceptance PR, mark it ready, and verify the `ready_for_review` event leaves it ready. This tests the clearance exception without changing #200.
4. Record run IDs, event, PR state transitions, and exact heads in the evidence file. Keep one active branch/PR at a time.

## Validation and acceptance

- Focused Node contract tests and the full required CI set: `validate`, `build` ×2, `GitGuardian Security Checks`, `live-production-qa`; all SUCCESS on the exact final head. SKIPPED, absent, cancelled, or startup_failure is not PASS.
- Verify #200 remains open and untouched.
- Merge each sequential PR only after its five exact-head checks are SUCCESS and its scoped PASS is documented.
- Verify automatic Cloudflare deploy, exact `/version.json` SHA, public home/login at 390 and 1440, no runtime errors, and unchanged admin-managed 8/12/16 packages at $40/$55/$70. Delete each merged branch only after merge/deploy/live verification.
- Do not modify landing UI, pricing, mascot scope, schema/RLS/secrets, production data, sessions, #200, or automatic deployment settings.


## CI failure diagnosis and corrective action

The first exact-head build pair on head `3480afaa717ebf22941b32c56f6ef9a7fc953221` reached `npm run check` and both failed at the new Draft-guard contract assertion. The captured Node assertion showed the regex treated shell-variable `$` characters as regex end anchors, so the assertion failed even though the workflow contained the intended shell condition. This was a test-only contract defect; it did not reach or execute the workflow step and did not indicate an application build or production failure.

The same-branch correction escapes literal shell-variable dollars in every affected regex. The workflow itself was additionally hardened to fetch current PR metadata/body via `gh api`, rather than interpolating untrusted PR body text into workflow environment variables. Re-run both builds and the full required check set on the new exact head; no assertion or safety gate is weakened.

## Trigger reliability correction

Repeated `pull_request_target` runs ended `startup_failure` before any job was created, including after the original implementation and on the new branch. There were no job logs to attribute this to the shell or the workflow logic. Rather than treating these as passes or repeatedly rerunning them, the trigger was moved to `workflow_run` for the trusted `TypeScript build` workflow, on both `requested` and `completed`. The guard therefore runs from the default-branch workflow definition, receives the associated PR metadata, and still performs only GitHub API reads plus the narrowly scoped Draft conversion. It does not checkout or execute PR code. The event contract is now explicitly covered by the focused test.


## Second CI failure diagnosis and same-branch corrective plan — 2026-12-28

The first completed \`live-production-qa\` run on \`2fbe78fcd1e95c170e9f16a18ff8c789b8aa66cf\` failed in two candidate-preview-only steps:
- \`live-learning-route-focused-audit.mjs\`: all six student/teacher/admin × 390/1440 login attempts timed out waiting for \`.demo-access button\`.
- \`live-bottom-nav-end-scroll-390.mjs\`: all three role attempts timed out waiting for the same selector.
The logs show \`VISUAL_DEMO_ONLY=true\`, no owner-approved auth credentials, and a candidate preview build that did not expose \`.demo-access\`. The source \`App.tsx\` renders that local display-only access section only when \`VITE_ACADEMY_QUICK_ACCESS=true\`; \`enterQuickAccess\` additionally requires \`VITE_ACADEMY_DEMO_MODE=true\`. The candidate preview workflow's exact branch allowlists did not include this workflow-only #446 branch, so both flags were false. This is a CI preview configuration mismatch, not an app route defect, not an Auth timeout, and not evidence of authenticated production state.

### Corrective plan (same branch only)
1. Add only \`fix/wird-438-owner-draft-clearance-gate-2026-12-28\` to the candidate-preview build allowlists for \`VITE_ACADEMY_DEMO_MODE\` and \`VITE_ACADEMY_QUICK_ACCESS\` in \`.github/workflows/live-production-role-mushaf.yml\`. These flags apply only to the local candidate preview build step; do not change production deployment settings or production env.
2. Add a focused contract assertion to \`apps/web/scripts/single-active-pr-draft-guard.test.mjs\` that the #446 branch is included in both preview-only allowlists and that no \`LIVE_DEMO_*\` credentials are introduced for it.
3. Re-run \`npm run check\`, validate, both independent builds, GitGuardian, and live-production-qa on the new exact branch head. Inspect every failure from its logs; do not weaken assertions or count skipped auth evidence as PASS.
4. Keep PR #446 Draft until all five required checks are SUCCESS on one exact head with a documented scoped PASS. No credentials, Supabase writes, demo sessions in production, schema/RLS/secrets, landing/pricing/mascot changes, or #200 changes.

 
### Contract-test correction on intermediate head `362de3c3ab0c5fffca91971f0706263951efc382`

The first test implementation for the preview allowlist split the workflow block using the literal two-character sequence `\\n` instead of splitting on newline characters. The assertion therefore could not find the `VITE_ACADEMY_DEMO_MODE` line and failed at test line 80. This was a test-harness string-escaping defect, separate from the workflow configuration mismatch. The same-branch test correction now uses `split('\\n')` in JavaScript source (newline delimiter), and direct source inspection confirms both branch-scoped env lines contain the exact PR-only condition. The latest branch head must be revalidated from scratch; the failed intermediate head is not eligible for merge.

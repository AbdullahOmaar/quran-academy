# Owner-Marked Workflow-Only Classification Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the growing exact-branch workflow-only allowlist with a positive, fail-closed PR-body marker + repository-owner author classifier, shared by the workflow shell and JavaScript evaluator, while adding exact post-#454 production proof.

**Architecture:** A single pure Node module owns the workflow-only eligibility rule. The workflow fetches trusted PR metadata and changed-file paths with the GitHub token, serializes that context as base64, and invokes the module; the final JS outcome evaluator imports the same module and recomputes the decision from the same context. Eligibility requires the exact marker line, author login equal to repository owner, `author_association === 'OWNER'`, at least one workflow file, and every changed file under `.github/workflows/`, `apps/web/scripts/`, or `docs/`. The live readiness browser check additionally asserts the approved Arabic hero phrase on production.

**Tech Stack:** GitHub Actions YAML, Node.js ES modules, Node built-in test runner, Playwright live readiness.

**Spec:** Owner request in the 2026-12-28 conversation; project constraints in `gee-wird-rules.md` and `gee-skills.md`.

## Global Constraints

- Base SHA: `e27a49e3fba4ad29b35e019002689849b93accec`; no direct main pushes.
- One active branch and one Draft PR only; #200 remains deferred and untouched.
- PR must carry the exact body marker `<!-- WIRD-WORKFLOW-ONLY: v1 -->` and be authored by the repository owner with `author_association=OWNER`.
- Missing marker, non-owner author/association, empty/unknown changed-file list, any `apps/web/src/`, public asset, migration, config, or other non-allowlisted path must fail closed.
- Workflow-only QA must continue requiring exact deployed live readiness, candidate preview, and public-plan read-only proof. No check/assertion may be weakened.
- No `LIVE_DEMO_*`, production authentication, production writes/deletes, sessions, or Supabase mutations.
- Bundle cap remains exactly 210000 bytes; no bundle-budget edits.
- No raw backend/runtime errors for dormant features; no landing-page UI changes.
- Roadmap stays 20 PROVEN / 7 PARTIAL / 2 BLOCKED; Nusuk remains `not_signed_off`.
- Record #06/#07/#11, LIVE_DEMO, #438 and #439 as owner constraints/debts without claiming they are closed.

## Review Focus

- Missing or malformed marker must return false.
- Correct marker on a collaborator-authored PR or a non-OWNER association must return false.
- Any application/UI/public asset/migration path must return false, even with owner marker.
- Missing/empty/incomplete changed-file API result must return false.
- Shell bootstrap and JS outcome evaluator must consume the same classifier and context.
- The workflow-only gate must retain exact live SHA readiness, preview success, public-plan success, disabled writes, and disabled live-auth credentials.

---

### Task 1: Persist exact-head plan and evidence baseline

**Files:**
- Create: `docs/superpowers/plans/2026-12-28-owner-marked-workflow-only-classifier.md`
- Create: `docs/evidence/2026-12-28-post-454-workflow-only-classifier.md`

**Interfaces:**
- Evidence doc records merge SHA `e27a49e3fba4ad29b35e019002689849b93accec`, live verification run/artifact when available, and owner-blocker boundaries.

- [ ] Write this plan before implementation.
- [ ] Record current post-#454 deployment workflow run and exact SHA wait semantics.
- [ ] Create one branch from the exact current main SHA; do not touch #200 or the preserved WIRD-17 branch.

### Task 2: Add one fail-closed workflow-only classifier

**Files:**
- Create: `apps/web/scripts/workflow-only-pr-classifier.mjs`
- Modify: `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs`

**Interfaces:**
- Export `WORKFLOW_ONLY_MARKER` as the exact string `<!-- WIRD-WORKFLOW-ONLY: v1 -->`.
- Export `isWorkflowOnlyPr(context) -> boolean`, where context fields are `eventName`, `authorLogin`, `repositoryOwner`, `authorAssociation`, `body`, and `changedFiles`.
- CLI reads base64 JSON from `WIRD_WORKFLOW_ONLY_CONTEXT_B64` and writes one JSON object containing `eligible` and a stable `reason`; malformed/missing context returns ineligible.

- [ ] Add negative tests first for absent marker, wrong author, non-OWNER association, empty file list, application source/UI path, public asset, migration, and non-workflow-only path.
- [ ] Run the focused test to observe expected failures.
- [ ] Implement the shared classifier with strict exact-line marker and path checks.
- [ ] Verify all negative and positive cases pass.

### Task 3: Replace branch-name workflow-only allowlists with shared classifier

**Files:**
- Modify: `.github/workflows/live-production-role-mushaf.yml`
- Modify: `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs`

**Interfaces:**
- The shell obtains PR metadata from `gh api repos/$GITHUB_REPOSITORY/pulls/$PR_NUMBER` and the complete changed-file list from the PR files endpoint; failures, empty lists, or API errors leave classification false.
- Shell calls the classifier CLI with the base64 context and sets `workflow_only_batch=true` only when the shared classifier returns eligible.
- JS evaluator imports `isWorkflowOnlyPr` and evaluates the same serialized context; it must not contain a branch-name allowlist.
- Exact required workflow-only conditions remain: `UI_UX_ONLY=true`, `PRODUCTION_WRITE_OPT_IN=false`, exact live readiness success, candidate preview success, public plans success, public-plan cache skipped only under the existing no-cache scope, and natural/schedule readiness explicitly not required for this narrow lane.

- [ ] Add regression assertions that shell and evaluator call the same module/context and no workflow-only branch list remains.
- [ ] Run the workflow contract test and observe the new assertions fail against current allowlists.
- [ ] Implement PR metadata retrieval and shared classifier invocation.
- [ ] Keep all existing production-write and LIVE_DEMO guards unchanged.
- [ ] Verify the workflow contract test passes.

### Task 4: Assert exact public hero on post-#454 live read-only QA

**Files:**
- Modify: `apps/web/scripts/live-production-readiness.mjs`
- Modify: `apps/web/scripts/live-production-readiness-public-contract.test.mjs`

**Interfaces:**
- On production Home at 390px and 1440px, normalize visible heading whitespace and require exact approved phrase `رحلتك مع القرآن تبدأ بوِرد`.
- Preserve existing exact SHA/version.json wait, Home/Login screenshots, plan price assertions (8/40, 12/55, 16/70), login quick-access visibility-only check, no-auth storage assertion, no raw error, no public mascot, no mutations.

- [ ] Add failing contract test for the required hero phrase assertion.
- [ ] Run focused test and observe failure.
- [ ] Add minimal production-readiness assertion only; do not modify landing UI.
- [ ] Verify focused contract test passes.

### Task 5: Verify full project gates and publish exact-head evidence

**Files:**
- Update: `docs/evidence/2026-12-28-post-454-workflow-only-classifier.md`

- [ ] Run focused Node tests and full `npm run check`/build through required CI.
- [ ] Verify all five required checks terminal SUCCESS on one stable exact head: validate, GitGuardian Security Checks, live-production-qa, PR build, push build.
- [ ] Inspect live-production-qa logs/artifacts for exact `version.json` SHA = `e27a49e3fba4ad29b35e019002689849b93accec`, production Home/Login at 390/1440, approved hero, 8/40 + 12/55 + 16/70 packages, quick-access visibility only, no raw error, no public mascot, no auth and zero writes/deletes.
- [ ] Inspect classifier negative-test evidence and confirm no branch-name allowlist remains for workflow-only.
- [ ] Record proof limitations and owner blockers #06/#07/#11, LIVE_DEMO, #438/#439; preserve map 20/7/2 and Nusuk `not_signed_off`.
- [ ] Publish the exact-head evidence comment and verify it is visible.
- [ ] Keep the PR Draft/open, do not mark Ready or merge, and stop for Boss's independent PASS.


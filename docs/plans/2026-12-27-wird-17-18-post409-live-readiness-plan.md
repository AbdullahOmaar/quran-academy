# Plan — WIRD-17/18 post-#409 authenticated schedule-readiness evidence

Date: 2026-12-27
Base: f7b61bcd985ca584d582f5e4d5f7aeddc06e57f3
Branch: qa/wird-17-18-post409-live-readiness-2026-12-27

## Goal

Run a fresh, exact-SHA, authenticated, read-only production audit for the remaining WIRD-17/18 schedule-readiness evidence at 390×844 and 1440×1000. This is a proof-only follow-through to the already merged WIRD-17/18 UX implementation; it does not repeat its UI changes and does not repeat PRs #406, #407, #408, or #409.

## Inspection findings

- The conservative 29-item map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. WIRD-17 and WIRD-18 remain PARTIAL because there is no owner-assigned real upcoming teacher/student session and no owner-designated postponement session plus explicit production-write authorization.
- Existing apps/web/scripts/wird-17-18-schedule-readiness-live.mjs already implements the needed read-only audit: exact deployed SHA and bundle verification, authenticated student/teacher sessions, 390 and 1440 viewports, waiting-state semantics, no fabricated meeting links, no raw backend text, no horizontal overflow, and mutation blocking.
- The script checks the student next-class, classes, calendar and postponement-empty states, plus teacher home/calendar waiting states. It expects the postponement form to remain unavailable without a real planned class.
- The existing live workflow already has a gated WIRD-17/18 audit step and upload step. The missing part is enabling this exact new evidence-only branch in the existing UI/UX-only classifier and its post-deploy resolver.
- The #409 post-deploy run 52029924428 passed on merge SHA f7b61bcd985ca584d582f5e4d5f7aeddc06e57f3. It captured authenticated student/teacher homework GETs (HTTP 200) at 390, but no legitimate upcoming class was visible in either role's calendar; no class was created. The exact WIRD-17/18 390/1440 audit was not enabled in that run.
- WIRD-11 remains PARTIAL after #409: all three roles opened and cancelled the native avatar picker empty at 390/1440; no file was selected, no upload was attempted, and production writes/deletes were zero. This batch will not repeat that audit.
- #06/#07 remain owner-gated for raw in-app Nusuk reference/tokens; #11 remains owner-gated for a safe writable non-production media target. #16/#25 remain blocked. Nusuk parity remains not_signed_off.

## Planned files

1. .github/workflows/live-production-role-mushaf.yml: allowlist this exact branch for read-only live QA, exclude it from production-write opt-in, mark it UI/UX-only, enable wird17_18_readonly=true, and include it in exact merged-PR post-deploy resolution. Do not change deployment triggers, credentials, retries, assertions, or other batch flags.
2. apps/web/scripts/live-production-role-mushaf-workflow.test.mjs: assert this branch remains read-only/UI/UX-only, routes to the existing WIRD-17/18 audit, and is resolved correctly after deployment.
3. This plan as the first branch commit.
4. docs/evidence/post-409-wird-17-18-readiness-2026-12-27.md: add only after the exact merged-SHA post-deploy artifact has been inspected.

## Execution

- Preserve the existing script's assertions; do not weaken or duplicate them.
- Run focused workflow-contract tests, npm run check, and npm run build before opening the PR.
- Required PR checks must all be SUCCESS on one exact head: validate, GitGuardian, both builds, and live-production-qa. SKIPPED is not success.
- Post-merge Cloudflare deployment must complete automatically. The existing post-deploy QA must verify the exact SHA and bundle and upload the WIRD-17/18 readiness artifact.
- Inspect every JSON and screenshot record for both roles and both viewports. Confirm productionWrites=0, productionDeletes=0, blockedMutations=[], no runtime errors, and no fabricated meeting link.

## Acceptance

- Exact deployed SHA and bundle match the merged SHA.
- Authenticated student and teacher readiness states are captured at 390×844 and 1440×1000.
- Student postponement remains unavailable until a real planned class exists; no form or write is exposed without eligibility.
- Teacher waiting state distinguishes missing assignment from a selected date with no class; no meeting link is fabricated.
- No raw backend text, horizontal overflow, runtime errors, or mutating requests.
- WIRD-17/18 remain PARTIAL / BLOCKED-OWNER while owner-controlled real session and postponement identifiers/authorization are absent. No map promotion is allowed from empty-state proof alone.
- No production writes/deletes, session creation/reuse, attendance, assessment, homework, postponement submission/decision, or account mutation.
- No landing-page, pricing, mascot, schema/RLS/secrets, or app UI changes. PR #200 remains untouched. Automatic deployment remains enabled.

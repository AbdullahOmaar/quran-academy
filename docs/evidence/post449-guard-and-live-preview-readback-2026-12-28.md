# سجل ما بعد #449 — الحارس، #444، بصمة #425 ومعاينة الأدوار

التاريخ: 2026-12-28
Base/live SHA عند بدء الدفعة: `582145489c4db29889d1670d8486f20ef4b17e4c`
الفرع: `qa/wird-post449-guard-live-readback-2026-12-28`

## 1. تشغيل حارس PR #52216594602

- workflow: `Enforce one active PR and keep unsettled #437 Draft`
- event: `pull_request_target`
- head SHA: `c2712a040d32838cb1f9e1d67772a208eb14f6d5`
- result: `startup_failure`; Jobs API returned an empty list.
- Workflow source at that exact SHA used `pull_request_target`. There are no jobs, steps, or job logs from which to attribute the failure to a shell command, YAML job condition, GitHub API request, or conversion mutation.
- **Final classification:** workflow startup failure before job creation; specific runner/platform cause is not recoverable from the available run record. It is not a pass and not evidence that conversion logic ran.
- Main has since replaced that trigger with `workflow_run` on the trusted `TypeScript build` lifecycle (`requested`, `completed`), with no checkout, no PR code execution, and only `pull-requests: write`.
- Run `52253153253` confirms the replacement reached its job and completed SUCCESS for PR #449. Its log says “PR #449 is already Draft; no mutation needed.” This verifies trigger/job execution, **not** automatic conversion of a Ready PR to Draft. #438's end-to-end acceptance remains unproven. No synthetic test PR is created.

## 2. سبب إغلاق #444 ونقل محتواه

- #444 (`docs(evidence): audit PRs 414–442 and post-441 live readback`) closed without merge at 2026-12-28 03:41:11Z; final head `e72a9fa30bce30789a64875fa0410b1bb3141739`.
- It was a duplicate of the single canonical audit PR #443. The unique #414–#442 audit addendum, failure diagnosis, and owner-gated workflow/test hardening were transferred into #443 before #444 was closed. The durable destination includes:
  - `docs/evidence/pr-414-442-final-audit-2026-12-28.md`
  - `docs/plans/2026-12-28-pr-414-442-audit-and-next-batch-plan.md`
  - `docs/evidence/pr-414-437-final-audit-2026-12-28.md`
  - `.github/workflows/live-production-role-mushaf.yml` and its contract tests
  - `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs`
  - `apps/web/scripts/wird-17-calendar-next-session-recovery.test.mjs`
- #443 merged as `a7f5c64ac5c3f690e53c0682e429fc5684f2c8eb`. The audit record explicitly says no unique evidence was discarded.
- Safety incident is retained, not erased: initial #444 QA run `52216594857` used LIVE_DEMO role credentials before the branch was classified preview-only. The run was cancelled. Inspected logs/evidence recorded no class/session/assessment/postponement/Mushaf writes, file selection/upload, or production mutation. Corrected run `52218077182` completed with `VISUAL_DEMO_ONLY=true` and empty role credential values. The initial credential-use breach remains an incident even though no write was observed.

## 3. الحكم النهائي على بصمة #425

- PR #425 merged head: `eac39b9715aa1cde992fb72060c95ff5b1d5ac34`; merge SHA: `6ed753553e3ce1541770b21df22688738376376f`; 5 files, +44/-6.
- **Fingerprint: read-only teacher postponement triage UI.** It adds role-scoped counts, status filters and a resettable empty state; dashboard pending count navigates to the pending filter.
- It has no approval/decision action, persisted decision, session lifecycle transition, or database write. #428 later adds search and deterministic prioritization; that remains display/filter behavior.
- Historical role screenshots for #425 were candidate preview, not authenticated production proof. This PR's merge does not promote the #18 item by itself.

## 4. الحكم على allowlist لهذه الدفعة

- Added only `qa/wird-post449-guard-live-readback-2026-12-28` to the candidate PR preview build's `VITE_ACADEMY_DEMO_MODE` and `VITE_ACADEMY_QUICK_ACCESS` exact-branch guards.
- The flags affect the local PR preview build only. They do not alter the deployed production bundle or production environment.
- The branch is not added to `WIRD_AUTH_READS_APPROVED_BRANCH`, no `LIVE_DEMO_*` credentials are passed, and no production-write opt-in is added.
- Acceptance proof is candidate-preview UI-only: screenshots and role route checks must be labeled `candidate_preview_ui_only`, not authenticated production role evidence.

## 5. Public production baseline at start of batch

- Deploy run `52254717354`: SUCCESS on `582145489c4db29889d1670d8486f20ef4b17e4c`.
- Post-deploy public readiness run `52254751802`: SUCCESS; artifact `18034265154` (`live-public-readiness-390-1440`).
- Artifact summary: `expectedSha=deployedSha=582145489c4db29889d1670d8486f20ef4b17e4c`; `/version.json` SHA matches; bundle `/assets/index-KEwFWkPL.js` HTTP 200.
- Home and Login screenshots exist at 390 and 1440. Each recorded document/body width equals viewport width; `lang=ar`, `dir=rtl`; `runtimeErrors=[]`.
- Live plan cards were read only: 8/$40, 12/$55, 16/$70 USD. No plan or price was changed.
- Three quick-access role buttons were visible at both widths with mode `observed-baseline`. This is visibility only, not a login/session proof. Authenticated role sessions were explicitly not performed in this public readiness run.

## 6. Post-merge verification

To be appended only after the PR has a final exact-head Boss PASS, merges, and the automatic deployment/readiness artifacts prove the resulting SHA. No claim of merge or deployment is made in this pre-merge record.

## Safety

- #200 remains untouched and open.
- No production login/session, LIVE_DEMO credentials, production write/delete, class/session lifecycle, Supabase schema/RLS, secret, pricing, public landing, or deployment-setting changes.
- 29-item map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED; Nusuk parity remains `not_signed_off`.

# Plan — local demo lifecycle and #378–#382 evidence closeout (2026-12-25)

## Goal

Deliver a deterministic, end-to-end **fixture-only** admin → teacher → student journey for scheduling, class visibility, attendance, individual evaluation and homework; keep its browser state local-only and capture 390px plus the scheduling/desktop states at 1440px. Separately, run read-only live production Quick Access captures for student/teacher/admin and authenticated role/route captures at 390px and 1440px. Do not create a real Supabase class/session, write production data, change prices, or migrate schema. In the same PR, close the evidence ledger for #378–#382 and append the exact post-#382 natural-state findings to the 29-item map without promoting any item beyond its evidence.

## Files in scope

1. `apps/web/scripts/scenario-flow.mjs` — extend the existing fixture-only role journey and capture desktop as well as mobile evidence; keep all current quick-access/session write guards.
2. `apps/web/scripts/scenario-flow-contract.test.mjs` (existing) — retain and extend guards for fixture isolation, role coverage, viewport coverage, screenshot evidence, and absence of production-write credentials/RPC paths.
3. `apps/web/package.json` — register the existing scenario-flow contract in the repository `check` gate so the new safety/viewport assertions run in full validation.
4. `.github/workflows/live-production-role-mushaf.yml` — explicitly route this branch through read-only live Quick Access captures on PR and exact post-deploy runs; keep `ui_ux_only` and production-write opt-out fail-closed.
5. `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs` — contract-test the new branch routing and quick-access requirement.
6. `docs/evidence/post-382-readback-2026-12-25.md` (new) — exact closeout for #378–#382, post-merge build/deploy/live QA, artifact IDs, map outcome, and skipped owner-only flows.
7. `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md` — append only the new #382 facts and reaffirm current item-by-item classifications.
8. `docs/evidence/P-3A-12-postponement-evidence-2026-12-25.md` if the canonical record exists; otherwise add a link and exact owner-blocked status in the new closeout without fabricating a new record.

## Pre-change inspection findings

- #382 is merged and closed at `1da09015a559cecd4eb1f17ef7ce53eef58793aa`; its source branch is no longer listed remotely.
- Main TypeScript build `51842237118`: SUCCESS, 46/46 steps. The explicit `Run full student-teacher-admin journey` step passed; the run uses `scenario-flow.mjs`.
- Deploy `51842237055`: SUCCESS. Live filled demo `51842261146`: SUCCESS.
- Post-deploy live QA `51842693671`: SUCCESS, 48/48 steps. It pinned the exact deployed SHA and bundle `/assets/index-t87lujj5.js`; home/login, authenticated student/teacher/admin captures at 390 and 1440, role route audit, learning routes, role Bottom Sheets, admin-managed 40/55/70 USD plan cards, WIRD-28 mascot capture, and natural WIRD-14/WIRD-28 audit succeeded.
- Natural artifact `17871520509`: 24 screenshots; student/teacher/admin × 390/1440; natural loading and empty observed on the learning route, error not observed; zero production writes/deletes, blocked mutations, runtime errors, raw backend leaks or request failures. The learning-route loading mascot was visible; the empty-state mascot was not visible in those captures. Therefore WIRD-14 and WIRD-28 stay PARTIAL.
- WIRD-22 remains PROVEN from #380's exact authenticated linked-account read-only evidence. The new post-#382 dedicated WIRD-22 probe was skipped, so this PR will not claim a new WIRD-22 proof.
- Live production QA deliberately skipped the class creation/reuse, attendance/evaluation/homework writes and independent Mushaf sync steps. Those are not failures of the local demo; they remain unproven live flows. This batch must prove only local fixture behavior and explicitly preserve BLOCKED-OWNER for real session lifecycle / P-3A-12 where owner-controlled identifiers or approvals are absent.
- Current row-level map baseline: **19 proven / 7 partial / 3 blocked**. The post-#381 aggregate 20/6/3 does not reconcile with #11's explicit #373/#374 PARTIAL evidence (picker cancellation is not upload/save/reload); this batch keeps #11 PARTIAL until completed proof exists. #22 remains PROVEN from #380; #26 remains PROVEN from the same-session trace. Nusuk `not_signed_off`. #06/#07/#11/#14/#17/#18/#28 remain partial; #02/#16/#25 remain blocked.

## Execution and validation

- Initial PR #383 was opened as Draft; its first live-production-qa check was SKIPPED because draft PR events do not run the live job. Marking the PR ready does not replay that event. A same-branch follow-up commit adds an explicit read-only Quick Access output and contract, and routes the branch through exact PR/post-deploy capture conditions; SKIPPED will not be counted as SUCCESS.
- The repository is not mounted in the current execution environment and outbound GitHub DNS is unavailable, so a local checkout/full local `npm run check` and build could not be run here. Focused tests were previously run on an earlier branch head; final acceptance must come from the full required GitHub checks on the final immutable PR head. This limitation is recorded, not represented as a local pass.

1. Extend the existing scenario flow minimally; do not create a new application, fixture service, or parallel demo system. Reuse existing UI and seeded local demo data.
2. Run focused contract tests and the full `npm run check` locally before pushing. Run the exact TypeScript build locally.
3. Run the full fixture scenario at 390 and 1440 with screenshot/JSON evidence; verify the session, attendance, evaluation and homework records are only local fixture state. Keep the explicit quick-access guard that refuses to claim authenticated attendance/recitation saves.
4. Run PR CI on the final immutable head: validate, build ×2, GitGuardian, live-production-qa. No merge on SKIPPED or pending required checks.
5. After merge: verify deploy source SHA equals merge SHA; wait for build and live-filled-demo; run live-production QA on the exact deployed SHA; open live home/login and confirm the current bundle, dynamic admin prices and quick-access availability; archive 390/1440 screenshots.
6. Update map counts only if a natural, exact-SHA live observation justifies promotion. Keep Nusuk `not_signed_off`.

## Safety and non-goals

- No production writes/deletes, no migration/schema edits, no price edits, no real class/session creation, no attendance/evaluation/homework writes to Supabase, no account changes, and no data cleanup.
- No production write opt-in. Only the narrowly authorized read-only Supabase card path on project `xcgyepborwglivrmyyto` may be considered if strictly required; this batch should not need it.
- Nusuk remains the ready-made UI/UX reference; no redesign from scratch. Existing forms remain Bottom Sheets from below the persistent bottom bar, internally scrollable, with crowded flows as pages.
- Landing page and deferred PR #200 remain untouched.
- A skipped live owner-controlled lifecycle is recorded as BLOCKED-OWNER, never as a successful demo.

## Addendum — live quick-access scope clarified after inspection (2026-12-25)

- The post-#382 live QA run `51842693671` passed its required read-only checks, but its three explicit quick-access captures (`live_production_demo_390`, `live_production_chat_390`, `live_production_teacher_waiting`) were SKIPPED because the new batch branch was not in their routing allowlist and the steps were PR-only.
- Add this exact branch to the UI/UX-only and exact merged-PR classifiers, and expose a dedicated `wird_quick_access` output. The student/teacher/admin quick-access capture, role drawer/chat capture, and WIRD-17 waiting capture run only when that output is true, with `VISUAL_DEMO_ONLY=true` / read-only scripts. Keep the branch excluded from the production-write opt-in even if the write secret is enabled.
- Run the same captures on the post-deploy `workflow_run` for this exact merged branch. The quick-access flow is a demo UI fixture, not authenticated Supabase identity. Actual authenticated role sessions and route screenshots remain separately proven by `live-filled-demo-390`, `live-g3-desktop-english`, and `live-role-screen-matrix` at 390/1440.
- The real class lifecycle, attendance/evaluation/homework persistence, real teacher waiting session, and two-account Mushaf word sync remain `BLOCKED-OWNER` / `SKIPPED` where owner-controlled session IDs or production-write approval are absent. This batch must not create those records.

# Plan — post-#481 release proof and partial-item eligibility refresh

Date: 2026-12-29 (EET)
Repository: AbdullahOmaar/quran-academy
Base/main SHA: 83642cc387b395e0ca816a022934e6870df25360
Branch: docs/post481-live-release-evidence-2026-12-29
Scope: one Draft documentation/evidence PR. No product/source/workflow/settings/database changes unless a newly discovered, reproducible and safely actionable product defect changes this plan before implementation.

## Preflight and candidate eligibility

- PR #481 is merged; squash main SHA is 83642cc387b395e0ca816a022934e6870df25360. Its automatic Pages trigger is run 52481641493 (SUCCESS). The exact-main TypeScript build/live-evidence workflow is run 52481641546 and must be polled to terminal.
- PR #200 is the only open PR and remains deferred/untouched. No other execution branch is open.
- Re-read the latest partial-item audit on main: docs/evidence/post-478-live-readonly-and-partial-gate-2026-12-29.md. No eligible partial can be advanced under the current owner boundaries:
  - WIRD-14/WIRD-28: natural authenticated production proof requires existing owner-managed LIVE_DEMO credentials; fixture evidence is not a substitute.
  - WIRD-17: requires a real owner-assigned upcoming teacher session; none may be invented or created.
  - WIRD-18: requires a designated real postponement request/session and explicit owner production-write approval; no production request may be created or decided.
  - #06/#07/#11 remain owner-gated; #438/#439 remain excluded; #200 remains deferred.
- Do not promote WIRD-14 or WIRD-17; preserve the map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED and Nusuk at not_signed_off.
- Fallback: oldest safe evidence debt is post-#481 main-to-production release verification on the exact merge SHA. #481 proved the trusted verdict path, but a new main SHA still needs its own deployment, exact live version/bundle, public Home and /login, pricing and no-raw-error/read-only proof. This is evidence work, not a product-completion claim.

## Goals

1. Verify main is exactly 83642cc387b395e0ca816a022934e6870df25360; confirm #481 merged and no other open execution PR exists.
2. Verify automatic Pages deployment run 52481641493 is terminal SUCCESS.
3. Verify the exact-main TypeScript build run 52481641546 to terminal, inspect every step and its artifact; SKIPPED/PENDING/IN_PROGRESS are not PASS.
4. Use exact-main live checks/artifacts to prove version.json and served bundle equal 83642cc387b395e0ca816a022934e6870df25360; approved Home hero; dynamic canonical admin-managed plans 8/$40, 12/$55, 16/$70; /login three role buttons by visibility only; 390px and 1440px where supported; no raw backend errors.
5. Record explicit limits: console arrays vs strict-console gate, authenticated role paths, and any unavailable direct local network inspection. Production writes/deletes/authentication/session changes/Supabase mutations must remain zero.
6. If the main workflow does not supply a specific live proof, do not fabricate it or substitute a stale SHA artifact; record the exact blocker and keep the PR Draft.

## Planned files

1. This plan, committed first before evidence collection/update.
2. docs/evidence/post-481-live-release-and-eligibility-2026-12-29.md — exact merge/deploy/build/live evidence, partial-item eligibility decision, fallback rationale, and preserved project boundaries.

No app/source, workflow, design, pricing, landing, database/schema/RLS, secret, account, or repository-setting changes are planned.

## Validation and acceptance

- Keep the main SHA fixed at 83642cc387b395e0ca816a022934e6870df25360; confirm the automatic deploy and exact-main build are terminal SUCCESS.
- Inspect live verification job steps and uploaded artifact, including version/bundle parity and public captures. Keep CI, build, deploy, and live observation as separate claims.
- Record Home and /login evidence at each actually verified viewport; verify plan values from the live canonical read, never from literals or fixtures.
- Confirm rawBackendError=false and productionWrites=0, productionDeletes=0, supabaseMutations=[] from the live artifact. Do not describe strict console as passed unless its explicit strict flag is true.
- Run PR checks on one exact head. Publish one complete exact-head evidence package only after all required non-verdict checks are terminal SUCCESS on that SHA. Boss verdict check may remain the expected FAILURE pending an exact-head owner PASS; SKIPPED is never PASS.
- Keep PR Draft. No Ready, assistant-authored PASS, self-merge, branch deletion, or push after the evidence package. Stop for Boss judgment.

## Preserved boundaries

- WIRD-14/WIRD-17 remain PARTIAL; map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- Nusuk remains not_signed_off and remains the UI/UX reference; no redesign from zero.
- Existing forms remain Bottom Sheets above visible persistent navigation; crowded flows remain separate pages.
- Pricing remains canonical and dynamic from admin-managed records; no price/plan edit or activation.
- Landing page unchanged; no public mascot; dormant features must never expose raw errors.
- #200, #06/#07/#11, #438/#439 remain untouched/excluded.
- No production writes/deletes, authentication, customer/session mutation, cleanup, Supabase mutations, migration, schema/RLS, secrets, account, or repository-setting changes.

# Plan — post-#466 production Home proof + WIRD-14 evidence disposition

Date: 2026-12-29
Base/main SHA: `1d792c347c8b486c1e64babb82c2d018524e4cb5` (squash merge of #466)
Branch: `docs/post466-live-home-wird14-audit-2026-12-29`
Scope: read-only production proof for the exact deployed #466 release; oldest eligible partial after the owner-gated #06/#07/#11 items is WIRD-14 (#14); evidence-only disposition unless a natural, authorized observation proves a concrete gap.

## Pre-implementation findings

- Main is `1d792c347c8b486c1e64babb82c2d018524e4cb5`; #466 is merged and its branch is deleted. The only open PR is deferred #200, which is excluded.
- Direct public HTTP access from this execution environment currently fails DNS resolution for `wirdacademy.pages.dev`; no direct live result is claimed here. A runner-side browser proof is required before calling production verified.
- Existing `live-public-plans-390-1440.mjs` already supports production origin, exact `CF_PAGES_COMMIT_SHA` pinning, 375/390/1440 responsive captures, repeated catalogue loads, browser-local stale-cache contamination, RPC failure and empty-catalogue states, zero stale prices, no raw backend errors, and zero production writes/deletes. Its failure/empty transport interception is test-only browser-local behavior; it must be labeled as such, not as natural backend failure.
- The prior post-#464 plan and #466 evidence establish that WIRD-14 (#14) is the earliest eligible learning-state partial after owner-gated #06/#07/#11. Its missing proof is a naturally observed backend error state; previous natural authenticated audits observed loading/empty but not error. Do not inject an error or relabel a local fixture as natural evidence.
- Existing natural WIRD-14 audit authenticates existing owner-managed role accounts and performs read-only requests, but it is gated by the exact owner-approved branch variable/reference/token. This branch is not assumed approved. If owner authorization is absent, do not access role credentials; document the gate and leave #14 PARTIAL.
- No verified defect currently justifies product-code changes. Therefore this batch is documentation/evidence routing only; no landing, mascot, pricing, database, schema, RLS, secrets, form, or Bottom Sheet changes.

## Execution

1. This plan is committed first, before any other branch work.
2. Create one Draft PR targeting main; use the existing workflow-only/read-only path so the existing public-plan script runs against `https://wirdacademy.pages.dev` and pins `CF_PAGES_COMMIT_SHA` to the trusted PR base SHA.
3. Capture production `version.json`, exact bundle identity/HTTP status, Home and /login at 390/1440, approved hero, dynamic admin-managed 40/55/70 USD packages, raw-error/runtime-error checks, and production mutation counts. Keep candidate-preview artifacts separate and never substitute them for production proof.
4. Retain the script's 375px responsive proof. Browser-local seeded stale storage and browser-local RPC fail/empty cases must be clearly labeled as controlled client transport checks, not natural production backend events.
5. Inspect WIRD-14 using only a natural, owner-authorized read-only route if the exact authorization gate is already configured. If not authorized, do not attempt authentication; record the missing natural error observation and preserve PARTIAL.
6. Add a dated evidence appendix and reconcile the canonical 29-item map only if item-specific natural evidence meets its full acceptance criteria. Otherwise keep 20 PROVEN / 7 PARTIAL / 2 BLOCKED and Nusuk `not_signed_off`.
7. If any actual guard weakness is discovered, only address it within this batch with a negative test proving the disallowed action is rejected. Otherwise make no speculative hardening changes.
8. Wait for every required check to finish on one immutable exact head. Post an exact-head PR comment listing base/head, every check outcome, live artifacts, and explicit limitations. Stop for Boss judgment.

## Acceptance

- Production `version.json.sha` exactly equals `1d792c347c8b486c1e64babb82c2d018524e4cb5`; production bundle and Home/Login are observed from the production URL, not candidate preview.
- Home and Login at 390 and 1440; approved hero and dynamic 8/$40, 12/$55, 16/$70 packages; no raw errors or runtime errors; zero production writes/deletes/mutations.
- Public plan proof includes the requested 375/390/1440 geometry, repeated real-source reads, stale localStorage contamination, browser-local failure and empty cases, and explicit provenance labels.
- WIRD-14 remains PARTIAL unless a naturally occurring backend error is observed on the authorized real route. No synthetic response interception, injected faults, LIVE_DEMO_* or fixture promotion.
- No changes to landing, public mascot, package prices, DB/schema/RLS, secrets, accounts, sessions, #06/#07/#11, #438/#439, or #200.
- All required checks SUCCESS on the exact final head; SKIPPED is not PASS.
- PR remains Draft, no Ready transition, no self-merge.

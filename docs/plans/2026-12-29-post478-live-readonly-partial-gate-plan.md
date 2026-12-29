# Plan — post-#478 production read-only evidence and partial-item eligibility

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `4751757d03ae9739816d982f807e4a28c086adcd`
Branch: `docs/post478-live-readonly-partial-gate-2026-12-29`
Scope: one evidence-only closeout. No application, workflow, database, or production-data changes.

## Preflight and candidate selection

- PR #478 is merged; its exact merge commit is `4751757d03ae9739816d982f807e4a28c086adcd`.
- Only open PR observed: deferred #200. It is excluded and must remain untouched.
- The oldest partial items that could otherwise be considered are constrained as follows:
  - #06, #07, #11: owner-gated; excluded.
  - WIRD-14 and WIRD-28: the existing natural live-state audit requires existing owner-managed `LIVE_DEMO_STUDENT`, `LIVE_DEMO_TEACHER`, and `LIVE_DEMO_ADMIN` credentials. LIVE_DEMO is explicitly outside this batch. The source-level learning refresh and lazy mascot fallback corrections are already implemented in #433 and have current contract coverage; no new reproducible source defect was found.
  - WIRD-17: a real owner-assigned upcoming teacher session is still required for natural authenticated proof.
  - WIRD-18: a designated real postponement request/session and explicit owner production-write approval are still required for persistence proof.
- Therefore there is no partial item that can be advanced safely under the current exclusions. Do not invent an alternative item, weaken a proof gate, or promote any classification.

## Goal

Record the independently observed post-#478 public production verification and the precise eligibility decision above. Preserve the evidence distinction between live public checks, source/test inspection, local fixtures, and owner-gated natural authenticated evidence.

## Planned files

1. This plan — first branch commit, before the evidence record.
2. `docs/evidence/post-478-live-readonly-and-partial-gate-2026-12-29.md` — exact production SHA/version/bundle, public Home/Login viewport observations, raw/runtime/console caveats, artifact references, no-write boundary, and unchanged evidence-map disposition.

No source or workflow file is in scope because the inspection did not identify a safe, unimplemented product defect. A documentation-only record is intentional here; it must not be represented as product implementation or as progress on natural WIRD-14/WIRD-28 error evidence.

## Safety boundaries

- No #200 changes; no #438/#439 work.
- No LIVE_DEMO credentials, authentication, role activation, session creation/reuse, postponement submission/decision, or customer-data mutation.
- No production writes/deletes, Supabase mutations, schema/RLS/migration/secret changes, cleanup, price/package edits, or account changes.
- No landing-page or public mascot changes. Preserve Nusuk as `not_signed_off`.
- Preserve WIRD-14 and WIRD-17 as PARTIAL; preserve all 29-item map classifications at 20 PROVEN / 7 PARTIAL / 2 BLOCKED.

## Validation and acceptance

- Verify the evidence record against the exact Actions job/logs and artifact metadata from the post-#478 run.
- PR remains Draft. Required exact-head checks: validate, both independent builds, live-production-qa, GitGuardian, and applicable preview eligibility; SKIPPED is never PASS.
- Add one exact-head evidence-package comment only after every required check is terminal on the same SHA; re-read the PR and comment.
- Stop for Boss independent judgment. No Ready, no assistant PASS, and no self-merge.

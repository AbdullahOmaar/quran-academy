# Plan — post-#474 production readback and WIRD-14 evidence boundary

Date: 2026-12-29
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `9f1515afba6745dd3d6aa97893cb58c403d71223`
Branch: `qa/post474-live-wird14-readonly-2026-12-29`
PR: one Draft PR only; no Ready transition and no self-merge.

## Selected partial item and scope

Selected: **WIRD-14 / UI-UX map item #14 — learning states**.

Reason: the controlling map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. The older partials #06, #07, and #11 are explicitly excluded by the owner for this batch. The post-#472 audit identifies WIRD-14 as the oldest remaining partial after those owner-excluded items. #438 and #439 are also outside scope. No `LIVE_DEMO_*` credentials, authenticated production role entry, synthetic fault, or production write will be used.

The accepted WIRD-14 criterion still requires a naturally observed failed HTTP response from the trusted Supabase REST origin on an authorized learning route. A source-level classifier test or public unauthenticated QA cannot satisfy that criterion. This batch will harden the provenance boundary and document the natural-evidence limitation; **WIRD-14 must remain PARTIAL** unless qualifying natural evidence is independently present (none is presumed).

## Goals

1. Verify the production release after #474 against exact main SHA `9f1515afba6745dd3d6aa97893cb58c403d71223`: `version.json`, served bundle HTTP 200, Home and `/login` at 390px and 1440px, approved hero, dynamic admin-managed package values, three visible quick-access roles without clicking/authenticating, no raw backend errors, and zero production writes/deletes/mutations.
2. Harden the pure WIRD-14 natural-error classifier to accept only HTTPS trusted Supabase origins. Reject HTTP/local origins and malformed trust configuration fail-closed. Preserve the exact origin/path/method/status and approved read-only RPC restrictions.
3. Add focused negative/positive tests for HTTPS trust and reject insecure HTTP origins. Do not manufacture backend failures or promote map status.
4. Publish an exact-head evidence package containing full SHA, deployment and live route evidence, bundle identity, package fingerprint, screenshots/artifact references, file list, all check conclusions, failures with exact check name/reason, and explicit non-evidence/owner exclusions.

## Pre-work inspection

- main points to `9f1515afba6745dd3d6aa97893cb58c403d71223`; the parent is the reported #474 squash merge `cc7b174914f29945e967d0fb9f8fe65353832e15`.
- Only open PR observed is deferred #200; it remains untouched.
- The post-merge deploy trigger run `52453596116` completed SUCCESS and Cloudflare accepted build trigger `d1c7e3dd-ed9f-4761-b976-1af04cbedb4c`. Main build run `52453596038` was still in progress at inspection time; it must be observed to terminal state and is not yet counted as success.
- Direct container DNS lookup for the production origin was unavailable in this execution environment. Production must therefore be verified through the repository's exact-origin GitHub Actions live QA artifact, not claimed as independently opened via curl.
- Current classifier accepts both HTTP and HTTPS trusted origins. Hosted Supabase production is HTTPS; accepting HTTP creates an avoidable local/insecure-origin path into the evidence classifier. Existing tests cover malformed/missing origins, foreign origins, method/status allowlists, and transport-vs-HTTP distinction; this batch adds explicit insecure-origin rejection.

## Planned files

1. `docs/plans/2026-12-29-post474-live-wird14-readonly-plan.md` — this plan, first branch commit before implementation.
2. `apps/web/src/lib/natural-live-error-evidence.mjs` — require HTTPS for trusted origin; fail closed otherwise.
3. `apps/web/scripts/natural-live-error-evidence.test.mjs` — regression coverage for HTTP/loopback rejection and HTTPS acceptance.
4. `docs/evidence/post-474-live-and-wird14-boundary-2026-12-29.md` — exact post-#474 production evidence and WIRD-14 disposition, written only after exact-head results are known.

No landing/UI changes, pricing edits, auth/session entry, LIVE_DEMO, #438/#439, #06/#07/#11, schema/RLS/migration/secrets, production writes/deletes, Supabase mutations, or activity on #200.

## Validation and acceptance

- Focused test: `node --test scripts/natural-live-error-evidence.test.mjs`.
- Full app gate: `npm run check` and `npm run build` in CI; no local claim without execution evidence.
- PR must remain Draft/open. Same-head required checks must all be terminal SUCCESS: build x2, validate, live-production-qa, preview-eligibility, and GitGuardian. SKIPPED, missing, pending, or quota-exhausted checks are not success.
- The live QA must verify the exact deployed SHA and bundle before Home/Login captures. If live QA fails, report the exact job/step and root cause; fix only a reproducible defect on this same branch, then wait for the new head's full gates.
- Exact-head comment must list every check by name/result and every changed file; explicitly list any failed/skipped check and reason.
- Stop after publishing the exact-head package for Boss's independent judgment. No PASS, Ready, merge, or branch deletion by this agent.

# Plan — post-#500 release proof and WIRD-14/28 natural-state evidence boundary

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact base/main SHA: `ff907d48798eee03f2af026da43b63d301a04356`
Branch: `qa/post500-live-release-wird14-28-evidence-2026-12-29`
Scope: one read-only release/evidence batch; one Draft PR; stop for Boss exact-head verdict.

## Pre-change inspection

- PR #500 was squash-merged after exact-head Boss PASS. The resulting `main` commit is `ff907d48798eee03f2af026da43b63d301a04356`; its parent is `74cad8e4296266361660b408cd39f88f14594578`.
- #200 remains the only open PR and is deferred/untouched. No other active execution PR exists.
- The automatic Cloudflare Pages deployment workflow for `ff907d48` is run `52609368350`, terminal SUCCESS. The exact-main TypeScript build is run `52609368269`; its terminal result is still pending at plan creation and must be polled before evidence closeout.
- Existing current plan `docs/plans/2026-12-28-wird-14-28-evidence-integrity-auth-gate-plan.md` and latest partial eligibility audit `docs/evidence/post495-partial-eligibility-audit-2026-12-29.md` identify WIRD-14 (natural authenticated learning backend error not observed) and WIRD-28 (natural authenticated mascot/backend error state not observed) as the highest-value partials.
- The natural audit `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs` requires six existing owner-managed role credentials (student/teacher/admin email and password), exact deployed SHA/bundle, and observes real responses without response interception. It fails closed before output creation/browser launch if credentials are absent. No approved credentials or equivalent non-production authenticated environment are supplied in this task.
- Existing local-preview/controlled 503 evidence is explicitly not natural backend evidence. Do not inject faults, reuse fixtures as natural states, authenticate production roles, or promote #14/#28.
- #500's protected-route gate is in main: student/teacher/admin RoleRoute instances receive `booting`; `RoleRoute` renders the existing branded loader before considering a null user. The auth restore regression tests are in the main test suite.
- Project guardrails remain: landing unchanged; dynamic admin-managed pricing untouched; Nusuk is the ready UI/UX reference and remains `not_signed_off`; forms remain Bottom Sheets; no production writes/deletes/Supabase mutations; #200 untouched.

## Goals

1. Preserve the exact post-#500 main/deployment identity and independently record the terminal main build result.
2. Run the existing PR live QA for this evidence-only branch to capture the exact deployed public release at 390/1440: version and bundle identity, Home hero, /login, dynamic public package values, raw-backend-error and runtime-error checks, and zero-write proof.
3. Re-run the existing auth restore unit/source contracts against the exact PR head and record the protected-route gate behavior for student/teacher/admin. Do not claim a real authenticated production reload; no role credentials are available.
4. Reuse existing candidate-preview role/learning/Bottom Sheet visual checks at 390/1440 only as explicitly labeled preview evidence, never as natural backend-state proof.
5. Record the exact blocker for natural WIRD-14/28 observation and preserve the evidence map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED.

## Planned files

1. This plan — first branch commit before any evidence update.
2. `docs/evidence/post500-live-release-and-wird14-28-readback-2026-12-29.md` — exact main/deploy/build/live evidence, exact-head artifacts, auth-gate test evidence, 390/1440 scope, and #14/#28 disposition.
3. `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md` — append one dated reconciliation entry only after exact-head evidence is available; preserve all historical rows and map counts.

No app source, workflow, schema/RLS, secrets, pricing, admin settings, UI, landing, Bottom Sheets, Nusuk assets, production data, or #200 changes are planned.

## Validation and acceptance

- Confirm `main` remains exactly `ff907d48798eee03f2af026da43b63d301a04356` while collecting the post-merge evidence; Cloudflare deploy run `52609368350` must remain terminal SUCCESS.
- Poll exact-main build run `52609368269` to terminal and report its result separately from deployment and live QA.
- PR checks must run on one immutable final head. Required validate, GitGuardian, build×2 and live-production-qa must all be terminal SUCCESS on that same full SHA; SKIPPED is never PASS. The Boss bootstrap verdict may remain fail-closed pending the owner marker.
- Inspect live QA job summary and artifact metadata. Cite exact run IDs, artifact IDs and SHA-256 digests. Keep public production captures distinct from candidate-preview visuals and from source-level tests.
- Public live acceptance: exact `version.json` SHA and bundle; Home and /login at 390 and 1440; approved hero; admin-managed plans 8/$40, 12/$55, 16/$70 as read-only observations; `rawBackendError=false`; runtime/console results exactly as reported; `authentication=none`; zero production writes/deletes and no Supabase mutations. Do not claim strict-console success unless its explicit strict flag passes.
- Protected-route acceptance: existing auth-restore test and role-navigation contracts pass on exact PR head; student/teacher/admin share the booting gate. This is source/test proof, not a live authenticated production session.
- Natural WIRD-14/28 acceptance remains unmet unless a naturally occurring trusted-backend HTTP error is observed through the existing approved authenticated read-only audit. No fixture, route interception, injected HTTP 503, rejected promise, network transport failure, or public route can substitute. Without owner-provided existing identities, record BLOCKED-OWNER and keep both PARTIAL.
- No production login, account/session creation or reuse, production writes/deletes, Supabase mutations, migrations, schema/RLS/secrets changes, price edits, cleanup, or landing changes.
- Publish one complete exact-head evidence comment only after all required checks and artifacts are final. Keep PR Draft and stop for Boss's exact-head PASS/CHANGES_REQUESTED. No Ready transition, self-merge, branch deletion, or push after the package.

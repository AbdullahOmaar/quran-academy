# WIRD-14 / WIRD-28 blocker — natural backend error provenance

Date: 2026-12-28
Batch: PR #461
Main base: `99af6e913214be2eb7806f6513ba1dd497698e6f`

## Attempt and evidence boundary

The existing natural audit was inspected and retained; no new synthetic audit was created.

- `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs` requires six existing owner-managed credentials: student, teacher and admin email/password values under `LIVE_DEMO_*`. It also pins the exact deployed SHA and bundle and captures all three roles at 390 and 1440.
- The audit observes actual browser responses. It does not call `route.fulfill`, `route.fetch`, rewrite responses, or manufacture an HTTP error. Its network throttling is used only to observe natural loading.
- Its read-only network boundary allows GET/HEAD and exactly two approved read-only RPC POSTs (`academy_visible_people`, `halaqa_learning_progress`); other Supabase mutations are blocked and recorded.
- `apps/web/src/lib/natural-live-error-evidence.mjs` deliberately distinguishes a real failed HTTP response from a transport failure. A GET/HEAD response with HTTP status >=400, or an HTTP failure from one of those exact read-only RPCs, can count as backend failure evidence. A `requestfailed` event such as connection reset / DNS / browser transport failure is recorded separately and does **not** set `hasBackendFailure`.
- Existing focused tests in `apps/web/scripts/natural-live-error-evidence.test.mjs` cover both directions: actual HTTP 503 is backend evidence; a transport reset is not.
- Existing live preflight `apps/web/scripts/live-mushaf-secrets-preflight.mjs` independently records `blocked_owner_secrets` when required owner-managed values are absent. The owner explicitly prohibits use of `LIVE_DEMO_*` and `demo-access` in this batch. No approved non-production authenticated role dataset/identity or writable preview environment was evidenced in this repository context.

## Result

This batch cannot run the natural three-role backend observation without violating the explicit credential restriction. Local preview fixtures and injected errors would not satisfy the requested natural backend provenance and would risk falsely promoting the ledger. No such fixture, injected response, credential, or production write was used.

Therefore:
- WIRD-14/#14 remains **PARTIAL**.
- WIRD-28/#28 remains **PARTIAL**.
- Canonical map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.
- Nusuk remains `not_signed_off`.

## Exact owner input needed to resume

Provide an approved non-production authenticated student/teacher/admin test environment with existing disposable identities and a pinned preview deployment, or explicitly authorize the existing protected owner-managed live credentials workflow. Until then, no honest natural backend error can be observed. No account creation, password reset, membership change, session creation, response injection, or production mutation is an acceptable substitute.

# P-3A-12 — Mushaf position, atomic postponement, bundle and 390px role pass

Date: 2026-12-17
Base: 81398671b38cad0cbad38735fa23b38ab4b83d35
Branch: feat/p-3a-12-mushaf-postponement-bundle-390
Execution: one branch, one PR, no parallel writer. PR #200 is excluded and must not be read-modified or otherwise touched.

## Goal

Close four owner-requested gaps as one release batch while reusing the existing Nusk-aligned shell, QVP reader, Supabase sync layer, shared Bottom Sheet pattern and current scenario/390px scripts.

## Inspected baseline

- `LiveMushafPanel.tsx` already writes a local v2 position and reads a cloud checkpoint on mount; restore/highlight ordering and persistence after reload need a focused regression proof and correction if reproducible.
- `sync-postponements.ts` currently inserts a new row without a client idempotency token. Admin approval currently updates the session and request in two separate client writes with best-effort rollback; this is not atomic.
- Existing live scripts `live-postponement-390.mjs`, `live-mushaf-390.mjs`, and `scenario-flow.mjs` provide the starting proof paths. Authenticated LIVE_DEMO_* proof remains BLOCKED-OWNER if designated credentials/session are absent.
- Existing package editor is intentionally a dedicated page. Public plans are read from canonical admin-managed records; no prices or activation state may be hardcoded.
- Existing bundle budget is enforced by `scripts/bundle-budget.mjs`; inspect the emitted manifest and largest initial chunks before choosing dynamic-import boundaries.

## Planned work and files

1. Mushaf position restore
   - `apps/web/src/LiveMushafPanel.tsx`
   - Add a deterministic restore path: resolve the newest valid cloud checkpoint, fall back to the session-scoped local checkpoint, load its page, then highlight its stable word ID only after the page word map is ready.
   - Keep the verified Quran source/riwayah/hash/license gate intact; do not invent text, split strings, or generate word IDs.
   - Add a regression contract covering local/cloud precedence, page restore, word highlight after reload and invalid checkpoint rejection.

2. Student postponement idempotency and atomic admin decision
   - `apps/web/src/lib/sync-postponements.ts`, relevant student/admin form call sites, focused tests and live script.
   - Create one stable idempotency key per user submission and reuse it on retries; preserve the pending request as a persisted database row and refresh it after reload.
   - Admin decision must be a single database transaction that locks/claims the pending request, updates the associated session only for approval, and records the final decision exactly once. First inspect whether an approved existing RPC already provides this contract. No matching RPC was found in the inspected app code/schema references. Issue #221 prohibits Supabase changes; therefore do not create/apply a migration or emulate atomicity with sequential client writes or compensating rollback. If no approved RPC exists, keep this subtask explicitly BLOCKED-OWNER pending separate narrow database authorization.
   - Do not touch hosted data, RLS, secrets or customer sessions. Use only a designated disposable demo session for authenticated live proof.

3. Initial bundle reduction
   - Inspect `apps/web/dist/.vite/manifest.json` in CI/build artifacts and current entry graph.
   - Split only heavy, non-initial feature surfaces using statically analyzable dynamic imports; preserve route/component fallbacks, keyboard behavior and all role screens.
   - Keep and tighten the existing gzip budget only when measured output supports it; report before/after entry JS and CSS.

4. 390px changed-surface and role journey
   - Extend existing scripts rather than duplicate a test harness.
   - Run 390px only for the affected Mushaf, postponement and lazy-loaded surfaces; run a concise student → teacher → admin fixture journey.
   - Verify Bottom Sheets rise from below the visible bottom navigation, keep the nav visible/clickable, and scroll internally. Crowded plan editor remains a page.
   - Include Arabic/English and light/dark checks for changed surfaces; assert no horizontal overflow and no runtime errors.

## Checks and acceptance

- Focused Node contract tests for Mushaf restore, postponement idempotency/atomic contract and bundle split.
- `npm run check`, `npm run build`, and the repository's configured CI workflows on the exact PR head SHA.
- No skipped check may be reported as passed; inspect all failed/skipped jobs.
- 390px screenshots and machine-readable summary for changed surfaces and fixture role journey; separate fixture proof from authenticated proof.
- Merge only the exact fully green head. After merge, verify automatic Cloudflare Pages deployment for the merge SHA, live HTTP 200 and exact bundle parity; run live 390px checks when the browser/CI path is available.
- No claim of authenticated live postponement or cross-account Mushaf persistence without the designated LIVE_DEMO_* values and disposable session.

## Guardrails and owner gates

- PR #200 is completely out of scope.
- No second branch until this branch is merged and closed.
- P-3A-12 is an internal work code; the canonical task source is this repository and Issue #221, not a Linear issue.
- Nusk is the binding UI/UX reference. Reuse existing components; no redesign from zero.
- Short forms use the shared Bottom Sheet with internal scrolling and visible bottom navigation; crowded forms stay on dedicated pages.
- Prices, plans and activation remain dynamic from canonical admin records; no price, plan or commercial-policy decision is invented.
- Missing LIVE_DEMO_* proof remains BLOCKED-OWNER and does not stop independent code/CI work.
- If no existing transactional RPC exists, the atomic decision cannot honestly be delivered by frontend-only code. Keep the request explicitly blocked pending the narrow database authorization rather than ship a false atomicity claim.

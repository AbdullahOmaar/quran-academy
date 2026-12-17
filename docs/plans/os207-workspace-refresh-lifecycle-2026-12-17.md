# OS-207 — workspace refresh lifecycle and bounded polling

Repository: `AbdullahOmaar/quran-academy`
Base: `main` at `c1c23617e38d904a883da4bedf0fada5e9fb488d`
Execution branch: `feat/os207-workspace-refresh-lifecycle`
Scope: client-side refresh trigger for the existing normalized workspace snapshot loader only.

## Preflight audit

- `apps/web/src/App.tsx` currently increments `workspaceReloadKey` only for the custom `ward-workspace-refresh` event. The snapshot loader is already implemented through `loadAcademyWorkspaceSnapshot()`.
- The existing loader has a per-effect `active` guard to ignore stale responses after cleanup, but there is no app-shell lifecycle trigger for `focus`, `visibilitychange`, or `online`, and no periodic snapshot refresh.
- Existing OS-207 operation queue, worker authorization, SQL applier and typed operation allowlist already exist. This batch does not add a second queue, change operation types, alter retry semantics, or modify worker code.
- Existing `OS207_WORKER_SECRET` handling remains server-side. This batch must not read, expose, copy, rename, or add any worker secret or client-side secret.
- Issue #52 remains open: it records that browser typed outbox and worker exist but normalized app reads / cross-device proof remain broader G1 gates. This small change only improves when the existing workspace snapshot is re-read; it does not claim cross-device persistence or worker delivery is proven.

## Selected implementation

1. Preserve the single `loadAcademyWorkspaceSnapshot()` path and `workspaceReloadKey`; no second state store, queue, outbox or worker.
2. Add one lifecycle refresh trigger for authenticated non-demo accounts:
   - refresh when the app regains focus;
   - refresh when the document becomes visible;
   - refresh when network connectivity returns online;
   - preserve the existing `ward-workspace-refresh` event.
3. Add a conservative 60-second polling interval, active only while the document is visible and the browser reports online.
4. Deduplicate near-simultaneous lifecycle events with a 15-second cooldown, and prevent a second snapshot request while one is in flight. Hidden/offline states never trigger a poll.
5. Keep existing loading/error UI and retry action. Ensure cleanup removes every listener and interval; stale requests cannot update state after cleanup.
6. Add focused unit/contract tests for visible+online gating, in-flight exclusion, event deduplication, bounded interval, and absence of worker-secret exposure or a second queue.

## Acceptance and release

- New focused refresh contract tests pass.
- `npm run check`, `npm run build`, database schema workflow, and existing role journey/matrix remain green on the exact PR head.
- 390px checks cover the three authenticated app-shell route families through the existing CI fixture and confirm no layout changes; public live 390px verification after automatic Pages deployment must match the merge SHA/bundle.
- 1440px spot-check remains part of existing CI.
- Update Issue #52 and #221 with exact SHA, test/deploy/live evidence and explicit remaining blockers.

## Explicit BLOCKED-OWNER

- `OS207_WORKER_SECRET`, deployed worker configuration, and authenticated worker HTTP invocation are owner-controlled; this batch does not need or reveal them.
- Independent authenticated accounts/devices and production normalized read-after-write/offline retry proof remain owner-controlled; do not simulate these as production PASS.
- No hosted Supabase migration/function/schema/policy changes are authorized. Do not apply any migration.
- Any missing canonical Ous acceptance beyond this explicitly selected refresh slice remains BLOCKED-OWNER; do not invent or mutate Ous task records.
- Pricing/package activation and commercial decisions remain BLOCKED-OWNER; no price/package edits in this batch.
- PR #200 remains reserved docs-only and must not be opened, edited, closed, retargeted, or merged.

## UI/UX constraints

No form or visual redesign is required. Preserve the existing Nُسك-derived shell and role routes. Any future form remains a Bottom Sheet above the persistent bottom bar with internal scrolling; crowded workflows remain dedicated pages. Prices and packages continue to come only from admin-managed canonical data.

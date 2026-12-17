# WIRD-103..108 — audited remediation and release plan

Date: 2026-12-17  
Repository: `AbdullahOmaar/quran-academy`  
Base: `main` at `1f023b53de6ad1f3e97deae829208f5774bbd70f` (squash merge of PR #222)  
Execution branch: `feat/wird-103-108-audit-remediation-390`  
Plan-first: this file is the first commit on the branch; implementation follows only after this baseline.

## 1. No-duplication and source map

- PR #222 is merged and owns WIRD-098..102 (canonical role navigation and account-safe notification/read recovery). No reimplementation.
- PR #223 and #224 remain closed and unmerged. #224's notification work was transferred to #222. #223 is reference material only; no blind cherry-pick.
- PR #200 is excluded and must remain untouched.
- Issue #221's latest WIRD-103+ plan and refinement are the scope source. The repo audit `docs/os-remaining-groups-audit.md`, Nusuk reference `docs/ui-ux-reference-nusuk.md`, OS-225 lesson design, current components, and existing contracts are the implementation sources.
- Internal batch labels WIRD-103..108 are not canonical Ous/PGOS task statuses; do not mutate external task records.

## 2. Inspected baseline and constraints

- `LiveMushafPanel.tsx` already fails closed unless an explicitly approved Hafs corpus has source/version, a 64-character SHA-256, license, stable IDs and valid coordinates. The current lesson call site supplies an empty words array. Preserve the safe unavailable/coming-soon state; no Quran text, tokenization, generated IDs or new transport.
- `PlansAdmin.tsx` uses canonical `loadAcademyPlans/saveAcademyPlan`; new plans default inactive, edits preserve `isActive`, and the activation checkbox is disabled. Keep the full-page admin editor and canonical public/admin data path. No literal prices or local shadow records.
- `live-postponement-390.mjs` is the designated real student→admin→decision→reload proof. It requires owner-managed student/admin credentials and a disposable session. Never guess credentials or mutate customer sessions.
- `scenario-flow.mjs` is the existing 16-Dec journey source. The demo quick-access account is not an authenticated cloud account; a null operation ID must not become local/server success. No guided-tour component/route/steps/defect list were found in the canonical audit.
- `sync.tsx` already has typed `attendance.mark` and `recitation.submit` operations, account-scoped outbox, idempotent client operation IDs and worker receipt status. Reuse it; no new queue, operation type, schema, SQL migration, RLS, service-role path or hosted Supabase change.
- Existing UI shell/components are the ready-made Nusuk-aligned reference. Keep current Wird identity and navigation. Short forms remain full-width Bottom Sheets above (not covering) the persistent bottom bar with internal scrolling; crowded workflows remain dedicated pages.

## 3. Included work packages

### WIRD-103 — Mushaf safe-state and accessible lesson placement
- Re-audit component, lesson call site, CSS and 390px behavior.
- Implement only corpus-independent accessibility, keyboard/screen-reader semantics, stable selection reset, explicit connection/retry copy and responsive placement if a reproducible defect exists.
- Acceptance: no Quran text without the approved corpus contract; no inaccessible controls; no overflow at 390px; teacher/student behavior remains distinct.
- **BLOCKED-OWNER — Abdullah Omar:** approved Hafs source/version/riwayah, license and redistribution terms, checksum and stable word IDs.

### WIRD-104 — Admin-managed plans and public prices
- Trace canonical plan read/write, public active filtering, loading/empty/error states and the existing dedicated admin editor.
- Fix only reproduced source defects. Preserve inactive drafts and activation on metadata edits; allow the admin-managed currency code to be edited and render each canonical record using its own currency. No hardcoded prices or shadow state.
- Acceptance: persisted edits appear in public active records; inactive drafts stay hidden; editor cannot activate a plan; AR/EN × light/dark at 390px; crowded editor remains a page.
- **BLOCKED-OWNER — Abdullah Omar:** any missing price, currency, activation/publication timing or commercial-policy decision.

### WIRD-105 — Postponement role-to-role correctness
- Re-run the existing proof and inspect its machine-readable artifact. Fix only a reproduced source defect using the designated disposable fixture or already-authorized live test.
- Acceptance: one persisted student request is visible to admin; decision persists after reload; only the intended session is affected; duplicate/unauthorized writes remain rejected.
- **BLOCKED-OWNER — Abdullah Omar:** any missing `LIVE_DEMO_STUDENT_EMAIL`, `LIVE_DEMO_STUDENT_PASSWORD`, `LIVE_DEMO_ADMIN_EMAIL`, `LIVE_DEMO_ADMIN_PASSWORD`, or `LIVE_DEMO_POSTPONEMENT_SESSION_ID`. Do not guess or mutate customer sessions.

### WIRD-106 — Reproducible 16-Dec journey defects
- Run existing `scenario-flow.mjs`; inspect logs/screenshots; map only reproduced defects to source and regression assertions.
- Treat quick-access roles as fixtures, not authenticated cloud users. Show friendly bilingual no-auth messaging; never weaken the applied-receipt gate.
- **BLOCKED-OWNER — Abdullah Omar:** distinct guided-tour route, selectors, steps or defect list absent from canonical source. Do not invent a tour.

### WIRD-107 — Lesson operation receipt/retry and target isolation (bounded)
- Reconcile #223's closed first pass against merged main. Add a typed waiter for the existing account-scoped `offline_operations` row and distinguish applied, pending, conflict/failed, timeout, no-auth and account-switch.
- Retain the same operation ID + session/student target for user-triggered attendance “check again”; never enqueue a second operation for a pending save.
- Local attendance success only after applied/synced. Clear pending feedback on session/student switch; late old receipts must not display against the new target.
- Teacher attendance write only; student own results read-only; admin read-only. Keep current allowlist, idempotency, RLS, worker and #148 transport.
- Recitation scoring remains a designed “قريبًا” state until approved criteria exist; do not send repeated or invented four-dimension scores.
- Do not implement the full OS-225 lifecycle, new session state machine, or any task-ledger/business rule absent from canonical source.
- **BLOCKED-OWNER — Abdullah Omar:** missing canonical task ledger/business rules for the wider session start/complete lifecycle and assessment scoring policy.

### WIRD-108 — One release evidence pass
- Repeatable Playwright proof for impacted student/teacher/admin routes, AR/EN × light/dark, 390px Bottom Sheet geometry/internal scroll, visible persistent nav, no horizontal overflow, and a 1440px spot check.
- Inspect screenshots and machine-readable summaries; no runtime errors; exact-head validate/build/GitGuardian green; squash merge only; automatic Pages deployment; exact merge SHA/bundle parity; live 390px readback.
- Fixture evidence must be labeled fixture-only. Authenticated live role proof is separate and remains owner-blocked if secrets are absent.

## 4. Execution and release gates

1. One branch and one PR for this entire batch; one writer until merge/close. No stacked or duplicate PRs.
2. Finish source inspection and regression checklist before implementation; do not cherry-pick #223/#224.
3. Preserve the three demo quick-access entries on login.
4. Preserve Nusuk-ready UI patterns and Wird branding; no redesign from zero.
5. Bottom Sheets never cover/hide the persistent bottom bar; sheet content scrolls internally. Crowded workflows stay dedicated pages.
6. Dynamic prices/packages come only from canonical admin-managed records. Never invent, activate or publish commercial values.
7. No raw backend/technical errors for unreleased features; preserve designed “قريبًا” / unavailable states.
8. No web/search tools. No Supabase changes in this batch; any separately authorized narrow Supabase card is Allow once only on project `xcgyepborwglivrmyyto`.
9. Do not change deployment settings or manually deploy; Cloudflare Pages automatic deployment stays enabled.
10. G1 / #36 / #52 remain **BLOCKED-OWNER — Abdullah Omar**. Continue independent work.
11. PR #200 remains untouched.

## 5. Definition of done

- Regression tests cover every implemented defect and the applied-only / same-ID retry / target-isolation invariants.
- Exact-head validation and build workflows plus GitGuardian are green.
- 390px responsive matrix and 1440px spot check artifacts are reviewed.
- PR is the sole WIRD-103..108 release PR; squash merge against its exact head.
- Automatic Pages deployment and live 390px verification match the merged SHA.
- Every owner-only gate is explicitly reported as BLOCKED-OWNER without blocking independent work.
